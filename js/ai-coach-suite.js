/**
 * TercihAtlas — v52 AI Coach Suite (Features 1–12)
 * Powers:
 *  - #1 Long-Term AI Student Memory
 *  - #2 Interactive Topic Quiz (YKS 5-Question Mini Test -> Marks Topic Done)
 *  - #3 Smart Mistake Book (Flashcards + Twin Question Generator)
 *  - #4 Program Detail AI Pros/Cons & 2027 Risk Research
 *  - #6 Turkish Voice Coach (Web Speech Synthesis TTS)
 *  - #7 Weekly AI Coach Report Card
 *  - #9 Exam Root-Cause Diagnosis (Time / Attention / Concept -> Marks Review)
 *  - #11 Exam Day Tactics & Pacing Card (TYT 165m / AYT 180m)
 *  - #12 Abroad Application AI Writer (Motivation Letter / Admissions Email / Checklist)
 */

import { escapeHtml, formatRank, formatNet } from './utils.js?v=40';
import { YKS_TOPICS_CATALOG, computeTopicStats } from './study-topics-interview.js?v=142';

// ============================================================================
// #1 Long-Term AI Student Memory Helper
// ============================================================================
export function summarizeMemoriesForAi(memories = []) {
  const list = Array.isArray(memories) ? memories.filter((m) => m && m.text) : [];
  if (!list.length) return '';
  return `ÖĞRENCİNİN KALICI AI HAFIZASI (Bunları mutlaka dikkate al):\n${list
    .slice(0, 14)
    .map((m) => `- ${m.text}`)
    .join('\n')}`;
}

// ============================================================================
// #6 Turkish Voice Coach (Web Speech Synthesis TTS — Zero Dependencies)
// ============================================================================
let activeSpeakKey = null;

function stripMarkdownForSpeech(raw) {
  return String(raw || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*_`>~]/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stopAiSpeech() {
  activeSpeakKey = null;
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    /* ignore */
  }
}

export function getActiveSpeakKey() {
  return activeSpeakKey;
}

export function toggleAiSpeech(key, rawText, onChange = () => {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, speaking: false };
  }
  if (activeSpeakKey === key) {
    stopAiSpeech();
    onChange(null);
    return { supported: true, speaking: false };
  }
  stopAiSpeech();
  const clean = stripMarkdownForSpeech(rawText);
  if (!clean) return { supported: true, speaking: false };

  const utter = new SpeechSynthesisUtterance(clean.slice(0, 3200));
  utter.lang = 'tr-TR';
  utter.rate = 1.04;
  try {
    const voices = window.speechSynthesis.getVoices?.() || [];
    const trVoice =
      voices.find((v) => /^tr/i.test(v.lang) && /yelda|samantha|google|apple/i.test(v.name)) ||
      voices.find((v) => /^tr/i.test(v.lang));
    if (trVoice) utter.voice = trVoice;
  } catch {
    /* ignore */
  }

  activeSpeakKey = key;
  onChange(key);
  utter.onend = () => {
    if (activeSpeakKey === key) {
      activeSpeakKey = null;
      onChange(null);
    }
  };
  utter.onerror = () => {
    if (activeSpeakKey === key) {
      activeSpeakKey = null;
      onChange(null);
    }
  };
  window.speechSynthesis.speak(utter);
  return { supported: true, speaking: true };
}

// ============================================================================
// #2 Interactive Topic Quiz (5 YKS Questions -> Mark Topic Done)
// ============================================================================
export function findTopicMetaById(topicId) {
  for (const subj of YKS_TOPICS_CATALOG) {
    const hit = subj.topics.find((t) => t.id === topicId);
    if (hit) return { ...hit, subject: subj.subject, exam: subj.exam, subjectId: subj.id };
  }
  return null;
}

export function buildTopicQuizPrompt(topicMeta) {
  return [
    `Öğrenci için "${topicMeta.subject} — ${topicMeta.name}" (${topicMeta.exam}) konusunda YKS 2027 tarzı tam 5 adet çoktan seçmeli mini test sorusu üret.`,
    'Sorular net, hatasız, orta-ileri ÖSYM kalitesinde ve her biri 5 şıklı (A, B, C, D, E) olsun.',
    'Yanıtını SADECE aşağıdaki geçerli JSON bloğu içinde ver:',
    '```tercihatlas-quiz',
    '{',
    `  "topicId": "${topicMeta.id}",`,
    `  "title": "${topicMeta.subject} · ${topicMeta.name}",`,
    '  "questions": [',
    '    {',
    '      "q": "Soru metni...",',
    '      "options": ["A) ...", "B) ...", "C) ...", "D) ...", "E) ..."],',
    '      "answerIndex": 0,',
    '      "explanation": "Kısa, öğretici çözüm açıklaması..."',
    '    }',
    '  ]',
    '}',
    '```',
  ].join('\n');
}

