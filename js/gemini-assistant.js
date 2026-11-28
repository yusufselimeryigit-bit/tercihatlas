/**
 * TercihAtlas — v41 Apple Intelligence × Gemini AI Assistant
 * Hybrid Architecture:
 *  - Primary: Secure Cloudflare Worker proxy (/api/ai/chat) using hidden GEMINI_API_KEY secret
 *  - Optional BYOK: User's own Google AI Studio key stored locally in browser (direct SSE stream)
 * Live Context Injection: Preference list, target rank, 2027 projections, nets, exams, abroad targets.
 */

import { escapeHtml, formatRank, formatNet, RISK_META } from './utils.js?v=40';
import { getApiBase } from './api.js?v=40';

const GEMINI_KEY_STORAGE = 'tercihatlas_gemini_key_v1';
const GEMINI_CHAT_STORAGE = 'tercihatlas_gemini_chat_v1';
const GEMINI_MODEL_STORAGE = 'tercihatlas_gemini_model_v1';

export const GEMINI_MODELS = [
  { id: 'gemini-3-flash-preview', label: '3 Flash', desc: 'Yeni Nesil · Hızlı & Ücretsiz' },
  { id: 'gemini-3.1-pro-preview', label: '3.1 Pro', desc: 'Derin Akıl Yürütme' },
  { id: 'gemini-2.5-flash', label: '2.5 Flash', desc: 'Kararlı & Yüksek Kota' },
];

const DIRECT_FALLBACK_CHAIN = {
  'gemini-3.1-pro-preview': ['gemini-3-pro-preview', 'gemini-3-flash-preview', 'gemini-2.5-flash'],
  'gemini-3-flash-preview': ['gemini-2.5-flash'],
  'gemini-2.5-flash': ['gemini-2.0-flash'],
};

export function getStoredGeminiKey() {
  try {
    return (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
  } catch {
    return '';
  }
}

export function setStoredGeminiKey(key) {
  const cleaned = String(key || '').trim();
  try {
    if (!cleaned) localStorage.removeItem(GEMINI_KEY_STORAGE);
    else localStorage.setItem(GEMINI_KEY_STORAGE, cleaned);
  } catch {
    /* ignore */
  }
  return cleaned;
}

export function getStoredGeminiModel() {
  try {
    const saved = localStorage.getItem(GEMINI_MODEL_STORAGE);
    if (GEMINI_MODELS.some((m) => m.id === saved)) return saved;
  } catch {
    /* ignore */
  }
  return 'gemini-3-flash-preview';
}

export function setStoredGeminiModel(modelId) {
  const valid = GEMINI_MODELS.some((m) => m.id === modelId) ? modelId : 'gemini-3-flash-preview';
  try {
    localStorage.setItem(GEMINI_MODEL_STORAGE, valid);
  } catch {
    /* ignore */
  }
  return valid;
}

export function loadChatHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(GEMINI_CHAT_STORAGE) || '[]');
    if (Array.isArray(parsed)) {
      return parsed.slice(-30).filter((m) => m && typeof m.text === 'string' && (m.role === 'user' || m.role === 'model'));
    }
  } catch {
    /* ignore */
  }
  return [];
}

export function saveChatHistory(messages) {
  try {
    localStorage.setItem(GEMINI_CHAT_STORAGE, JSON.stringify((messages || []).slice(-30)));
  } catch {
    /* ignore */
  }
}

export function clearChatHistory() {
  try {
    localStorage.removeItem(GEMINI_CHAT_STORAGE);
  } catch {
    /* ignore */
  }
}

