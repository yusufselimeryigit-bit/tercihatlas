/**
 * TercihAtlas — v46 AI Studio (Gemini 3 Flash / 3.1 Pro / Vision / Agentic Actions / Study Plan)
 * Hybrid Architecture:
 *  - Primary: Secure Cloudflare Worker proxy (/api/ai/chat) using hidden GEMINI_API_KEY secret
 *  - Optional BYOK: User's own Google AI Studio key stored locally in browser (direct SSE stream)
 */

import { escapeHtml, formatRank, formatNet, RISK_META } from './utils.js?v=40';
import { getApiBase } from './api.js?v=40';
import {
  renderPracticeAndMistakesTabHtml,
  renderCoachAndMemoryTabHtml,
  renderAbroadWriterBarHtml,
} from './ai-coach-suite.js?v=52';

const GEMINI_KEY_STORAGE = 'tercihatlas_gemini_key_v1';
const GEMINI_CHAT_STORAGE = 'tercihatlas_gemini_chat_v1';
const GEMINI_CHANNELS_STORAGE = 'tercihatlas_gemini_channels_v1';
const GEMINI_MODEL_STORAGE = 'tercihatlas_gemini_model_v1';
const STUDY_PLAN_STORAGE = 'tercihatlas_study_plan_v1';

export const GEMINI_MODELS = [
  { id: 'gemini-3-flash-preview', label: '3 Flash', desc: 'Yeni Nesil · Hızlı & Ücretsiz' },
  { id: 'gemini-3.1-pro-preview', label: '3.1 Pro', desc: 'Derin Akıl Yürütme' },
  { id: 'gemini-2.5-flash', label: '2.5 Flash', desc: 'Kararlı & Yüksek Kota' },
];

export const AI_CHANNELS = [
  {
    id: 'strategy',
    label: 'Tercih Danışmanı',
    shortLabel: 'Danışman',
    desc: 'Tercih stratejisi, doğal katalog araması & tam senaryo kurucu',
    type: 'chat',
  },
  {
    id: 'solver',
    label: 'Soru & Karne',
    shortLabel: 'Soru & Karne',
    desc: 'Karne okut, soru çözdür veya defter notunu özetle',
    type: 'chat',
  },
  {
    id: 'planner',
    label: 'Çalışma Planı',
    shortLabel: 'Plan',
    desc: 'Haftalık interaktif etüt takvimi & StandBy Pomodoro',
    type: 'planner',
  },
  {
    id: 'practice',
    label: 'Mini Test & Hata',
    shortLabel: 'Test & Hata',
    desc: 'Eksik konudan 5 soruluk AI Quiz & Akıllı Hata Defteri',
    type: 'practice',
  },
  {
    id: 'coach',
    label: 'Koç & Hafıza',
    shortLabel: 'Koç',
    desc: 'Kalıcı AI Hafızası, Haftalık Karne, Kök-Neden & Sınav Taktikleri',
    type: 'coach',
  },
  {
    id: 'abroad',
    label: 'Yurt Dışı',
    shortLabel: 'Yurt Dışı',
    desc: 'Almanya, İtalya, Motivation Letter & başvuru rehberi',
    type: 'chat',
  },
];

export const STUDY_DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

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

// ============================================================================
// Multi-Channel Persistent Store (Migrates Legacy Single-Channel History)
// ============================================================================
function sanitizeMessagesForStorage(messages) {
  return (Array.isArray(messages) ? messages : [])
    .slice(-28)
    .filter((m) => m && typeof m.text === 'string' && (m.role === 'user' || m.role === 'model'))
    .map((m) => ({
      role: m.role,
      text: m.text,
      ...(m.imageName || m.image?.name ? { imageName: m.imageName || m.image.name, hasImage: true } : {}),
    }));
}

function getChannelsStorageKey(prefix = '') {
  return prefix ? `${GEMINI_CHANNELS_STORAGE}_${prefix}` : GEMINI_CHANNELS_STORAGE;
}

function getStudyPlanStorageKey(prefix = '') {
  return prefix ? `${STUDY_PLAN_STORAGE}_${prefix}` : STUDY_PLAN_STORAGE;
}

export function loadChannelsStore(prefix = '') {
  const base = { strategy: [], solver: [], abroad: [] };
  const key = getChannelsStorageKey(prefix);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        for (const k of Object.keys(base)) {
          if (Array.isArray(parsed[k])) {
            base[k] = sanitizeMessagesForStorage(parsed[k]);
          }
        }
        return base;
      }
    }
    // Seamless migration from v41-v45 single chat key (primary profile only)
    if (!prefix) {
      const legacy = JSON.parse(localStorage.getItem(GEMINI_CHAT_STORAGE) || '[]');
      if (Array.isArray(legacy) && legacy.length) {
        base.strategy = sanitizeMessagesForStorage(legacy);
        saveChannelsStore(base, prefix);
      }
    }
  } catch {
    /* ignore */
  }
  return base;
}

export function saveChannelsStore(store, prefix = '') {
  try {
    const clean = {
      strategy: sanitizeMessagesForStorage(store?.strategy),
      solver: sanitizeMessagesForStorage(store?.solver),
      abroad: sanitizeMessagesForStorage(store?.abroad),
    };
    localStorage.setItem(getChannelsStorageKey(prefix), JSON.stringify(clean));
  } catch {
    /* ignore */
  }
}

export function clearChannelMessages(store, channelId, prefix = '') {
  if (!store || !channelId) return;
  store[channelId] = [];
  saveChannelsStore(store, prefix);
}