export function parseAiQuizJson(rawText) {
  const text = String(rawText || '');
  const match = text.match(/```tercihatlas-quiz\s*([\s\S]*?)```/i) || text.match(/(\{[\s\S]*"questions"[\s\S]*\})/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(String(match[1] || '').trim());
    if (!parsed || !Array.isArray(parsed.questions) || !parsed.questions.length) return null;
    const questions = parsed.questions
      .filter((q) => q && q.q && Array.isArray(q.options) && q.options.length >= 4)
      .slice(0, 5)
      .map((q) => ({
        q: String(q.q),
        options: q.options.slice(0, 5).map(String),
        answerIndex: Math.max(0, Math.min(q.options.length - 1, Number(q.answerIndex) || 0)),
        explanation: String(q.explanation || ''),
      }));
    if (!questions.length) return null;
    return {
      topicId: parsed.topicId ? String(parsed.topicId) : null,
      title: String(parsed.title || 'YKS Mini Test'),
      questions,
    };
  } catch {
    return null;
  }
}

// ============================================================================
// #4 Program Detail AI Research (Pros / Cons / 2027 Risk Summary)
// ============================================================================
export function buildProgramResearchPrompt(p) {
  return [
    `${p.university} — ${p.department} (${p.city}, ${p.scoreType}, ${p.language || ''}, ${p.scholarship || ''}, Son Taban Sıralama: ${formatRank(p.latestRank)}) için YKS 2027 adayı gözünden objektif, kısa bir inceleme yap.`,
    '1) 2-3 cümlelik genel değerlendirme ve kariyer/2027 sıralama riski özeti yaz.',
    '2) Yanıtının EN SONUNA aşağıdaki geçerli JSON bloğunu ekle (3-4 somut artı, 2-3 dürüst eksi):',
    '```tercihatlas-proscons',
    '{',
    '  "pros": ["Somut artı 1", "Somut artı 2", "Somut artı 3"],',
    '  "cons": ["Dürüst eksi 1", "Dürüst eksi 2"]',
    '}',
    '```',
  ].join('\n');
}