// ============================================================================
// Live TercihAtlas Context Builder (Injected into Gemini System Instruction)
// ============================================================================
export function buildTercihAtlasAiContext(
  state,
  { estimateYksRankFromNets, compute2027Projection, auditPreferenceOrder, activeScenarioName = 'Plan A' } = {},
) {
  const programs = state?.programs || [];
  const yksDate = new Date('2027-06-19T10:15:00+03:00');
  const daysLeft = Math.max(0, Math.floor((yksDate.getTime() - Date.now()) / 86400000));
  const est = estimateYksRankFromNets?.(state?.myNets) || null;
  const audit = programs.length >= 2 ? auditPreferenceOrder?.(programs, state?.targetRank) : null;

  const lines = [
    'Sen TercihAtlas uygulamasının yerleşik yapay zeka danışmanı "TercihAtlas AI (Gemini)"sin.',
    'Görevin: Öğrenciye YKS 2027 hazırlık, net/sıralama stratejisi, üniversite & bölüm karşılaştırması, ÖSYM tercih sıralaması, ölü tercih analizi, kariyer/kampüs değerlendirmesi ve yurt dışı (Almanya/İtalya) başvurularında net, dürüst, veriye dayalı ve uygulanabilir Türkçe yanıtlar vermek.',
    'Kurallar:',
    '- Kısa, net, yapılandırılmış (kalın başlık, madde işaretleri) yanıt ver; gereksiz uzatma yapma.',
    '- Aşağıdaki öğrencinin GERÇEK güncel verilerine doğrudan atıf yap (#01, #02 gibi sıra numaralarıyla).',
    '- Kesin bilmediğin güncel burs/ücret detayları için resmi YÖK Atlas kılavuzunu hatırlat.',
    '',
    '=== ÖĞRENCİNİN CANLI VERİLERİ ===',
    `Aktif Senaryo: ${activeScenarioName} | YKS 2027'ye Kalan: ${daysLeft} gün`,
    `Hedef Sıralama: ${state?.targetRank ? formatRank(state.targetRank) : 'Belirlenmedi'}`,
  ];

  if (est) {
    const estParts = ['SAY', 'EA', 'SÖZ', 'DİL']
      .filter((k) => est[k]?.rank)
      .map((k) => `${k}: ~${formatRank(est[k].rank)} (${est[k].score?.toFixed?.(1) || ''} puan)`);
    if (estParts.length) lines.push(`Mevcut Netlerle Tahmini Sıralama: ${estParts.join(' | ')}`);
  }

  const mn = state?.myNets;
  if (mn) {
    const tyt = mn.tyt || {};
    const tytVals = [
      tyt.turkce != null ? `Tr ${tyt.turkce}` : null,
      tyt.matematik != null ? `Mat ${tyt.matematik}` : null,
      tyt.fen != null ? `Fen ${tyt.fen}` : null,
      tyt.sosyal != null ? `Sos ${tyt.sosyal}` : null,
    ].filter(Boolean);
    const ayt = mn.ayt || {};
    const aytVals = Object.entries(ayt)
      .filter(([, v]) => v != null && Number(v) > 0)
      .map(([k, v]) => `${k} ${v}`);
    if (mn.obp) lines.push(`OBP: ${mn.obp}`);
    if (tytVals.length) lines.push(`TYT Netleri: ${tytVals.join(', ')}`);
    if (aytVals.length) lines.push(`AYT Netleri: ${aytVals.join(', ')}`);
    if (mn.ydt) lines.push(`YDT Neti: ${mn.ydt}`);
  }

  if (audit?.deadPreferences?.length) {
    lines.push(`ÖLÜ TERCİH UYARISI: ${audit.deadPreferences.length} adet ölü tercih var (düşük sıralı bölüm daha yüksek sıralının üstünde).`);
  }

  if (programs.length) {
    lines.push(`\nTercih Listesi (${programs.length} / 24):`);
    programs.slice(0, 24).forEach((p, idx) => {
      const proj = compute2027Projection?.(p);
      const n0 = p.nets?.[0];
      const netTxt = n0 ? ` | Ort Net: TYT ${formatNet(n0.tytTotal)} ${p.scoreType === 'DİL' ? `YDT ${formatNet(n0.ydt)}` : `AYT ${formatNet(n0.aytTotal)}`}` : '';
      const projTxt = proj ? ` | 2027 Tahmini: ${formatRank(proj.low)}-${formatRank(proj.high)}` : '';
      const riskLbl = (RISK_META[p.risk] || RISK_META.hedef).label;
      const extras = [];
      if (p.rating) extras.push(`${p.rating}/5★`);
      if (p.pros?.length) extras.push(`Artı: ${p.pros.slice(0, 2).join(', ')}`);
      if (p.cons?.length) extras.push(`Eksi: ${p.cons.slice(0, 2).join(', ')}`);
      if (p.notes) extras.push(`Not: ${p.notes.slice(0, 60)}`);
      lines.push(
        `#${String(idx + 1).padStart(2, '0')} [${riskLbl}] ${p.university} — ${p.department} (${p.city}, ${p.scoreType}, ${p.language || ''}, ${p.scholarship || ''}) | ${p.latestYear || 2026} Sıra: ${formatRank(p.latestRank)} | Kontenjan: ${p.quota ?? '?'}${projTxt}${netTxt}${extras.length ? ` | ${extras.join(' ; ')}` : ''}`,
      );
    });
  } else {
    lines.push('\nTercih Listesi: Henüz bölüm eklenmedi.');
  }

  const exams = (state?.examHistory || []).slice(0, 6);
  if (exams.length) {
    lines.push(
      `\nSon Denemeler: ${exams.map((e) => `${e.examType} "${e.examName}" (${e.examDate || ''}): ${e.total} net`).join(' | ')}`,
    );
  }

  const abroad = (state?.abroadPrograms || []).slice(0, 8);
  if (abroad.length) {
    lines.push(
      `\nYurt Dışı Hedefleri: ${abroad.map((a) => `${a.university} - ${a.program} (${a.country}, Durum: ${a.status || 'Araştırılıyor'})`).join(' | ')}`,
    );
  }

  return lines.join('\n');
}