// Legacy exports kept for backwards compatibility
export function loadChatHistory() {
  return loadChannelsStore().strategy;
}
export function saveChatHistory(messages) {
  const store = loadChannelsStore();
  store.strategy = sanitizeMessagesForStorage(messages);
  saveChannelsStore(store);
}
export function clearChatHistory() {
  const store = loadChannelsStore();
  store.strategy = [];
  saveChannelsStore(store);
}

// ============================================================================
// Interactive Weekly Study Plan Store (Mon–Sun Checklist + StandBy Launcher)
// ============================================================================
export function loadStudyPlan(prefix = '') {
  try {
    const raw = localStorage.getItem(getStudyPlanStorageKey(prefix));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.tasks)) {
        return {
          title: String(parsed.title || 'Haftalık Çalışma Programım'),
          updatedAt: parsed.updatedAt || null,
          tasks: parsed.tasks
            .filter((t) => t && t.topic)
            .slice(0, 60)
            .map((t, i) => ({
              id: String(t.id || `task-${i}-${Date.now()}`),
              day: STUDY_DAYS.includes(t.day) ? t.day : STUDY_DAYS[i % STUDY_DAYS.length],
              subject: String(t.subject || 'Genel').slice(0, 40),
              topic: String(t.topic || '').slice(0, 140),
              minutes: Math.max(10, Math.min(180, Math.round(Number(t.minutes) || 45))),
              done: Boolean(t.done),
            })),
        };
      }
    }
  } catch {
    /* ignore */
  }
  return { title: 'YKS 2027 Haftalık Planı', updatedAt: null, tasks: [] };
}

export function saveStudyPlan(plan, prefix = '') {
  try {
    localStorage.setItem(getStudyPlanStorageKey(prefix), JSON.stringify(plan));
  } catch {
    /* ignore */
  }
  return plan;
}

export function normalizeDayName(raw) {
  const s = String(raw || '').trim().toLocaleLowerCase('tr');
  if (s.startsWith('pzt') || s.startsWith('pazartesi')) return 'Pazartesi';
  if (s.startsWith('sal')) return 'Salı';
  if (s.startsWith('çar') || s.startsWith('car')) return 'Çarşamba';
  if (s.startsWith('per')) return 'Perşembe';
  if (s.startsWith('cum') && !s.startsWith('cumartesi') && !s.startsWith('cmt')) return 'Cuma';
  if (s.startsWith('cumartesi') || s.startsWith('cmt')) return 'Cumartesi';
  if (s.startsWith('paz')) return 'Pazar';
  return 'Pazartesi';
}