export function parseProgramProsConsJson(rawText) {
  const text = String(rawText || '');
  let result = null;
  let hasPending = false;
  let cleanText = text.replace(/```tercihatlas-proscons\s*([\s\S]*?)```/gi, (_f, inner) => {
    try {
      const parsed = JSON.parse(String(inner || '').trim());
      if (parsed && (Array.isArray(parsed.pros) || Array.isArray(parsed.cons))) {
        result = {
          pros: (parsed.pros || []).map((s) => String(s).trim()).filter(Boolean).slice(0, 5),
          cons: (parsed.cons || []).map((s) => String(s).trim()).filter(Boolean).slice(0, 5),
        };
      }
    } catch {
      /* ignore */
    }
    return '';
  });
  const openIdx = cleanText.search(/```tercihatlas-proscons\b/i);
  if (openIdx !== -1) {
    cleanText = cleanText.slice(0, openIdx);
    hasPending = true;
  }
  return { cleanText: cleanText.trim(), result, hasPending };
}

// ============================================================================
// #7 Weekly AI Coach Report Prompt & #9 Root-Cause & #11 Tactics & #12 Abroad
// ============================================================================
export function readStandbyQuickStats() {
  try {
    const raw = localStorage.getItem('tercihatlas_standby_v1');
    if (!raw) return { minutes: 0, sessions: 0 };
    const d = JSON.parse(raw);
    return { minutes: Number(d?.minutes) || 0, sessions: Number(d?.sessions) || 0 };
  } catch {
    return { minutes: 0, sessions: 0 };
  }
}

export function buildWeeklyCoachPrompt(state, studyPlan, userName = '') {
  const topicStats = computeTopicStats(state?.topicProgress || {});
  const sb = readStandbyQuickStats();
  const planTasks = studyPlan?.tasks || [];
  const planDone = planTasks.filter((t) => t.done).length;
  const recentExams = (state?.examHistory || []).slice(0, 4);
  const examSummary = recentExams.length
    ? recentExams.map((e) => `${e.examType} "${e.examName}": ${formatNet(e.total)} net`).join(' | ')
    : 'Henüz deneme kaydı yok';

  return [
    `${userName ? `${userName} için ` : ''}bu haftanın "Haftalık YKS 2027 AI Koç Karnesi"ni çıkar.`,
    `Veriler: Konu Haritası %${topicStats.pct} (TYT %${topicStats.tytPct}, AYT %${topicStats.aytPct}, Tekrar Gerekli: ${topicStats.review} konu) | Haftalık Plan: ${planDone}/${planTasks.length} görev tamamlandı | Bugünkü StandBy Odak: ${sb.minutes} dk (${sb.sessions} etüt) | Son Denemeler: ${examSummary} | Hata Defteri: ${(state?.mistakeBook || []).length} kart.`,
    'Çıktı formatı: 1) Bu Haftanın Genel Notu (A/B/C gibi + 1 cümle özet), 2) En Güçlü Yönün, 3) Önümüzdeki Hafta İçin 3 Net Öncelik, 4) İstersen haftalık planı güncellemek için kısa öneri.',
  ].join('\n');
}

export function buildRootCausePrompt({ examName = 'Son Deneme', cause = 'Süre Yetmedi', weakSubjects = '' } = {}) {
  return [
    `Deneme Kök-Neden Teşhisi yap. Deneme: "${examName}". Ana kaçış nedeni: "${cause}". Zorlandığım dersler/konular: "${weakSubjects || 'Genel'}".`,
    '1) Bu sorunun gerçek kök nedenini ve 2 haftalık somut çözüm reçetesini (branş denemesi, turlama, konu tekrarı) kısa maddelerle yaz.',
    '2) Eğer konu eksiği veya tekrar ihtiyacı varsa, Konu Haritasındaki ilgili konuları otomatik "Tekrar Gerekli" işaretlemek için yanıtın sonuna `mark_topics_review` aksiyon kartı ekle (`topicIds` alanına uygun konu adlarını/IDlerini yaz).',
  ].join('\n');
}

export function buildExamTacticsPrompt(userName = '') {
  return [
    `${userName ? `${userName} için ` : ''}kişiselleştirilmiş "YKS 2027 Sınav Anı Taktik & Turlama Kartı" oluştur.`,
    'Mevcut TYT/AYT net profilime, güçlü/zayıf derslerime ve AI hafızamdaki notlarıma göre:',
    '1) TYT (165 dk) için gerçekçi ders sırası ve dakika kontrol noktaları (örn. 0-40 dk Türkçe, 40-55 dk Sosyal...)',
    '2) AYT (180 dk) için gerçekçi ders sırası ve süre dağılımı',
    '3) Sınav anı panik / zor soru kilitlenmesi için 4 altın turlama kuralı',
    '4) Mutlaka yanıtın EN SONUNA `save_exam_tactics` aksiyon kartı ekle ki tek tıkla Koç & Hafıza sekmesine kaydedebileyim:',
    '```tercihatlas-actions',
    '[',
    '  {',
    '    "type": "save_exam_tactics",',
    '    "title": "YKS 2027 Sınav Anı Taktik Kartım",',
    '    "tytPlan": ["0–40 dk: Türkçe (40. dk bitmediyse turla)", "40–55 dk: Sosyal", "55–120 dk: Matematik", "120–145 dk: Fen", "145–165 dk: Boşlar & Kontrol"],',
    '    "aytPlan": ["0–95 dk: AYT Matematik", "95–155 dk: AYT Fen / Alan", "155–180 dk: Boşlar & Kontrol"],',
    '    "panicTips": ["Üst üste 2 soruda takılırsan 15 sn kalemi bırak, nefes al ve işaretle geç.", "Zor test herkes için zordur; standart sapma lehindedir."],',
    '    "label": "Sınav Anı Taktik Kartımı Kaydet"',
    '  }',
    ']',
    '```',
  ].join('\n');
}