// ============================================================================
// Safe Rich Markdown Renderer (Zero External Dependencies, XSS-Safe)
// ============================================================================
export function renderAiMarkdown(rawText) {
  const safe = escapeHtml(String(rawText || ''));
  const lines = safe.split('\n');
  const out = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) { out.push('</ul>'); inUl = false; }
    if (inOl) { out.push('</ol>'); inOl = false; }
  };

  const inlineFmt = (s) =>
    s
      .replace(/`([^`]+)`/g, '<code class="ai-inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd();
    const trimmed = line.trim();
    if (!trimmed) {
      closeLists();
      continue;
    }

    const hMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (hMatch) {
      closeLists();
      out.push(`<div class="ai-md-heading">${inlineFmt(hMatch[1])}</div>`);
      continue;
    }

    const ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (ulMatch) {
      if (inOl) { out.push('</ol>'); inOl = false; }
      if (!inUl) { out.push('<ul class="ai-md-list">'); inUl = true; }
      out.push(`<li>${inlineFmt(ulMatch[1])}</li>`);
      continue;
    }

    const olMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (olMatch) {
      if (inUl) { out.push('</ul>'); inUl = false; }
      if (!inOl) { out.push('<ol class="ai-md-list">'); inOl = true; }
      out.push(`<li>${inlineFmt(olMatch[1])}</li>`);
      continue;
    }

    closeLists();
    out.push(`<p class="ai-md-p">${inlineFmt(trimmed)}</p>`);
  }

  closeLists();
  return out.join('') || '<p class="ai-md-p"></p>';
}

// ============================================================================
// Streaming Transport: Direct BYOK Google Gemini SSE OR Cloudflare Worker Proxy
// ============================================================================
async function consumeSseStream(response, onChunk, signal) {
  const reader = response.body?.getReader?.();
  if (!reader) {
    const json = await response.json().catch(() => null);
    const full = json?.text || json?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (full) onChunk(full, full);
    return full;
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let accumulated = '';

  try {
    while (true) {
      if (signal?.aborted) break;
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || '';

      for (const evt of events) {
        const dataLines = evt
          .split(/\r?\n/)
          .filter((l) => l.startsWith('data:'))
          .map((l) => l.slice(5).trim());
        if (!dataLines.length) continue;
        const raw = dataLines.join('\n');
        if (raw === '[DONE]') continue;
        try {
          const parsed = JSON.parse(raw);
          const delta =
            parsed?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
          if (delta) {
            accumulated += delta;
            onChunk(delta, accumulated);
          }
        } catch {
          /* ignore partial keepalive */
        }
      }
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      /* ignore */
    }
  }

  return accumulated;
}

export async function streamGeminiReply({
  messages,
  systemInstruction,
  model = getStoredGeminiModel(),
  think = false,
  deepSearch = false,
  onChunk = () => {},
  signal,
}) {
  const localKey = getStoredGeminiKey();
  const effectiveModel = think && model === 'gemini-3-flash-preview' ? 'gemini-3.1-pro-preview' : model;
  const enhancedSystem = think
    ? `${systemInstruction}\n\n[DÜŞÜNME MODU AKTİF]: Cevap vermeden önce artıları, eksileri, olasılıkları ve öğrencinin sayısal verilerini adım adım derinlemesine tart; net bir stratejik tavsiye ile bitir.`
    : systemInstruction;

  // Path A: Direct Google Gemini API when user provides their own local BYOK key
  if (localKey) {
    const contents = (messages || [])
      .slice(-16)
      .map((m) => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(m.text || '') }],
      }))
      .filter((m) => m.parts[0].text.trim().length > 0);

    const buildBody = (useSearch) => ({
      contents,
      generationConfig: { temperature: think ? 0.45 : 0.65, maxOutputTokens: think ? 3072 : 2048 },
      ...(enhancedSystem ? { systemInstruction: { parts: [{ text: enhancedSystem }] } } : {}),
      ...(useSearch ? { tools: [{ google_search: {} }] } : {}),
    });

    const callDirect = async (targetModel, useSearch) =>
      fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(localKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(buildBody(useSearch)),
          signal,
        },
      );

    const tryChain = [effectiveModel, ...(DIRECT_FALLBACK_CHAIN[effectiveModel] || [])];
    let res = null;
    for (const candidate of tryChain) {
      res = await callDirect(candidate, deepSearch);
      if (!res.ok && deepSearch && res.status === 400) {
        res = await callDirect(candidate, false);
      }
      if (res.ok) break;
      if (res.status !== 404 && res.status !== 429) break;
    }
    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      const msg = errJson?.error?.message || `Gemini API hatası (${res.status})`;
      if (res.status === 400 || res.status === 401 || res.status === 403) {
        const err = new Error('Kayıtlı Gemini API anahtarı geçersiz görünüyor. Ayarlardan kontrol edebilirsin.');
        err.code = 'AI_KEY_INVALID';
        throw err;
      }
      if (res.status === 429) {
        throw new Error('Gemini ücretsiz kullanım sınırına ulaşıldı. Birkaç saniye sonra tekrar dene.');
      }
      throw new Error(msg);
    }
    return consumeSseStream(res, onChunk, signal);
  }

  // Path B: Secure Cloudflare Worker Proxy (/api/ai/chat) with hidden server-side GEMINI_API_KEY
  const endpoint = `${getApiBase()}/api/ai/chat`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: effectiveModel,
      think,
      deepSearch,
      stream: true,
      systemInstruction: enhancedSystem,
      messages: (messages || []).slice(-16).map((m) => ({ role: m.role, text: m.text })),
    }),
    signal,
  });

  if (!res.ok) {
    const errJson = await res.json().catch(() => null);
    const err = new Error(
      errJson?.error || `Yapay zeka sunucusuna ulaşılamadı (${res.status}).`,
    );
    if (errJson?.code) err.code = errJson.code;
    throw err;
  }

  return consumeSseStream(res, onChunk, signal);
}

// ============================================================================
// UI Renderer: Apple Intelligence × Gemini Liquid Glass Sheet + AIChatInput
// ============================================================================
export const AI_INPUT_PLACEHOLDERS = [
  'İlk 2 tercihimi 2027 riskine göre kıyasla...',
  'Hangi dersten +3 net en çok bölüm açar?',
  'Listemde ölü tercih veya açıkta kalma riski var mı?',
  'YKS 2027 için 2 haftalık çalışma planı çıkar...',
  'Mevcut netlerimle hangi üniversiteler açılır?',
  'Almanya & İtalya başvuruları için yol haritası...',
];

export function renderGeminiSheetHtml({
  messages = [],
  streaming = false,
  model = getStoredGeminiModel(),
  settingsOpen = false,
  workerAiReady = null,
  programsCount = 0,
  thinkActive = false,
  deepSearchActive = false,
  composerExpanded = false,
  attachmentName = '',
}) {
  const hasLocalKey = Boolean(getStoredGeminiKey());
  const connLabel = hasLocalKey
    ? 'Kendi Anahtarın Aktif'
    : workerAiReady === true
      ? 'Cloudflare Güvenli Mod'
      : workerAiReady === false
        ? 'API Anahtarı Gerekli'
        : 'Cloudflare Güvenli Mod';
  const connTone = hasLocalKey || workerAiReady !== false ? 'green' : 'amber';

  const quickPrompts =
    programsCount >= 2
      ? [
          'Tercih listemi baştan sona eleştir: ölü tercih, risk dengesi ve eksik yanlarım neler?',
          'İlk 2 tercihimi kariyer, kampüs, 2027 sıralama riski ve net farkına göre kıyasla.',
          'Mevcut netlerime göre en hızlı sıralama sıçramasını hangi dersten yaparım?',
          'YKS 2027 için önümüzdeki 2 haftalık dengeli ders çalışma planı çıkar.',
        ]
      : [
          'SAY 15.000 sıralama hedefi için nasıl bir Hayal / Hedef / Güvenli stratejisi kurmalıyım?',
          'TYT ve AYT netlerimi en hızlı yükseltecek haftalık deneme + analiz rutini öner.',
          'Bilgisayar Mühendisliği vs Elektrik-Elektronik kariyer ve 2027 trend farkları neler?',
          'Almanya veya İtalya lisans başvurusu için YKS 2027 ile paralel nasıl hazırlanmalıyım?',
        ];

  const messagesHtml = messages.length
    ? messages
        .map((m, idx) => {
          const isUser = m.role === 'user';
          const isLastStreaming = streaming && !isUser && idx === messages.length - 1;
          return `
            <div class="ai-msg ${isUser ? 'ai-msg-user' : 'ai-msg-model'}">
              ${!isUser ? `<img src="icon-192.png?v=44" alt="" class="ai-logo-mark ai-msg-logo" aria-hidden="true" />` : ''}
              <div class="ai-msg-bubble">
                ${isUser
                  ? `<p class="ai-md-p">${escapeHtml(m.text)}</p>`
                  : m.text
                    ? renderAiMarkdown(m.text)
                    : `<div class="ai-typing-dots" aria-label="Yanıt yazılıyor"><span></span><span></span><span></span></div>`}
                ${!isUser && m.text && !isLastStreaming
                  ? `<div class="ai-msg-tools">
                      <button class="ai-copy-btn" type="button" data-ai-copy="${idx}" title="Yanıtı kopyala">Kopyala</button>
                    </div>`
                  : ''}
              </div>
            </div>`;
        })
        .join('')
    : `
      <div class="ai-welcome">
        <img src="icon-192.png?v=44" alt="TercihAtlas AI" class="ai-welcome-logo" />
        <h4>TercihAtlas AI · Gemini</h4>
        <p>Tercih listen, 2027 sıralama tahminlerin ve net profilinle tam senkron çalışır. İstediğini sor.</p>
        <div class="ai-quick-prompts">
          ${quickPrompts
            .map(
              (q) =>
                `<button class="ai-prompt-chip" type="button" data-ai-prompt="${escapeHtml(q)}">${escapeHtml(q)}</button>`,
            )
            .join('')}
        </div>
      </div>`;

  return `
    <div class="ai-sheet-shell">
      <div class="ai-sheet-header">
        <div class="ai-sheet-brand">
          <img src="icon-192.png?v=44" alt="" class="ai-logo-mark" aria-hidden="true" />
          <div style="min-width:0;">
            <strong class="ai-sheet-title">TercihAtlas AI</strong>
            <span class="ai-conn-badge tone-${connTone}"><i></i>${connLabel}</span>
          </div>
        </div>
        <div class="ai-sheet-head-actions">
          <div class="segmented ai-model-seg" role="tablist" aria-label="Gemini modeli">
            ${GEMINI_MODELS.map(
              (m) =>
                `<button type="button" class="seg-btn seg-btn-sm ${model === m.id ? 'active' : ''}" data-ai-model="${m.id}" title="${m.desc}">${m.label}</button>`,
            ).join('')}
          </div>
          <button class="btn btn-ghost btn-icon btn-sm" type="button" id="aiSettingsToggleBtn" title="Gemini API Anahtarı Ayarı" aria-label="AI Ayarları">
            <svg class="sf-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/></svg>
          </button>
          ${messages.length
            ? `<button class="btn btn-ghost btn-icon btn-sm" type="button" id="aiClearChatBtn" title="Yeni sohbet başlat" aria-label="Sohbeti temizle">
                <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>
              </button>`
            : ''}
          <button class="btn btn-ghost btn-icon btn-sm" type="button" id="closeGeminiSheetBtn" aria-label="Kapat">
            <svg class="sf-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>

      ${settingsOpen
        ? `<div class="ai-settings-drawer">
            <div class="ai-settings-info">
              <strong>Bağlantı Modu:</strong> Varsayılan olarak <strong>Cloudflare Worker</strong> (sunucuda gizli anahtar) kullanılır. Dilersen yalnızca bu cihazda saklanan kendi ücretsiz <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> Gemini anahtarını da girebilirsin.
            </div>
            <form class="ai-key-form" id="aiKeySaveForm">
              <input class="input mono" id="aiLocalKeyInput" type="password" autocomplete="off" placeholder="AIzaSy... (boş bırakırsan Cloudflare Worker kullanılır)" value="${escapeHtml(getStoredGeminiKey())}" />
              <button class="btn btn-primary btn-sm" type="submit">Kaydet</button>
              ${hasLocalKey ? `<button class="btn btn-sm" type="button" id="aiRemoveKeyBtn">Kaldır</button>` : ''}
            </form>
          </div>`
        : ''}

      <div class="ai-messages-scroll" id="aiMessagesScroll">
        ${messagesHtml}
      </div>

      <div class="ai-magic-dock">
        ${attachmentName
          ? `<div class="ai-attach-pill">
              <span>📎 ${escapeHtml(attachmentName)}</span>
              <button type="button" id="aiRemoveAttachBtn" aria-label="Dosyayı kaldır">×</button>
            </div>`
          : ''}
        <form class="ai-magic-capsule ${composerExpanded ? 'expanded' : ''}" id="aiComposerForm">
          <div class="ai-magic-row">
            <button class="ai-magic-icon-btn" type="button" id="aiAttachBtn" title="Metin veya not dosyası ekle" aria-label="Dosya ekle">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
            </button>
            <input type="file" id="aiAttachInput" accept=".txt,.md,.csv,.json" style="display:none;" />

            <div class="ai-magic-input-wrap">
              <input
                type="text"
                id="aiComposerInput"
                class="ai-magic-input"
                autocomplete="off"
                aria-label="Gemini'ye soru sor"
                ${streaming ? 'disabled' : ''}
              />
              <div class="ai-magic-placeholder" id="aiMagicPlaceholder" aria-hidden="true"></div>
            </div>

            <button class="ai-magic-icon-btn" type="button" id="aiMicBtn" title="Sesli soru sor (Türkçe)" aria-label="Sesli giriş">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
            </button>

            ${streaming
              ? `<button class="ai-magic-send-btn is-stop" type="button" id="aiStopBtn" title="Durdur" aria-label="Yanıtı durdur">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="3"/></svg>
                </button>`
              : `<button class="ai-magic-send-btn" type="submit" title="Gönder" aria-label="Gönder">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                </button>`}
          </div>

          <div class="ai-magic-controls">
            <button class="ai-toggle-pill ai-think-pill ${thinkActive ? 'active' : ''}" type="button" id="aiThinkToggleBtn" title="Derin Düşünme Modu (3.1 Pro)">
              <svg class="ai-bulb-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
              <span>Think</span>
            </button>

            <button class="ai-toggle-pill ai-deep-pill ${deepSearchActive ? 'active' : ''}" type="button" id="aiDeepSearchToggleBtn" title="Canlı Web Arama (Google Search Grounding)">
              <span class="ai-deep-globe">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
              </span>
              <span class="ai-deep-label">Deep Search</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// Animated Blur-Stagger Placeholder Controller (1:1 port of motion letterVariants)
