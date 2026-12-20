/**
 * TercihAtlas — Apple Fitness-Style Weekly YKS Activity Rings (v181)
 * 3 concentric SVG rings tracking:
 *  1) Outer (Move / Pink-Red): Weekly TYT Mock Exams (last 7 days vs customizable goal)
 *  2) Middle (Exercise / Green): Weekly AYT Mock Exams (last 7 days vs customizable goal)
 *  3) Inner (Stand / Blue): YKS Curriculum Topic Completion % (from state.topicProgress)
 */

import { SF_SYM } from './sf-symbols.js?v=181';

const WEEKLY_GOALS_KEY_BASE = 'tercihatlas_weekly_goals_v1';
let activeGoalsScopeUid = null;

export function setWeeklyGoalsUserScope(uid) {
  activeGoalsScopeUid = uid ? String(uid) : null;
}

function getWeeklyGoalsKey() {
  return activeGoalsScopeUid ? `${WEEKLY_GOALS_KEY_BASE}_${activeGoalsScopeUid}` : WEEKLY_GOALS_KEY_BASE;
}

export function loadWeeklyYksGoals() {
  try {
    const raw = localStorage.getItem(getWeeklyGoalsKey());
    const parsed = raw ? JSON.parse(raw) : null;
    const tyt = Math.max(1, Math.min(7, Number(parsed?.tyt) || 2));
    const ayt = Math.max(1, Math.min(7, Number(parsed?.ayt) || 2));
    return { tyt, ayt };
  } catch {
    return { tyt: 2, ayt: 2 };
  }
}

export function saveWeeklyYksGoals(next = {}) {
  const cur = loadWeeklyYksGoals();
  const merged = {
    tyt: Math.max(1, Math.min(7, Number(next.tyt ?? cur.tyt) || 2)),
    ayt: Math.max(1, Math.min(7, Number(next.ayt ?? cur.ayt) || 2)),
  };
  try {
    localStorage.setItem(getWeeklyGoalsKey(), JSON.stringify(merged));
  } catch {
    /* ignore */
  }
  return merged;
}

/**
 * Parses common Turkish & ISO date formats into a local timestamp (ms).
 */
export function parseExamTimestamp(ex) {
  const rawDate = String(ex?.examDate || '').trim();
  if (rawDate) {
    // ISO YYYY-MM-DD
    const iso = rawDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (iso) {
      const d = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]), 12, 0, 0);
      if (!Number.isNaN(d.getTime())) return d.getTime();
    }
    // Turkish DD.MM.YYYY or DD/MM/YYYY
    const tr = rawDate.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
    if (tr) {
      const d = new Date(Number(tr[3]), Number(tr[2]) - 1, Number(tr[1]), 12, 0, 0);
      if (!Number.isNaN(d.getTime())) return d.getTime();
    }
  }
  if (ex?.importedAt) {
    const t = Date.parse(ex.importedAt);
    if (!Number.isNaN(t)) return t;
  }
  return null;
}

export function computeWeeklyYksActivity(examHistory = [], topicStats = null, goals = null) {
  const g = goals || loadWeeklyYksGoals();
  const now = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const minTs = now - sevenDaysMs;
  const maxTs = now + 24 * 60 * 60 * 1000;

  let weeklyTyt = 0;
  let weeklyAyt = 0;
  let totalTytAllTime = 0;
  let totalAytAllTime = 0;

  for (const ex of examHistory || []) {
    if (!ex || (ex.examType !== 'TYT' && ex.examType !== 'AYT')) continue;
    if (ex.examType === 'TYT') totalTytAllTime += 1;
    else totalAytAllTime += 1;

    const ts = parseExamTimestamp(ex);
    if (ts !== null && ts >= minTs && ts <= maxTs) {
      if (ex.examType === 'TYT') weeklyTyt += 1;
      else weeklyAyt += 1;
    }
  }

  const tytRatio = Math.min(1, weeklyTyt / Math.max(1, g.tyt));
  const aytRatio = Math.min(1, weeklyAyt / Math.max(1, g.ayt));
  const topicPct = Math.max(0, Math.min(100, Number(topicStats?.pct) || 0));
  const topicDone = Number(topicStats?.done) || 0;
  const topicTotal = Number(topicStats?.total) || 0;
  const topicRatio = topicPct / 100;

  const closedCount =
    (weeklyTyt >= g.tyt ? 1 : 0) +
    (weeklyAyt >= g.ayt ? 1 : 0) +
    (topicPct >= 100 ? 1 : 0);

  return {
    goals: g,
    weeklyTyt,
    weeklyAyt,
    weeklyTotal: weeklyTyt + weeklyAyt,
    totalTytAllTime,
    totalAytAllTime,
    tytRatio,
    aytRatio,
    topicRatio,
    topicPct,
    topicDone,
    topicTotal,
    closedCount,
  };
}