export function buildAbroadWriterPrompt(abroadTarget, docType = 'motivation', userName = '') {
  const targetLabel = abroadTarget
    ? `${abroadTarget.university} — ${abroadTarget.program} (${abroadTarget.country})`
    : 'Almanya / İtalya İngilizce Mühendislik Lisans Başvurusu';
  if (docType === 'email') {
    return `${targetLabel} kabul ofisine (Admissions Office) ${userName || 'bir Türk YKS 2027 adayı'} olarak gönderilebilecek profesyonel, kısa ve net bir İngilizce bilgi talep e-postası taslağı yaz (YKS yerleştirme şartı, dil belgesi son tarihi ve burs/VPD soruları dahil). Altına kısa Türkçe özet ekle.`;
  }
  if (docType === 'checklist') {
    return `${targetLabel} başvurusu için adım adım, eksiksiz Evrak Kontrol Listesi ve tarih/sıra rehberi çıkar (YKS yerleştirme belgesi, transkript, dil belgesi, Uni-Assist / TOLC / CIMEA / DSU / Bloke Hesap detaylarıyla).`;
  }
  return `${targetLabel} için ${userName || 'YKS 2027 adayı'} adına güçlü, samimi ve abartısız bir İngilizce Motivation Letter (Statement of Purpose) taslağı yaz (giriş, akademik ilgi, neden bu üniversite/ülke, gelecek hedefi). Boş bırakılan kişisel kısımları [köşeli parantez] ile işaretle.`;
}