let activePlaceholderCleanup = null;

export function mountMagicPlaceholder(capsuleEl, inputEl, placeholderEl) {
  if (typeof activePlaceholderCleanup === 'function') {
    activePlaceholderCleanup();
    activePlaceholderCleanup = null;
  }
  if (!capsuleEl || !inputEl || !placeholderEl) return () => {};

  let idx = 0;
  let timer = null;
  let exitTimer = null;
  let destroyed = false;

  const isCollapsedEmpty = () => !capsuleEl.classList.contains('expanded') && !inputEl.value.trim();

  const renderPhrase = (text, exiting = false) => {
    placeholderEl.innerHTML = '';
    const span = document.createElement('span');
    span.className = `ai-ph-line ${exiting ? 'is-exit' : 'is-enter'}`;
    const chars = Array.from(text);
    chars.forEach((ch, i) => {
      const c = document.createElement('span');
      c.className = 'ai-ph-char';
      const delayMs = exiting ? (chars.length - 1 - i) * 14 : i * 24;
      c.style.animationDelay = `${delayMs}ms`;
      c.textContent = ch === ' ' ? '\u00A0' : ch;
      span.appendChild(c);
    });
    placeholderEl.appendChild(span);
  };

  const syncVisibility = () => {
    const show = isCollapsedEmpty();
    placeholderEl.classList.toggle('is-hidden', !show);
    if (show && !placeholderEl.childElementCount) {
      renderPhrase(AI_INPUT_PLACEHOLDERS[idx], false);
    }
  };

  const scheduleCycle = () => {
    clearTimeout(timer);
    clearTimeout(exitTimer);
    if (destroyed) return;
    timer = setTimeout(() => {
      if (destroyed) return;
      if (!isCollapsedEmpty()) {
        scheduleCycle();
        return;
      }
      renderPhrase(AI_INPUT_PLACEHOLDERS[idx], true);
      exitTimer = setTimeout(() => {
        if (destroyed) return;
        idx = (idx + 1) % AI_INPUT_PLACEHOLDERS.length;
        if (isCollapsedEmpty()) renderPhrase(AI_INPUT_PLACEHOLDERS[idx], false);
        scheduleCycle();
      }, 420);
    }, 3100);
  };

  syncVisibility();
  scheduleCycle();

  const cleanup = () => {
    destroyed = true;
    clearTimeout(timer);
    clearTimeout(exitTimer);
  };
  activePlaceholderCleanup = cleanup;
  return { syncVisibility, cleanup };
}
