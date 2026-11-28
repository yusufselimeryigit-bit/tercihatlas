import { fetchProgramFromYokAtlas, fetchUniversityLogo, searchProgramsFromYokAtlas } from './yokatlas.js';

const CACHE_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const MAX_SYNC_BYTES = 1024 * 1024 * 2; // 2 MB guard
const MAX_AI_BODY_BYTES = 1024 * 1024 * 4.5; // 4.5 MB guard for multimodal Vision photos
const ALLOWED_GEMINI_MODELS = new Set([
  'gemini-3-flash-preview',
  'gemini-3.1-pro-preview',
  'gemini-3-pro-preview',
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'gemini-2.0-flash',
]);

const MODEL_FALLBACK_CHAIN = {
  'gemini-3.1-pro-preview': ['gemini-3-pro-preview', 'gemini-3-flash-preview', 'gemini-2.5-flash'],
  'gemini-3-pro-preview': ['gemini-3-flash-preview', 'gemini-2.5-flash'],
  'gemini-3-flash-preview': ['gemini-2.5-flash'],
  'gemini-2.5-pro': ['gemini-2.5-flash'],
  'gemini-2.5-flash': ['gemini-2.0-flash'],
};

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Sync-Key, X-Gemini-Key',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function generateShareId() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

function jsonResponse(request, data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request),
      ...extraHeaders,
    },
  });
}