// ============================================================================
// UI Renderers for AI Studio Tabs:
//  - Tab A: "Mini Test & Hata" (#2 Interactive Quiz + #3 Smart Mistake Book)
//  - Tab B: "Koç & Hafıza" (#1 AI Memory + #7 Weekly Report + #9 Root Cause + #11 Exam Tactics)
//  - Sub-bar: "Yurt Dışı" AI Writer (#12)
// ============================================================================
export function renderPracticeAndMistakesTabHtml({
  topicProgress = {},
  mistakeBook = [],
  quizState = {},
  subView = 'quiz', // 'quiz' | 'mistakes'
}) {
  const stats = computeTopicStats(topicProgress);
  const reviewTopics = stats.reviewList;
  const allTopicsFlat = YKS_TOPICS_CATALOG.flatMap((s) =>
    s.topics.map((t) => ({ ...t, subject: s.subject, exam: s.exam })),
  );
  const selectedTopicId = quizState.topicId || reviewTopics[0]?.id || 'am-turev';

  const renderQuizBody = () => {
    if (quizState.loading) {
      return `
        <div class="coach-card" style="text-align:center;padding:30px 18px;">
          <div class="ai-typing-dots" style="justify-content:center;"><span></span><span></span><span></span></div>
          <p style="margin:10px 0 0;font-size:13px;color:var(--text-secondary);">Gemini 5 adet YKS tarzı mini test sorusu hazırlıyor...</p>
        </div>`;
    }

    if (quizState.quiz?.questions?.length) {
      const qs = quizState.quiz.questions;
      const answers = quizState.answers || {};
      const answeredCount = Object.keys(answers).length;
      const correctCount = qs.reduce(
        (sum, q, idx) => sum + (answers[idx] === q.answerIndex ? 1 : 0),
        0,
      );
      const finished = answeredCount === qs.length;
      const topicMeta = findTopicMetaById(quizState.quiz.topicId || selectedTopicId);
      const alreadyDone = topicMeta && Number(topicProgress?.[topicMeta.id]) === 2;

      return `
        <div class="quiz-session-head">
          <div>
            <strong>${escapeHtml(quizState.quiz.title)}</strong>
            <span class="tabular">${answeredCount}/${qs.length} cevaplandı · ${correctCount} doğru</span>
          </div>
          <button type="button" class="btn btn-sm" id="aiQuizResetBtn">Yeni Konu Seç</button>
        </div>

        <div class="quiz-questions-stack">
          ${qs
            .map((q, qIdx) => {
              const picked = answers[qIdx];
              const isAnswered = picked !== undefined;
              return `
                <div class="quiz-q-card">
                  <div class="quiz-q-text"><strong>Soru ${qIdx + 1}.</strong> ${escapeHtml(q.q)}</div>
                  <div class="quiz-opts-list">
                    ${q.options
                      .map((opt, oIdx) => {
                        let cls = '';
                        if (isAnswered) {
                          if (oIdx === q.answerIndex) cls = 'is-correct';
                          else if (oIdx === picked) cls = 'is-wrong';
                        }
                        return `
                          <button type="button" class="quiz-opt-btn ${cls}" data-quiz-q="${qIdx}" data-quiz-opt="${oIdx}" ${isAnswered ? 'disabled' : ''}>
                            ${escapeHtml(opt)}
                          </button>`;
                      })
                      .join('')}
                  </div>
                  ${isAnswered && q.explanation
                    ? `<div class="quiz-explanation"><strong>Çözüm:</strong> ${escapeHtml(q.explanation)}</div>`
                    : ''}
                </div>`;
            })
            .join('')}
        </div>

        ${finished
          ? `<div class="quiz-finish-banner">
              <div>
                <strong>Test Tamamlandı: ${correctCount} / ${qs.length} Doğru (%${Math.round((correctCount / qs.length) * 100)})</strong>
                <span>${correctCount >= 3 ? 'Harika performans! Bu konuyu Konu Haritasında Tamam olarak işaretleyebilirsin.' : 'Bu konuda kısa bir tekrar daha yapmak netini hızla yükseltir.'}</span>
              </div>
              <div style="display:flex;gap:7px;flex-wrap:wrap;">
                ${topicMeta && !alreadyDone && correctCount >= 3
                  ? `<button type="button" class="ai-ink-btn" id="aiQuizMarkDoneBtn" data-topic-id="${escapeHtml(topicMeta.id)}">✓ Konu Haritasında Tamam İşaretle</button>`
                  : ''}
                ${topicMeta && correctCount < 3
                  ? `<button type="button" class="btn btn-sm" id="aiQuizMarkReviewBtn" data-topic-id="${escapeHtml(topicMeta.id)}">Tekrar Gerekli İşaretle</button>`
                  : ''}
                <button type="button" class="btn btn-sm" id="aiQuizStartBtn">Yeni 5 Soru Üret</button>
              </div>
            </div>`
          : ''}`;
    }

    return `
      <div class="coach-card">
        <div class="coach-card-head">
          <div>
            <h4>Eksik Konudan 5 Soruluk Mini Test</h4>
            <p>Konu Haritandaki <strong>Tekrar Gerekli</strong> veya seçtiğin herhangi bir YKS konusundan anında 5 soruluk etkileşimli test çöz.</p>
          </div>
        </div>

        ${reviewTopics.length
          ? `<div class="coach-quick-chips">
              ${reviewTopics
                .slice(0, 6)
                .map(
                  (t) =>
                    `<button type="button" class="coach-chip ${selectedTopicId === t.id ? 'active' : ''}" data-quiz-pick-topic="${escapeHtml(t.id)}">${escapeHtml(t.subject)}: ${escapeHtml(t.name)}</button>`,
                )
                .join('')}
            </div>`
          : ''}

        <div class="quiz-picker-row">
          <select class="select" id="aiQuizTopicSelect" aria-label="Quiz konusu seç">
            ${allTopicsFlat
              .map(
                (t) =>
                  `<option value="${escapeHtml(t.id)}" ${selectedTopicId === t.id ? 'selected' : ''}>[${t.exam}] ${escapeHtml(t.subject)} — ${escapeHtml(t.name)}</option>`,
              )
              .join('')}
          </select>
          <button type="button" class="ai-ink-btn" id="aiQuizStartBtn">5 Soruluk Mini Test Başlat</button>
        </div>
      </div>`;
  };

  const renderMistakesBody = () => {
    const cards = Array.isArray(mistakeBook) ? mistakeBook : [];
    return `
      <div class="coach-card">
        <div class="coach-card-head">
          <div>
            <h4>Akıllı Hata Defteri (${cards.length} kart)</h4>
            <p><strong>Soru &amp; Karne</strong> kanalında çözdürdüğün yanlışları tek tıkla buraya kaydedip tekrar edebilir veya benzer yeni soru ürettirebilirsin.</p>
          </div>
        </div>

        <form class="mistake-add-form" id="aiMistakeAddForm">
          <input class="input" id="mistakeSubjInput" type="text" placeholder="Ders (örn: AYT Mat)" required />
          <input class="input" id="mistakeTopicInput" type="text" placeholder="Konu (örn: Türev Ekstremum)" required />
          <input class="input mistake-tip-inp" id="mistakeTipInput" type="text" placeholder="Altın kural / Neden yanlış yaptım?" required />
          <button class="ai-ink-btn" type="submit">+ Ekle</button>
        </form>

        ${cards.length
          ? `<div class="mistake-cards-grid">
              ${cards
                .map(
                  (m) => `
                  <article class="mistake-card">
                    <div class="mistake-card-top">
                      <span class="topic-exam-tag">${escapeHtml(m.subject || 'YKS')}</span>
                      <strong>${escapeHtml(m.topic || 'Soru Notu')}</strong>
                      <button type="button" class="study-del-btn" data-mistake-del="${escapeHtml(m.id)}" title="Kartı sil">×</button>
                    </div>
                    ${m.summary ? `<p class="mistake-summary">${escapeHtml(m.summary)}</p>` : ''}
                    <div class="mistake-tip-box"><strong>Püf Noktası:</strong> ${escapeHtml(m.tip || '')}</div>
                    <div class="mistake-card-foot">
                      <button type="button" class="study-standby-btn" data-mistake-twin="${escapeHtml(m.id)}">Benzer 1 Soru Üret</button>
                    </div>
                  </article>`,
                )
                .join('')}
            </div>`
          : `<div class="study-empty-state"><p>Hata Defterin henüz boş. <strong>Soru &amp; Karne</strong> kanalında bir soru çözdürdükten sonra altındaki <strong>Hata Defterine Kaydet</strong> butonuna bas veya yukarıdan manuel ekle.</p></div>`}
      </div>`;
  };

  return `
    <div class="study-plan-shell">
      <div class="coach-sub-tabs">
        <button type="button" class="coach-sub-btn ${subView === 'quiz' ? 'active' : ''}" data-practice-sub="quiz">Mini Konu Testi (AI Quiz)</button>
        <button type="button" class="coach-sub-btn ${subView === 'mistakes' ? 'active' : ''}" data-practice-sub="mistakes">Hata Defteri (${(mistakeBook || []).length})</button>
      </div>
      ${subView === 'mistakes' ? renderMistakesBody() : renderQuizBody()}
    </div>`;
}