// ============================================================================
// Vision Image Compressor (Canvas JPEG, max 1400px, zero dependencies)
// ============================================================================
export function compressImageFileToJpeg(file, maxDim = 1400) {
  return new Promise((resolve, reject) => {
    if (!file || !String(file.type || '').startsWith('image/')) {
      reject(new Error('Lütfen geçerli bir görsel dosyası seç (PNG, JPG, WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Görsel okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Görsel işlenemedi.'));
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const scale = Math.min(maxDim / width, maxDim / height);
            width = Math.max(1, Math.round(width * scale));
            height = Math.max(1, Math.round(height * scale));
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          let dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          if (dataUrl.length > 2_600_000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.68);
          }
          const base64 = dataUrl.split(',')[1] || '';
          resolve({
            name: file.name || `gorsel-${Date.now()}.jpg`,
            mimeType: 'image/jpeg',
            data: base64,
            previewUrl: dataUrl,
            width,
            height,
          });
        } catch (err) {
          reject(err);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// Safe Agentic Action Parser (Strips JSON fences even mid-stream!)
// ============================================================================
const ALLOWED_ACTION_TYPES = new Set([
  'add_program',
  'set_target_rank',
  'smart_sort',
  'save_exam',
  'save_study_plan',
  'create_scenario_plan',
  'search_catalog',
  'save_memory',
  'save_mistake',
  'mark_topics_review',
  'save_exam_tactics',
]);

export function parseAiActions(rawText) {
  const text = String(rawText || '');
  const actions = [];
  let hasPendingActions = false;

  // 1. Extract completed ```tercihatlas-actions ... ``` blocks
  let cleanText = text.replace(/```tercihatlas-actions\s*([\s\S]*?)```/gi, (_full, inner) => {
    try {
      const parsed = JSON.parse(String(inner || '').trim());
      const arr = Array.isArray(parsed) ? parsed : parsed && typeof parsed === 'object' ? [parsed] : [];
      for (const item of arr) {
        if (item && typeof item === 'object' && ALLOWED_ACTION_TYPES.has(item.type)) {
          actions.push(item);
        }
      }
    } catch {
      /* ignore malformed JSON block */
    }
    return '';
  });

  // 2. Hide incomplete fence while streaming so raw JSON never flashes in UI
  const openIdx = cleanText.search(/```tercihatlas-actions\b/i);
  if (openIdx !== -1) {
    cleanText = cleanText.slice(0, openIdx);
    hasPendingActions = true;
  }

  return {
    cleanText: cleanText.trim(),
    actions: actions.slice(0, 8),
    hasPendingActions,
  };
}

// ============================================================================
// Live TercihAtlas Context Builder (Channel-Aware + Agentic Action Protocol)
// ============================================================================
export function buildTercihAtlasAiContext(
  state,
  {
    estimateYksRankFromNets,
    compute2027Projection,
    auditPreferenceOrder,
    activeScenarioName = 'Plan A',
    channelId = 'strategy',
    studyPlan = null,
    userName = '',
    topicSummary = '',
    memorySummary = '',
  } = {},
) {
  const programs = state?.programs || [];
  const yksDate = new Date('2027-06-19T10:15:00+03:00');
  const daysLeft = Math.max(0, Math.floor((yksDate.getTime() - Date.now()) / 86400000));
  const est = estimateYksRankFromNets?.(state?.myNets) || null;
  const audit = programs.length >= 2 ? auditPreferenceOrder?.(programs, state?.targetRank) : null;

  const channelGuidance = {
    strategy:
      'Aktif Kanal: Tercih Danışmanı. Tercih sıralaması, ölü tercih analizi, 2027 sıralama riski, bölüm kıyaslaması ve doğrudan listeye bölüm ekleme/düzenleme üzerine odaklan.',
    solver:
      'Aktif Kanal: Soru & Karne. Öğrenci bir DENEME KARNESİ fotoğrafı yüklediyse ders bazlı netleri ve toplam neti dikkatlice oku, kısa bir değerlendirme yaz ve mutlaka `save_exam` aksiyon kartı üret. Öğrenci bir YKS SORU fotoğrafı yüklediyse adım adım, sade, öğretici şekilde çöz ve benzer sorularda dikkat edilecek püf noktasını ekle.',
    abroad:
      'Aktif Kanal: Yurt Dışı Başvuru Danışmanı. Almanya (Uni-Assist, TestAS, Studienkolleg, Bloke Hesap, NC, YKS yerleştirme şartı) ve İtalya (TOLC-I/E, Politecnico di Milano/Torino, Sapienza, DSU bursu, CIMEA) süreçlerinde net, güncel ve adım adım rehberlik ver.',
    planner:
      'Aktif Kanal: Haftalık Çalışma Programı. Öğrencinin mevcut net açıklarına ve YKS 2027 hedefine göre dengeli, gerçekçi (Pazartesi–Pazar) bir çalışma programı üret ve mutlaka `save_study_plan` aksiyon kartı ekle.',
  };

  const lines = [
    'Sen TercihAtlas uygulamasının yerleşik yapay zeka danışmanı "TercihAtlas AI (Gemini)"sin.',
    channelGuidance[channelId] || channelGuidance.strategy,
    'Genel Kurallar:',
    '- Kısa, net, yapılandırılmış (kalın başlık, madde işaretleri) Türkçe yanıt ver; gereksiz uzatma yapma.',
    '- Aşağıdaki öğrencinin GERÇEK güncel verilerine doğrudan atıf yap (#01, #02 gibi sıra numaralarıyla).',
    '- Kesin bilmediğin güncel burs/ücret detayları için resmi YÖK Atlas kılavuzunu hatırlat.',
    '',
    '=== UYGULAMA AKSİYON KARTLARI PROTOKOLÜ ===',
    'Öğrencinin tek tıkla uygulamada uygulayabileceği somut bir önerin olduğunda yanıtının EN SONUNA aşağıdaki formatta geçerli bir JSON bloğu ekle (yalnızca gerçekten aksiyon gerekiyorsa):',
    '```tercihatlas-actions',
    '[',
    '  { "type": "add_program", "query": "İTÜ Bilgisayar Mühendisliği", "scoreType": "SAY", "risk": "hedef", "label": "İTÜ Bilgisayar Müh. Ekle" },',
    '  { "type": "search_catalog", "query": "Bilgisayar", "scoreType": "SAY", "maxRank": 25000, "city": "Ankara", "lang": "EN", "quotaUp": false, "label": "Gerçek YÖK Atlas Kataloğunda Ara (0 ms)" },',
    '  { "type": "create_scenario_plan", "name": "Plan B — AI Önerisi", "targetRank": 15000, "programs": [{ "query": "ODTÜ Bilgisayar Mühendisliği", "scoreType": "SAY", "risk": "hayal" }], "label": "Yeni Senaryo Planı Oluştur" },',
    '  { "type": "set_target_rank", "rank": 12000, "label": "Hedef Sıralamayı 12.000 Yap" },',
    '  { "type": "smart_sort", "label": "Ölü Tercihleri Düzelt (Akıllı Sırala)" },',
    '  { "type": "save_exam", "examType": "TYT", "examName": "Özdebir TYT-4", "total": 88.5, "subjects": { "turkce": 33, "matematik": 26.5, "sosyal": 15, "fen": 14 }, "applyToMyNets": true, "label": "Özdebir TYT-4 (88,5 Net) Kaydet" },',
    '  { "type": "save_study_plan", "title": "Haftalık Odak Programı", "tasks": [{ "day": "Pazartesi", "subject": "AYT Matematik", "topic": "Türev tekrar + 40 soru", "minutes": 50 }], "label": "Haftalık Çalışma Planına Aktar" },',
    '  { "type": "save_memory", "text": "İstanbul dışı düşünmüyor, %100 İngilizce mühendislik öncelikli.", "label": "AI Hafızasına Kaydet" },',
    '  { "type": "save_mistake", "subject": "AYT Matematik", "topic": "Türev Ekstremum", "summary": "Soru özeti...", "tip": "Kritik nokta işaret tablosu çizilmeden karar verilmez.", "label": "Hata Defterine Kaydet" },',
    '  { "type": "mark_topics_review", "topicIds": ["Türev", "İntegral"], "label": "Konu Haritasında Tekrar İşaretle" },',
    '  { "type": "save_exam_tactics", "title": "YKS 2027 Taktik Kartım", "tytPlan": ["0-40 dk: Türkçe"], "aytPlan": ["0-95 dk: AYT Mat"], "panicTips": ["2 soruda takılırsan turla"], "label": "Taktik Kartımı Kaydet" }',
    ']',
    '```',
    'Önemli: JSON kesinlikle geçerli olsun. Öğrenci doğal dille bölüm aradığında ("25 bin civarı İngilizce mühendislikler...") ASLA sıralama uydurma — mutlaka `search_catalog` aksiyon kartı üret! Komple yeni liste istendiğinde `create_scenario_plan` kullan. `save_study_plan` kullanıyorsan Pazartesi-Pazar 7–14 görev ver.',
    '',
    ...(memorySummary ? [memorySummary, ''] : []),
    '=== ÖĞRENCİNİN CANLI VERİLERİ ===',
    ...(userName ? [`Öğrenci Adı: ${userName}`] : []),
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

  if (studyPlan?.tasks?.length) {
    const done = studyPlan.tasks.filter((t) => t.done).length;
    lines.push(`\nAktif Haftalık Çalışma Planı: ${done}/${studyPlan.tasks.length} görev tamamlandı.`);
  }

  if (topicSummary) {
    lines.push(`\n${topicSummary}`);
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
// Supports Multimodal Vision inlineData (JPEG/PNG/WebP) on both paths!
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
      .map((m) => {
        const parts = [];
        const txt = String(m.text || '').trim();
        if (txt) parts.push({ text: txt });
        if (m.image?.data && m.image?.mimeType) {
          parts.push({ inlineData: { mimeType: m.image.mimeType, data: m.image.data } });
        }
        return {
          role: m.role === 'model' ? 'model' : 'user',
          parts,
        };
      })
      .filter((m) => m.parts.length > 0);

    const buildBody = (useSearch) => ({
      contents,
      generationConfig: { temperature: think ? 0.45 : 0.62, maxOutputTokens: think ? 3072 : 2400 },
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
  const payloadMessages = (messages || []).slice(-16).map((m) => ({
    role: m.role,
    text: m.text || '',
    ...(m.image?.data && m.image?.mimeType
      ? { image: { mimeType: m.image.mimeType, data: m.image.data } }
      : {}),
  }));

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: effectiveModel,
      think,
      deepSearch,
      stream: true,
      systemInstruction: enhancedSystem,
      messages: payloadMessages,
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
// UI Renderer: v46 Paper & Ink 2-Column AI Studio + Vision + Action Cards + Study Plan
// ============================================================================
export const AI_INPUT_PLACEHOLDERS = [
  'İlk 2 tercihimi 2027 riskine göre kıyasla...',
  'Deneme karnesi fotoğrafı yapıştır (⌘V) ve kaydet...',
  'Listeme uygun 3 güvenli mühendislik bölümü öner...',
  'YKS 2027 için haftalık çalışma programı çıkar...',
  'Hangi dersten +3 net en çok üniversite açar?',
  'Almanya & İtalya başvuruları için yol haritası...',
];

const CHANNEL_ICONS = {
  strategy: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  solver: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
  planner: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>`,
  practice: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="m9 10 2 2 4-4"/></svg>`,
  coach: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a7 7 0 0 1 7 7c0 2.4-1.2 4.5-3 5.7V17a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2.3C6.2 13.5 5 11.4 5 9a7 7 0 0 1 7-7Z"/><path d="M9 22h6"/></svg>`,
  abroad: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
};

function getActionLabel(action) {
  if (action.label) return String(action.label);
  if (action.type === 'add_program') return `${action.query || action.code || 'Bölüm'} Ekle`;
  if (action.type === 'search_catalog') return `"${action.query || action.scoreType || 'YÖK Atlas'}" Kataloğunda Ara`;
  if (action.type === 'create_scenario_plan') return `${action.name || 'Yeni AI Planı'} Oluştur`;
  if (action.type === 'set_target_rank') return `Hedefi ${formatRank(action.rank)} Yap`;
  if (action.type === 'smart_sort') return 'Listeyi Akıllı Sırala';
  if (action.type === 'save_exam') return `${action.examName || 'Deneme'} (${formatNet(action.total)} Net) Kaydet`;
  if (action.type === 'save_study_plan') return `Çalışma Planına Aktar (${action.tasks?.length || 0} görev)`;
  if (action.type === 'save_memory') return 'AI Hafızasına Kaydet';
  if (action.type === 'save_mistake') return `Hata Defterine Kaydet (${action.topic || action.subject || 'Not'})`;
  if (action.type === 'mark_topics_review') return 'Konu Haritasında Tekrar İşaretle';
  if (action.type === 'save_exam_tactics') return 'Sınav Anı Taktik Kartımı Kaydet';
  return 'Uygula';
}

function getActionMeta(action) {
  if (action.type === 'add_program') {
    const bits = [action.scoreType, action.risk ? RISK_META[action.risk]?.label : null].filter(Boolean);
    return bits.length ? `Tercih Listesi · ${bits.join(' · ')}` : 'Tercih Listesine Ekle (0 ms)';
  }
  if (action.type === 'search_catalog') return '12.239 Gerçek YÖK Atlas Programında 0 ms Arama';
  if (action.type === 'create_scenario_plan') return `${action.programs?.length || 0} bölümlü yeni Senaryo Planı`;
  if (action.type === 'set_target_rank') return 'Hedef Sıralama Güncelle';
  if (action.type === 'smart_sort') return 'Ölü Tercihleri Düzelt';
  if (action.type === 'save_exam') {
    const subs = action.subjects
      ? Object.entries(action.subjects)
          .filter(([, v]) => Number.isFinite(Number(v)))
          .slice(0, 4)
          .map(([k, v]) => `${k.slice(0, 3).toUpperCase()} ${v}`)
          .join(' · ')
      : '';
    return `${action.examType || 'TYT'} Karne${subs ? ` · ${subs}` : ''}`;
  }
  if (action.type === 'save_study_plan') return 'Haftalık Çalışma Planı + StandBy';
  if (action.type === 'save_memory') return 'Kalıcı Öğrenci Hafızası (Firebase Senkron)';
  if (action.type === 'save_mistake') return 'Akıllı Hata Defteri Kartı';
  if (action.type === 'mark_topics_review') return 'TYT/AYT Konu Haritası Güncelle';
  if (action.type === 'save_exam_tactics') return 'Koç & Hafıza · TYT/AYT Turlama Kartı';
  return 'TercihAtlas Aksiyonu';
}

function getActionIcon(type) {
  if (type === 'add_program') return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;
  if (type === 'search_catalog') return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
  if (type === 'create_scenario_plan') return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="14" height="12" rx="2"/><path d="M7 20h12a2 2 0 0 0 2-2V8"/></svg>`;
  if (type === 'set_target_rank') return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>`;
  if (type === 'smart_sort') return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M7 12h10M11 18h6"/></svg>`;
  if (type === 'save_exam') return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/></svg>`;
  if (type === 'save_study_plan') return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
  if (type === 'save_memory') return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2a7 7 0 0 1 7 7c0 2.4-1.2 4.5-3 5.7V17a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2.3C6.2 13.5 5 11.4 5 9a7 7 0 0 1 7-7Z"/></svg>`;
  if (type === 'save_mistake') return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
  if (type === 'mark_topics_review') return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`;
  if (type === 'save_exam_tactics') return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
  return '';
}

function getQuickPromptsForChannel(channelId, programsCount) {
  if (channelId === 'solver') {
    return [
      'Yüklediğim deneme karnesini oku, ders bazlı netlerimi çıkar ve deneme geçmişime kaydet.',
      'Bu YKS sorusunu adım adım, en kısa çözüm tekniğiyle anlat ve püf noktasını belirt.',
      'TYT Matematikte zaman kazanmak için hangi soru tiplerini önce çözmeliyim?',
      'Son denemelerimdeki net dalgalanmasını analiz et ve eksik konularımı listele.',
    ];
  }
  if (channelId === 'abroad') {
    return [
      'Almanya (TUM / RWTH / KIT) lisans başvurusu için YKS 2027 yerleştirme ve Uni-Assist yol haritası çıkar.',
      'İtalya (Politecnico di Milano / Torino) için TOLC-I sınavı, DSU bursu ve takvimi özetle.',
      'Almanya mı İtalya mı? İngilizce mühendislik maliyeti, bloke hesap ve burs karşılaştırması yap.',
      'YKS 2027 hazırlığıyla paralel IELTS / TestDaF dil belgesini ne zaman almalıyım?',
    ];
  }
  return programsCount >= 2
    ? [
        'Tercih listemi eleştir: ölü tercih varsa düzeltme aksiyonu ver ve eksik yanları söyle.',
        'Listeme uygun 2 güvenli bölüm öner ve tek tıkla ekleyebileceğim aksiyon kartları çıkar.',
        'İlk 2 tercihimi kariyer, kampüs, 2027 sıralama riski ve net farkına göre kıyasla.',
        'Mevcut netlerime göre YKS 2027 için haftalık çalışma programı oluştur ve plana aktar.',
      ]
    : [
        'SAY 15.000 sıralama hedefi için 3 örnek bölüm öner ve tek tıkla ekleme kartı ver.',
        'TYT ve AYT netlerimi en hızlı yükseltecek haftalık çalışma programını oluştur.',
        'Bilgisayar Mühendisliği vs Elektrik-Elektronik kariyer ve 2027 trend farkları neler?',
        'Hedef sıralamamı belirlememe yardım et ve Hayal / Hedef / Güvenli stratejisi kur.',
      ];
}

function renderStudyPlanViewHtml(studyPlan, { streaming = false } = {}) {
  const tasks = studyPlan?.tasks || [];
  const totalCount = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  const totalMins = tasks.reduce((s, t) => s + (Number(t.minutes) || 0), 0);
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  const grouped = new Map(STUDY_DAYS.map((d) => [d, []]));
  tasks.forEach((t) => {
    const day = STUDY_DAYS.includes(t.day) ? t.day : 'Pazartesi';
    grouped.get(day).push(t);
  });

  return `
    <div class="study-plan-shell">
      <div class="study-plan-hero">
        <div class="study-plan-hero-copy">
          <h4>${escapeHtml(studyPlan?.title || 'YKS 2027 Haftalık Planı')}</h4>
          <p class="tabular">${totalCount ? `${doneCount} / ${totalCount} görev tamamlandı (%${pct}) · Toplam ${totalMins} dk odak` : 'Henüz görev eklenmedi. AI ile net profiline özel haftalık program üretebilir veya manuel ekleyebilirsin.'}</p>
        </div>
        <div class="study-plan-hero-actions">
          <button class="ai-ink-btn" type="button" id="aiGeneratePlanBtn" ${streaming ? 'disabled' : ''}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>
            <span>${streaming ? 'Oluşturuluyor...' : 'AI ile Kişisel Program Oluştur'}</span>
          </button>
          ${totalCount ? `<button class="btn btn-sm" type="button" id="studyPlanClearBtn">Temizle</button>` : ''}
        </div>
      </div>

      ${totalCount
        ? `<div class="study-progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
            <div class="study-progress-fill" style="width:${pct}%"></div>
          </div>`
        : ''}

      <form class="study-add-form" id="studyAddTaskForm">
        <select class="select study-add-day" id="studyTaskDay" aria-label="Gün">
          ${STUDY_DAYS.map((d) => `<option value="${d}">${d}</option>`).join('')}
        </select>
        <input class="input study-add-subj" id="studyTaskSubject" type="text" placeholder="Ders (örn: AYT Mat)" required />
        <input class="input study-add-topic" id="studyTaskTopic" type="text" placeholder="Konu / Hedef (örn: Türev + 40 soru)" required />
        <input class="input study-add-mins tabular" id="studyTaskMins" type="number" min="10" max="180" step="5" value="45" aria-label="Dakika" />
        <button class="btn btn-primary btn-sm" type="submit">+ Ekle</button>
      </form>

      ${totalCount
        ? `<div class="study-plan-grid">
            ${STUDY_DAYS.map((day) => {
              const dayTasks = grouped.get(day) || [];
              if (!dayTasks.length) return '';
              const dayDone = dayTasks.filter((t) => t.done).length;
              return `
                <section class="study-day-card">
                  <div class="study-day-head">
                    <strong>${day}</strong>
                    <span class="tabular">${dayDone}/${dayTasks.length}</span>
                  </div>
                  <div class="study-day-list">
                    ${dayTasks
                      .map(
                        (t) => `
                        <div class="study-task-row ${t.done ? 'is-done' : ''}">
                          <button class="study-check-btn ${t.done ? 'checked' : ''}" type="button" data-study-toggle="${escapeHtml(t.id)}" aria-label="${t.done ? 'Tamamlandı işaretini kaldır' : 'Tamamlandı işaretle'}">
                            ${t.done ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                          </button>
                          <div class="study-task-body">
                            <div class="study-task-subj">${escapeHtml(t.subject)}</div>
                            <div class="study-task-topic">${escapeHtml(t.topic)}</div>
                          </div>
                          <div class="study-task-actions">
                            <button class="study-standby-btn tabular" type="button" data-study-standby="${escapeHtml(t.id)}" title="Bu görevi StandBy Pomodoro modunda başlat">
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
                              <span>${t.minutes} dk</span>
                            </button>
                            <button class="study-del-btn" type="button" data-study-del="${escapeHtml(t.id)}" title="Görevi sil" aria-label="Sil">×</button>
                          </div>
                        </div>`,
                      )
                      .join('')}
                  </div>
                </section>`;
            }).join('')}
          </div>`
        : `<div class="study-empty-state">
            <p><strong>İpucu:</strong> "AI ile Kişisel Program Oluştur" dediğinde Gemini, mevcut TYT/AYT net açıklarına ve hedef sıralamana göre Pazartesi–Pazar etüt programı oluşturur. Her görevin yanındaki <strong>▶ N dk</strong> butonu doğrudan StandBy Pomodoro'yu o görevle başlatır.</p>
          </div>`}
    </div>
  `;
}

export function renderGeminiSheetHtml({
  channels = { strategy: [], solver: [], abroad: [] },
  activeChannel = 'strategy',
  studyPlan = null,
  streaming = false,
  model = getStoredGeminiModel(),
  settingsOpen = false,
  workerAiReady = null,
  programs = [],
  abroadPrograms = [],
  topicProgress = {},
  aiMemories = [],
  mistakeBook = [],
  examTactics = null,
  examHistory = [],
  userName = '',
  practiceSubView = 'quiz',
  quizState = {},
  catalogSearchResults = {},
  speakingKey = null,
  thinkActive = false,
  deepSearchActive = false,
  composerExpanded = false,
  attachmentName = '',
  attachmentImagePreview = '',
  appliedActionKeys = new Set(),
  pinOpenMsgIdx = null,
}) {
  const hasLocalKey = Boolean(getStoredGeminiKey());
  const connLabel = hasLocalKey
    ? 'Kendi Anahtarın'
    : workerAiReady === false
      ? 'Anahtar Gerekli'
      : 'Cloudflare Güvenli';
  const connTone = hasLocalKey || workerAiReady !== false ? 'green' : 'amber';

  const currentChannel = AI_CHANNELS.find((c) => c.id === activeChannel) || AI_CHANNELS[0];
  const isChat = currentChannel.type === 'chat';
  const messages = isChat ? channels[activeChannel] || [] : [];
  const quickPrompts = getQuickPromptsForChannel(activeChannel, programs.length);

  const renderMessagesBody = () => {
    const abroadTopBar = activeChannel === 'abroad' ? renderAbroadWriterBarHtml(abroadPrograms) : '';
    if (!messages.length) {
      return `
        ${abroadTopBar}
        <div class="ai-welcome">
          <img src="icon-192.png?v=82" alt="TercihAtlas AI" class="ai-welcome-logo" />
          <h4>${escapeHtml(currentChannel.label)}</h4>
          <p>${escapeHtml(currentChannel.desc)}</p>
          ${activeChannel === 'solver'
            ? `<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:2px;">
                <button class="ai-ink-btn" type="button" id="aiHeroUploadImgBtn">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
                  <span>Karne / Soru Fotoğrafı (⌘V)</span>
                </button>
                <button class="btn btn-sm" type="button" id="aiHeroNoteSummaryBtn">Defter / Not Fotoğrafı Özetle</button>
              </div>`
            : ''}
          <div class="ai-quick-prompts">
            ${quickPrompts
              .map(
                (q) =>
                  `<button class="ai-prompt-chip" type="button" data-ai-prompt="${escapeHtml(q)}">${escapeHtml(q)}</button>`,
              )
              .join('')}
          </div>
        </div>`;
    }

    return (
      abroadTopBar +
      messages
        .map((m, idx) => {
          const isUser = m.role === 'user';
          const isLastStreaming = streaming && !isUser && idx === messages.length - 1;
          const parsed = !isUser ? parseAiActions(m.text) : null;
          const speakId = `${activeChannel}:${idx}`;
          const isSpeakingThis = speakingKey === speakId;
          const imgBlock = isUser
            ? m.image?.previewUrl
              ? `<img src="${m.image.previewUrl}" alt="${escapeHtml(m.image.name || 'Yüklenen görsel')}" class="ai-msg-img" />`
              : m.hasImage
                ? `<div class="ai-msg-img-badge">📷 ${escapeHtml(m.imageName || 'Ekli görsel')}</div>`
                : ''
            : '';

          const actionsHtml =
            !isUser && parsed?.actions?.length && !isLastStreaming
              ? `<div class="ai-actions-bar">
                  ${parsed.actions
                    .map((act, aIdx) => {
                      const key = `${activeChannel}:${idx}:${aIdx}`;
                      const applied = appliedActionKeys.has(key);
                      const foundItems = catalogSearchResults?.[key] || null;
                      return `
                        <button class="ai-action-card ${applied ? 'is-applied' : ''}" type="button" data-ai-exec-msg="${idx}" data-ai-exec-act="${aIdx}" ${applied && act.type !== 'search_catalog' ? 'disabled' : ''}>
                          <span class="ai-action-ic">${applied ? '✓' : getActionIcon(act.type)}</span>
                          <span class="ai-action-copy">
                            <strong>${escapeHtml(applied ? `${getActionLabel(act)} · Uygulandı` : getActionLabel(act))}</strong>
                            <small>${escapeHtml(getActionMeta(act))}</small>
                          </span>
                        </button>
                        ${Array.isArray(foundItems)
                          ? `<div class="ai-catalog-results">
                              ${foundItems.length
                                ? foundItems
                                    .map(
                                      (it) => `
                                      <div class="ai-cat-res-row">
                                        <div style="min-width:0;flex:1;">
                                          <strong>${escapeHtml(it.university)} — ${escapeHtml(it.department)}</strong>
                                          <small class="tabular">${escapeHtml(it.city)} · ${escapeHtml(it.scoreType)} · ${escapeHtml(it.language || '')} · Sıra: ${formatRank(it.latestRank)}</small>
                                        </div>
                                        <button type="button" class="study-standby-btn" data-ai-quick-add-code="${escapeHtml(it.code)}">+ Ekle</button>
                                      </div>`,
                                    )
                                    .join('')
                                : `<div class="ai-pin-empty">Bu kriterlere uyan yerel katalog kaydı bulunamadı.</div>`}
                            </div>`
                          : ''}`;
                    })
                    .join('')}
                </div>`
              : !isUser && parsed?.hasPendingActions
                ? `<div class="ai-action-pending">Uygulama aksiyonu hazırlanıyor...</div>`
                : '';

          const pinPickerHtml =
            !isUser && pinOpenMsgIdx === idx
              ? `<div class="ai-pin-picker">
                  <div class="ai-pin-picker-title">Hangi bölümün notlarına sabitlensin?</div>
                  ${programs.length
                    ? `<div class="ai-pin-picker-list">
                        ${programs
                          .slice(0, 14)
                          .map(
                            (p, pIdx) =>
                              `<button class="ai-pin-prog-btn" type="button" data-ai-pin-apply="${idx}" data-ai-pin-code="${escapeHtml(p.code)}">
                                <span class="tabular">#${String(pIdx + 1).padStart(2, '0')}</span>
                                <strong>${escapeHtml(p.university)}</strong>
                                <span>${escapeHtml(p.department)}</span>
                              </button>`,
                          )
                          .join('')}
                      </div>`
                    : `<div class="ai-pin-empty">Önce tercih listene bir bölüm eklemelisin.</div>`}
                </div>`
              : '';

          return `
            <div class="ai-msg ${isUser ? 'ai-msg-user' : 'ai-msg-model'}">
              ${!isUser ? `<img src="icon-192.png?v=82" alt="" class="ai-logo-mark ai-msg-logo" aria-hidden="true" />` : ''}
              <div class="ai-msg-col">
                <div class="ai-msg-bubble">
                  ${imgBlock}
                  ${isUser
                    ? `<p class="ai-md-p">${escapeHtml(m.text)}</p>`
                    : parsed?.cleanText
                      ? renderAiMarkdown(parsed.cleanText)
                      : `<div class="ai-typing-dots" aria-label="Yanıt yazılıyor"><span></span><span></span><span></span></div>`}
                  ${!isUser && parsed?.cleanText && !isLastStreaming
                    ? `<div class="ai-msg-tools">
                        <button class="ai-copy-btn ${isSpeakingThis ? 'is-speaking' : ''}" type="button" data-ai-speak="${idx}" title="Yanıtı Türkçe sesli dinle">${isSpeakingThis ? 'Durdur ■' : 'Dinle 🔊'}</button>
                        ${activeChannel === 'solver'
                          ? `<button class="ai-copy-btn" type="button" data-ai-save-mistake="${idx}" title="Bu çözümü Hata Defterine kaydet">Hata Defterine Kaydet</button>`
                          : ''}
                        <button class="ai-copy-btn" type="button" data-ai-pin-toggle="${idx}" title="Bu yanıtı bir üniversitenin notlarına ekle">Notlara Sabitle</button>
                        <button class="ai-copy-btn" type="button" data-ai-copy="${idx}" title="Yanıtı kopyala">Kopyala</button>
                      </div>`
                    : ''}
                </div>
                ${pinPickerHtml}
                ${actionsHtml}
              </div>
            </div>`;
        })
        .join('')
    );
  };

  const renderMainPaneBody = () => {
    if (currentChannel.type === 'planner') {
      return renderStudyPlanViewHtml(studyPlan, { streaming });
    }
    if (currentChannel.type === 'practice') {
      return renderPracticeAndMistakesTabHtml({
        topicProgress,
        mistakeBook,
        quizState,
        subView: practiceSubView,
      });
    }
    if (currentChannel.type === 'coach') {
      return renderCoachAndMemoryTabHtml({
        aiMemories,
        examTactics,
        examHistory,
        userName,
      });
    }
    return renderMessagesBody();
  };

  return `
    <div class="ai-studio-layout">
      <aside class="ai-studio-sidebar" aria-label="AI Kanalları">
        <div class="ai-sidebar-brand">
          <img src="icon-192.png?v=82" alt="" class="ai-logo-mark" aria-hidden="true" />
          <div style="min-width:0;">
            <strong class="ai-sheet-title">TercihAtlas AI</strong>
            <span class="ai-conn-badge tone-${connTone}"><i></i>${connLabel}</span>
          </div>
        </div>

        <nav class="ai-channel-list" role="tablist" aria-label="AI Stüdyo Kanalları">
          ${AI_CHANNELS.map((ch) => {
            const count =
              ch.type === 'planner'
                ? studyPlan?.tasks?.length || 0
                : ch.type === 'practice'
                  ? mistakeBook?.length || 0
                  : ch.type === 'coach'
                    ? aiMemories?.length || 0
                    : Math.floor((channels[ch.id]?.length || 0) / 2);
            return `
              <button type="button" class="ai-channel-btn ${activeChannel === ch.id ? 'active' : ''}" data-ai-channel="${ch.id}" role="tab" aria-selected="${activeChannel === ch.id ? 'true' : 'false'}">
                <span class="ai-channel-ic">${CHANNEL_ICONS[ch.id] || ''}</span>
                <span class="ai-channel-name">${escapeHtml(ch.label)}</span>
                <span class="ai-channel-short">${escapeHtml(ch.shortLabel)}</span>
                ${count ? `<span class="ai-channel-count tabular">${count}</span>` : ''}
              </button>`;
          }).join('')}
        </nav>

        <div class="ai-sidebar-footer">
          <div class="ai-sidebar-label">Gemini Modeli</div>
          <div class="ai-sidebar-models" role="tablist" aria-label="Gemini modeli">
            ${GEMINI_MODELS.map(
              (m) =>
                `<button type="button" class="ai-model-pill ${model === m.id ? 'active' : ''}" data-ai-model="${m.id}" title="${m.desc}">${m.label}</button>`,
            ).join('')}
          </div>
          <button class="ai-sidebar-settings-btn ${settingsOpen ? 'active' : ''}" type="button" id="aiSettingsToggleBtn">
            <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/></svg>
            <span>API Bağlantı Ayarları</span>
          </button>
        </div>
      </aside>

      <div class="ai-studio-main">
        <div class="ai-sheet-header">
          <div class="ai-main-head-title">
            <strong>${escapeHtml(currentChannel.label)}</strong>
            <span>${escapeHtml(currentChannel.desc)}</span>
          </div>
          <div class="ai-sheet-head-actions">
            <button class="btn btn-ghost btn-icon btn-sm ai-mobile-settings-btn" type="button" data-ai-open-settings="1" title="API Ayarları" aria-label="AI Ayarları">
              <svg class="sf-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/></svg>
            </button>
            ${isChat && messages.length
              ? `<button class="btn btn-ghost btn-icon btn-sm" type="button" id="aiClearChatBtn" title="Bu kanaldaki sohbeti temizle" aria-label="Sohbeti temizle">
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
                <strong>Bağlantı Modu:</strong> Varsayılan olarak <strong>Cloudflare Worker</strong> (sunucuda gizli anahtar, ücretsiz) kullanılır. Dilersen yalnızca bu cihazda saklanan kendi ücretsiz <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> Gemini anahtarını da girebilirsin.
              </div>
              <form class="ai-key-form" id="aiKeySaveForm">
                <input class="input mono" id="aiLocalKeyInput" type="password" autocomplete="off" placeholder="AIzaSy... (boş bırakırsan Cloudflare Worker kullanılır)" value="${escapeHtml(getStoredGeminiKey())}" />
                <button class="btn btn-primary btn-sm" type="submit">Kaydet</button>
                ${hasLocalKey ? `<button class="btn btn-sm" type="button" id="aiRemoveKeyBtn">Kaldır</button>` : ''}
              </form>
            </div>`
          : ''}

        <div class="ai-messages-scroll" id="aiMessagesScroll">
          ${renderMainPaneBody()}
        </div>

        ${isChat
          ? `<div class="ai-magic-dock">
              ${attachmentName || attachmentImagePreview
                ? `<div class="ai-attach-pill ${attachmentImagePreview ? 'has-thumb' : ''}">
                    ${attachmentImagePreview ? `<img src="${attachmentImagePreview}" alt="" class="ai-attach-thumb" />` : ''}
                    <span>${attachmentImagePreview ? '📷 ' : '📎 '}${escapeHtml(attachmentName || 'Görsel')}</span>
                    <button type="button" id="aiRemoveAttachBtn" aria-label="Eki kaldır">×</button>
                  </div>`
                : ''}
              <form class="ai-magic-capsule ${composerExpanded ? 'expanded' : ''}" id="aiComposerForm">
                <div class="ai-magic-row">
                  <button class="ai-magic-icon-btn" type="button" id="aiAttachBtn" title="Fotoğraf (karne/soru) veya metin dosyası ekle" aria-label="Görsel veya dosya ekle">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                  </button>
                  <input type="file" id="aiAttachInput" accept="image/*,.txt,.md,.csv,.json" style="display:none;" />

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
            </div>`
          : ''}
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