async function hashSyncKey(rawKey) {
  const trimmed = String(rawKey || '').trim();
  if (trimmed.length < 6) return null;
  const data = new TextEncoder().encode(`tercihatlas-v1:${trimmed}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      // 1. Health check
      if (path === '/api/health' && request.method === 'GET') {
        return jsonResponse(request, {
          ok: true,
          service: 'tercihatlas-api',
          kvConfigured: Boolean(env.TERCIH_KV),
          aiConfigured: Boolean(env.GEMINI_API_KEY),
          timestamp: new Date().toISOString(),
        });
      }

      // 1b. Gemini AI Assistant Proxy (POST /api/ai/chat — SSE streaming & JSON)
      if (path === '/api/ai/chat' && request.method === 'POST') {
        const clientKey = String(request.headers.get('X-Gemini-Key') || '').trim();
        const apiKey = clientKey || String(env.GEMINI_API_KEY || '').trim();
        if (!apiKey) {
          return jsonResponse(
            request,
            {
              error: 'Gemini API anahtarı henüz tanımlı değil. Worker secret (GEMINI_API_KEY) ekleyin veya sohbet ayarlarından kendi ücretsiz Google AI Studio anahtarınızı girin.',
              code: 'AI_KEY_MISSING',
            },
            503,
          );
        }

        const rawText = await request.text();
        if (rawText.length > MAX_AI_BODY_BYTES) {
          return jsonResponse(request, { error: 'Mesaj veya görsel boyutu sınırı (4.5 MB) aşıldı.' }, 413);
        }

        let body;
        try {
          body = JSON.parse(rawText);
        } catch {
          return jsonResponse(request, { error: 'Geçersiz JSON verisi.' }, 400);
        }

        const requestedModel = String(body.model || 'gemini-3-flash-preview').trim();
        const model = ALLOWED_GEMINI_MODELS.has(requestedModel) ? requestedModel : 'gemini-3-flash-preview';
        const wantStream = body.stream !== false;
        const deepSearch = Boolean(body.deepSearch);
        const systemInstruction = String(body.systemInstruction || '').slice(0, 22000);
        const rawMessages = Array.isArray(body.messages) ? body.messages.slice(-16) : [];
        const contents = rawMessages
          .map((m) => {
            const parts = [];
            const txt = String(m.text || m.content || '').slice(0, 8000);
            if (txt.trim()) parts.push({ text: txt });
            if (m.image && typeof m.image.data === 'string' && typeof m.image.mimeType === 'string') {
              const allowedMime = /^image\/(jpeg|jpg|png|webp|gif)$/i.test(m.image.mimeType);
              if (allowedMime && m.image.data.length <= 4 * 1024 * 1024) {
                parts.push({
                  inlineData: {
                    mimeType: m.image.mimeType,
                    data: m.image.data,
                  },
                });
              }
            }
            return {
              role: m.role === 'model' || m.role === 'assistant' ? 'model' : 'user',
              parts,
            };
          })
          .filter((m) => m.parts.length > 0);

        if (!contents.length) {
          return jsonResponse(request, { error: 'Gönderilecek mesaj boş.' }, 400);
        }

        const buildPayload = (useSearchTool) => {
          const p = {
            contents,
            generationConfig: {
              temperature: body.think ? 0.45 : 0.65,
              maxOutputTokens: body.think ? 3072 : 2048,
            },
          };
          if (systemInstruction) {
            p.systemInstruction = { parts: [{ text: systemInstruction }] };
          }
          if (useSearchTool) {
            p.tools = [{ google_search: {} }];
          }
          return p;
        };

        const callGemini = async (targetModel, useSearchTool) => {
          const action = wantStream ? 'streamGenerateContent?alt=sse' : 'generateContent';
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:${action}`;
          return fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify(buildPayload(useSearchTool)),
          });
        };

        const tryChain = [model, ...(MODEL_FALLBACK_CHAIN[model] || [])];
        let upstream = null;
        let usedModel = model;
        for (const candidate of tryChain) {
          usedModel = candidate;
          upstream = await callGemini(candidate, deepSearch);
          if (!upstream.ok && deepSearch && upstream.status === 400) {
            // Gracefully retry without google_search tool if model rejects grounding
            upstream = await callGemini(candidate, false);
          }
          if (upstream.ok) break;
          // Retry next fallback only on model-not-found (404) or quota/tier restriction (429)
          if (upstream.status !== 404 && upstream.status !== 429) break;
        }

        if (!upstream.ok) {
          const errJson = await upstream.json().catch(() => null);
          const errMsg = errJson?.error?.message || `Gemini API hatası (${upstream.status})`;
          const friendly =
            upstream.status === 401 || upstream.status === 403
              ? 'Gemini API anahtarı geçersiz veya yetkisiz.'
              : upstream.status === 429
                ? 'Gemini ücretsiz kota sınırına ulaşıldı. Birkaç saniye sonra tekrar dene.'
                : errMsg;
          return jsonResponse(request, { error: friendly, upstreamStatus: upstream.status }, upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502);
        }

        if (wantStream) {
          return new Response(upstream.body, {
            status: 200,
            headers: {
              'Content-Type': 'text/event-stream; charset=utf-8',
              'Cache-Control': 'no-cache, no-transform',
              ...corsHeaders(request),
            },
          });
        }

        const data = await upstream.json();
        const replyText =
          data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
        return jsonResponse(request, { ok: true, text: replyText, model: usedModel });
      }

      // 2. Live YÖK Atlas natural-language & filtered search
      if (path === '/api/search' && request.method === 'GET') {
        const result = await searchProgramsFromYokAtlas(
          {
            q: url.searchParams.get('q') || '',
            puanTuru: url.searchParams.get('puanTuru') || '',
            universiteTuru: url.searchParams.get('uniTuru') || '',
            minRank: url.searchParams.get('minRank') || '',
            maxRank: url.searchParams.get('maxRank') || '',
            size: url.searchParams.get('size') || '20',
          },
          env.TERCIH_KV || null,
        );
        return jsonResponse(request, result, 200, {
          'Cache-Control': 'public, max-age=1800',
        });
      }

      // 3. Program lookup from YÖK Atlas
      const programMatch = path.match(/^\/api\/program\/(\d{7,11})$/);
      if (programMatch && request.method === 'GET') {
        const code = programMatch[1];
        const forceRefresh = url.searchParams.get('refresh') === '1';
        const cacheKey = `program:v1:${code}`;

        if (!forceRefresh && env.TERCIH_KV) {
          const cached = await env.TERCIH_KV.get(cacheKey, { type: 'json' });
          if (cached) {
            return jsonResponse(request, { ...cached, fromCache: true }, 200, {
              'Cache-Control': 'public, max-age=3600',
            });
          }
        }

        const program = await fetchProgramFromYokAtlas(code);
        if (env.TERCIH_KV) {
          ctx.waitUntil(
            env.TERCIH_KV.put(cacheKey, JSON.stringify(program), {
              expirationTtl: CACHE_TTL_SECONDS,
            }),
          );
        }

        return jsonResponse(request, { ...program, fromCache: false }, 200, {
          'Cache-Control': 'public, max-age=3600',
        });
      }

      // 3. Official university logo proxy
      const logoMatch = path.match(/^\/api\/logo\/(\d+)$/);
      if (logoMatch && request.method === 'GET') {
        const logoRes = await fetchUniversityLogo(logoMatch[1]);
        if (!logoRes) {
          return new Response('Not found', { status: 404, headers: corsHeaders(request) });
        }
        const contentType = logoRes.headers.get('Content-Type') || 'image/png';
        return new Response(logoRes.body, {
          status: 200,
          headers: {
            'Content-Type': contentType,
            'Cache-Control': 'public, max-age=604800',
            ...corsHeaders(request),
          },
        });
      }

      // 4. Personal-Key Cloud Sync (GET / PUT /api/sync)
      if (path === '/api/sync') {
        if (!env.TERCIH_KV) {
          return jsonResponse(request, { error: 'Bulut depolama (KV) henüz yapılandırılmadı.' }, 503);
        }

        const rawKey = request.headers.get('X-Sync-Key');
        const keyHash = await hashSyncKey(rawKey);
        if (!keyHash) {
          return jsonResponse(request, { error: 'Kişisel senkronizasyon anahtarı en az 6 karakter olmalıdır.' }, 401);
        }

        const kvKey = `sync:v1:${keyHash}`;

        if (request.method === 'GET') {
          const stored = await env.TERCIH_KV.get(kvKey, { type: 'json' });
          if (!stored) {
            return jsonResponse(request, { exists: false, data: null });
          }
          return jsonResponse(request, { exists: true, data: stored });
        }

        if (request.method === 'PUT') {
          const contentLength = Number(request.headers.get('Content-Length') || '0');
          if (contentLength > MAX_SYNC_BYTES) {
            return jsonResponse(request, { error: 'Veri boyutu sınırı (2 MB) aşıldı.' }, 413);
          }

          let payload;
          try {
            payload = await request.json();
          } catch {
            return jsonResponse(request, { error: 'Geçersiz JSON verisi.' }, 400);
          }

          const serialized = JSON.stringify({
            ...payload,
            syncedAt: new Date().toISOString(),
          });

          if (serialized.length > MAX_SYNC_BYTES) {
            return jsonResponse(request, { error: 'Veri boyutu sınırı (2 MB) aşıldı.' }, 413);
          }

          await env.TERCIH_KV.put(kvKey, serialized);
          return jsonResponse(request, { ok: true, syncedAt: new Date().toISOString() });
        }
      }

      // 6. Read-Only Shareable Snapshot (POST /api/share, GET /api/share/:id)
      if (path === '/api/share' && request.method === 'POST') {
        if (!env.TERCIH_KV) {
          return jsonResponse(request, { error: 'Bulut depolama (KV) yapılandırılmadı.' }, 503);
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return jsonResponse(request, { error: 'Geçersiz JSON.' }, 400);
        }
        const safePayload = {
          title: String(body.title || 'YKS 2027 Tercih Listesi').slice(0, 120),
          ownerName: String(body.ownerName || '').slice(0, 80),
          targetRank: body.targetRank || null,
          programs: Array.isArray(body.programs) ? body.programs.slice(0, 60) : [],
          abroadPrograms: Array.isArray(body.abroadPrograms) ? body.abroadPrograms.slice(0, 40) : [],
          sharedAt: new Date().toISOString(),
        };
        const serialized = JSON.stringify(safePayload);
        if (serialized.length > MAX_SYNC_BYTES) {
          return jsonResponse(request, { error: 'Paylaşım boyutu sınırı aşıldı.' }, 413);
        }
        const id = generateShareId();
        await env.TERCIH_KV.put(`share:v1:${id}`, serialized, { expirationTtl: 60 * 60 * 24 * 180 });
        return jsonResponse(request, { ok: true, id, sharedAt: safePayload.sharedAt });
      }

      const shareMatch = path.match(/^\/api\/share\/([a-z0-9]{6,16})$/);
      if (shareMatch && request.method === 'GET') {
        if (!env.TERCIH_KV) {
          return jsonResponse(request, { error: 'Bulut depolama (KV) yapılandırılmadı.' }, 503);
        }
        const data = await env.TERCIH_KV.get(`share:v1:${shareMatch[1]}`, { type: 'json' });
        if (!data) {
          return jsonResponse(request, { error: 'Paylaşım linki bulunamadı veya süresi doldu.' }, 404);
        }
        return jsonResponse(request, { ok: true, data });
      }

      return jsonResponse(request, { error: 'Uç nokta bulunamadı.' }, 404);
    } catch (err) {
      console.error(JSON.stringify({ event: 'worker_error', path, message: err?.message || String(err) }));
      const message = err?.message || 'Beklenmeyen bir sunucu hatası oluştu.';
      const status = message.includes('bulunamadı') ? 404 : message.includes('Geçersiz') ? 400 : 502;
      return jsonResponse(request, { error: message }, status);
    }
  },
};