export function renderCoachAndMemoryTabHtml({
  aiMemories = [],
  examTactics = null,
  examHistory = [],
  userName = '',
}) {
  const mems = Array.isArray(aiMemories) ? aiMemories : [];
  const lastExamName = examHistory?.[0]?.examName || 'Son Denemem';

  return `
    <div class="study-plan-shell">
      <!-- #7 Weekly Coach Report & #11 Exam Tactics Shortcuts -->
      <div class="coach-tools-row">
        <div class="coach-card">
          <h4>Haftalık AI Koç Karnesi</h4>
          <p>Deneme netlerin, Konu Haritan, Çalışma Planın ve StandBy odak dakikanla 1 sayfalık haftalık değerlendirme çıkar.</p>
          <button type="button" class="ai-ink-btn" id="aiWeeklyCoachReportBtn">Haftalık Karnemi Çıkar</button>
        </div>

        <div class="coach-card">
          <h4>Deneme Kök-Neden Teşhisi</h4>
          <p>Netlerin neden kaçtığını ayır; bilgi eksiği olan dersleri Konu Haritasında otomatik <strong>Tekrar Gerekli</strong> işaretle.</p>
          <form class="root-cause-form" id="aiRootCauseForm">
            <select class="select" id="rcCauseSelect" aria-label="Ana neden">
              <option value="Süre Yetmedi">Süre Yetmedi</option>
              <option value="Konu / Bilgi Eksiği">Konu / Bilgi Eksiği</option>
              <option value="Dikkat & İşlem Hatası">Dikkat &amp; İşlem Hatası</option>
            </select>
            <input class="input" id="rcSubjectsInput" type="text" placeholder="Zorlandığın dersler (örn: AYT Mat, Fizik)" />
            <button type="submit" class="ai-ink-btn">Teşhis Et (${escapeHtml(lastExamName.slice(0, 18))})</button>
          </form>
        </div>
      </div>

      <!-- #11 Saved Exam Day Tactics Card -->
      <div class="coach-card">
        <div class="coach-card-head">
          <div>
            <h4>${escapeHtml(examTactics?.title || 'YKS 2027 Sınav Anı Taktik & Turlama Kartı')}</h4>
            <p>TYT 165 dk / AYT 180 dk dakika kontrol noktaların ve sınav anı kriz B planın.</p>
          </div>
          <button type="button" class="ai-ink-btn" id="aiBuildTacticsBtn">${examTactics ? 'Taktik Kartını Yenile' : 'AI ile Taktik Kartı Oluştur'}</button>
        </div>

        ${examTactics
          ? `<div class="tactics-grid">
              <div class="tactics-col">
                <strong>TYT (165 dk) Akışı</strong>
                <ul>${(examTactics.tytPlan || []).map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
              </div>
              <div class="tactics-col">
                <strong>AYT (180 dk) Akışı</strong>
                <ul>${(examTactics.aytPlan || []).map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
              </div>
              ${(examTactics.panicTips || []).length
                ? `<div class="tactics-col tactics-col-full">
                    <strong>Panik &amp; Turlama Kuralları</strong>
                    <ul>${examTactics.panicTips.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
                  </div>`
                : ''}
            </div>`
          : `<div class="study-empty-state"><p>Henüz kayıtlı bir sınav anı taktik kartın yok. Yukarıdan oluşturduğunda Gemini net profiline göre kişiselleştirilmiş dakika kontrol noktaları hazırlar.</p></div>`}
      </div>

      <!-- #1 Long-Term AI Memory -->
      <div class="coach-card">
        <div class="coach-card-head">
          <div>
            <h4>${escapeHtml(userName || 'Öğrenci')} · Kalıcı AI Hafızası (${mems.length})</h4>
            <p>Buraya eklediğin notlar sohbeti temizlesen bile kalır ve Gemini her yanıtta bu tercihlerini hatırlar (cihazların arasında bulutta eşitlenir).</p>
          </div>
        </div>

        <form class="memory-add-form" id="aiMemoryAddForm">
          <input class="input" id="aiMemoryInput" type="text" maxlength="160" placeholder="Örn: İstanbul dışı istemiyorum, TYT Matta hız sorunum var, İngilizce bölüm şart..." required />
          <button class="ai-ink-btn" type="submit">Hafızaya Ekle</button>
        </form>

        ${mems.length
          ? `<div class="memory-chips-list">
              ${mems
                .map(
                  (m) => `
                  <div class="memory-pill">
                    <span>${escapeHtml(m.text)}</span>
                    <button type="button" data-ai-mem-del="${escapeHtml(m.id)}" aria-label="Hafızadan sil">×</button>
                  </div>`,
                )
                .join('')}
            </div>`
          : `<div class="study-empty-state"><p>Örnek hafıza notları: <em>"Burslu veya devlet dışı düşünmüyorum"</em>, <em>"Yurt dışı yüksek lisans planlıyorum"</em>, <em>"Sabahları verimim daha yüksek"</em>.</p></div>`}
      </div>
    </div>`;
}

export function renderAbroadWriterBarHtml(abroadPrograms = []) {
  const list = Array.isArray(abroadPrograms) ? abroadPrograms : [];
  return `
    <div class="abroad-writer-bar">
      <div class="abroad-writer-row">
        <select class="select abroad-writer-select" id="aiAbroadTargetSelect" aria-label="Yurt dışı hedef seç">
          ${list.length
            ? list
                .map(
                  (a) =>
                    `<option value="${escapeHtml(a.id)}">${escapeHtml(a.university)} — ${escapeHtml(a.program)} (${escapeHtml(a.country)})</option>`,
                )
                .join('')
            : `<option value="">Genel Almanya / İtalya Başvurusu</option>`}
        </select>
        <div class="abroad-writer-btns">
          <button type="button" class="study-standby-btn" data-abroad-write="motivation">Motivation Letter</button>
          <button type="button" class="study-standby-btn" data-abroad-write="email">Kabul Ofisi Maili</button>
          <button type="button" class="study-standby-btn" data-abroad-write="checklist">Evrak Listesi</button>
        </div>
      </div>
    </div>`;
}