function ringArcAttrs(radius, ratio) {
  const circ = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, ratio));
  // Show a crisp minimal dot-cap if ratio > 0, completely hidden if 0
  const effective = clamped > 0 ? Math.max(0.035, clamped) : 0;
  const offset = circ * (1 - effective);
  return {
    circ: circ.toFixed(2),
    offset: offset.toFixed(2),
    visible: clamped > 0,
  };
}

export function renderWeeklyFitnessRingsCardHtml(
  examHistory = [],
  topicStats = null,
  { editGoalsOpen = false, proLocked = false } = {},
) {
  const act = computeWeeklyYksActivity(examHistory, topicStats);
  const outer = ringArcAttrs(58, act.tytRatio);
  const mid = ringArcAttrs(43.5, act.aytRatio);
  const inner = ringArcAttrs(29, act.topicRatio);

  const badgeTone =
    act.closedCount >= 2 ? 'is-strong' : act.weeklyTotal > 0 || act.topicDone > 0 ? 'is-active' : 'is-idle';
  const badgeText =
    act.closedCount === 3
      ? '3/3 Halka Tamam'
      : act.weeklyTotal > 0
        ? `Bu hafta ${act.weeklyTotal} deneme`
        : act.topicDone > 0
          ? `%${act.topicPct} konu tamam`
          : 'Bu haftaya başla';

  return `
    <div class="panel panel-full fitness-rings-panel" aria-label="Haftalık YKS Çalışma Halkaları">
      <div class="fitness-rings-head">
        <div>
          <div class="fitness-eyebrow">HAFTALIK YKS AKTİVİTESİ · SON 7 GÜN</div>
          <div class="fitness-title-row">
            <h3 class="fitness-title">Çalışma Halkaları</h3>
            <span class="fitness-status-pill ${badgeTone} tabular">${SF_SYM.flame} ${badgeText}</span>
          </div>
        </div>
        <div class="fitness-head-actions">
          <button type="button" class="btn btn-sm btn-soft" id="fitnessStoryCardBtn" title="9:16 Hedefim 2027 Hikaye / WhatsApp kartı oluştur">
            ${SF_SYM.sparkles} Story${proLocked ? ' <span class="ta-pro-pill is-compact">PRO</span>' : ''}
          </button>
          <button type="button" class="btn btn-sm ${editGoalsOpen ? 'btn-primary' : 'btn-soft'}" id="fitnessToggleGoalsBtn" aria-expanded="${editGoalsOpen ? 'true' : 'false'}">
            ${SF_SYM.sliders} Hedefler
          </button>
          <button type="button" class="btn btn-sm btn-soft" id="fitnessQuickAddExamBtn">+ Deneme</button>
        </div>
      </div>

      <div class="fitness-rings-body">
        <div class="fitness-svg-wrap" aria-hidden="true">
          <svg class="fitness-svg" viewBox="0 0 144 144" width="136" height="136">
            <g transform="rotate(-90 72 72)">
              <!-- Outer Track & Arc: Haftalık TYT -->
              <circle class="fr-track fr-track-tyt" cx="72" cy="72" r="58" fill="none" stroke-width="11.5" />
              ${outer.visible ? `<circle class="fr-arc fr-arc-tyt ${act.tytRatio >= 1 ? 'is-closed' : ''}" cx="72" cy="72" r="58" fill="none" stroke-width="11.5" stroke-linecap="round" stroke-dasharray="${outer.circ}" stroke-dashoffset="${outer.offset}" />` : ''}

              <!-- Middle Track & Arc: Haftalık AYT -->
              <circle class="fr-track fr-track-ayt" cx="72" cy="72" r="43.5" fill="none" stroke-width="11.5" />
              ${mid.visible ? `<circle class="fr-arc fr-arc-ayt ${act.aytRatio >= 1 ? 'is-closed' : ''}" cx="72" cy="72" r="43.5" fill="none" stroke-width="11.5" stroke-linecap="round" stroke-dasharray="${mid.circ}" stroke-dashoffset="${mid.offset}" />` : ''}

              <!-- Inner Track & Arc: Konu İlerlemesi -->
              <circle class="fr-track fr-track-topic" cx="72" cy="72" r="29" fill="none" stroke-width="11.5" />
              ${inner.visible ? `<circle class="fr-arc fr-arc-topic ${act.topicRatio >= 1 ? 'is-closed' : ''}" cx="72" cy="72" r="29" fill="none" stroke-width="11.5" stroke-linecap="round" stroke-dasharray="${inner.circ}" stroke-dashoffset="${inner.offset}" />` : ''}
            </g>
          </svg>
          <div class="fitness-svg-center tabular">
            <strong>${act.weeklyTotal}</strong>
            <span>deneme</span>
          </div>
        </div>

        <div class="fitness-metrics-col">
          <div class="fitness-metric-row is-tyt">
            <span class="fitness-metric-bar" aria-hidden="true"></span>
            <div class="fitness-metric-copy">
              <span class="fitness-metric-label">TYT Denemesi</span>
              <span class="fitness-metric-sub">${act.totalTytAllTime > 0 ? `Toplam ${act.totalTytAllTime} TYT kayıtlı` : 'Son 7 günde TYT hedefi'}</span>
            </div>
            <div class="fitness-metric-val tabular">
              <strong>${act.weeklyTyt}</strong><span>/${act.goals.tyt}</span>
            </div>
          </div>

          <div class="fitness-metric-row is-ayt">
            <span class="fitness-metric-bar" aria-hidden="true"></span>
            <div class="fitness-metric-copy">
              <span class="fitness-metric-label">AYT Denemesi</span>
              <span class="fitness-metric-sub">${act.totalAytAllTime > 0 ? `Toplam ${act.totalAytAllTime} AYT kayıtlı` : 'Son 7 günde AYT hedefi'}</span>
            </div>
            <div class="fitness-metric-val tabular">
              <strong>${act.weeklyAyt}</strong><span>/${act.goals.ayt}</span>
            </div>
          </div>

          <button type="button" class="fitness-metric-row is-topic is-clickable" id="fitnessOpenTopicsBtn" title="Konu Takip Haritasını aç">
            <span class="fitness-metric-bar" aria-hidden="true"></span>
            <div class="fitness-metric-copy">
              <span class="fitness-metric-label">Konu İlerlemesi</span>
              <span class="fitness-metric-sub tabular">${act.topicDone}/${act.topicTotal} YKS konusu tamamlandı</span>
            </div>
            <div class="fitness-metric-val tabular">
              <strong>%${act.topicPct}</strong>
              ${SF_SYM.chevronRight}
            </div>
          </button>
        </div>
      </div>

      ${editGoalsOpen
        ? `<div class="fitness-goals-editor" role="group" aria-label="Haftalık deneme hedefleri">
            <div class="fitness-goal-item">
              <div class="fitness-goal-label">
                <i class="fr-dot-tyt"></i>
                <span>Haftalık TYT Hedefi</span>
              </div>
              <div class="fitness-stepper tabular">
                <button type="button" class="fitness-step-btn" data-fitness-goal="tyt" data-fitness-delta="-1" ${act.goals.tyt <= 1 ? 'disabled' : ''} aria-label="TYT hedefini azalt">−</button>
                <strong>${act.goals.tyt}</strong>
                <button type="button" class="fitness-step-btn" data-fitness-goal="tyt" data-fitness-delta="1" ${act.goals.tyt >= 7 ? 'disabled' : ''} aria-label="TYT hedefini artır">+</button>
              </div>
            </div>
            <div class="fitness-goal-item">
              <div class="fitness-goal-label">
                <i class="fr-dot-ayt"></i>
                <span>Haftalık AYT Hedefi</span>
              </div>
              <div class="fitness-stepper tabular">
                <button type="button" class="fitness-step-btn" data-fitness-goal="ayt" data-fitness-delta="-1" ${act.goals.ayt <= 1 ? 'disabled' : ''} aria-label="AYT hedefini azalt">−</button>
                <strong>${act.goals.ayt}</strong>
                <button type="button" class="fitness-step-btn" data-fitness-goal="ayt" data-fitness-delta="1" ${act.goals.ayt >= 7 ? 'disabled' : ''} aria-label="AYT hedefini artır">+</button>
              </div>
            </div>
          </div>`
        : ''}
    </div>
  `;
}
