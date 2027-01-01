/**
 * TercihAtlas — Odak & Pomodoro Çalışma Sayacı + Haftalık Ders Saati Grafiği (v195)
 * - Modes: 25+5 Pomodoro, 50+10 Derin Odak, 90+15 Maraton, Serbest Kronometre
 * - Logs completed sessions per user (uid-scoped localStorage)
 * - Displays crisp 7-day per-subject study hours bar chart + total weekly hours
 */

import { escapeHtml } from './utils.js?v=198';
import { SF_SYM } from './sf-symbols.js?v=186';

const FOCUS_LOG_KEY_BASE = 'tercihatlas_focus_log_v1';
const FOCUS_GOAL_KEY_BASE = 'tercihatlas_focus_goal_v1';
const DAILY_GOAL_CHOICES = [15, 30, 45, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300, 360, 420, 480];
let activeFocusScopeUid = null;

export function setFocusLogUserScope(uid) {
  activeFocusScopeUid = uid ? String(uid) : null;
}

function getFocusLogKey() {
  return activeFocusScopeUid ? `${FOCUS_LOG_KEY_BASE}_${activeFocusScopeUid}` : FOCUS_LOG_KEY_BASE;
}

function dailyFocusGoalKey() {
  return activeFocusScopeUid ? `${FOCUS_GOAL_KEY_BASE}_${activeFocusScopeUid}` : FOCUS_GOAL_KEY_BASE;
}

export function loadDailyFocusGoal() {
  try {
    const minutes=Number(localStorage.getItem(dailyFocusGoalKey()));
    return Number.isInteger(minutes)&&minutes>=15&&minutes<=480 ? minutes : 120;
  } catch { return 120; }
}

export function saveDailyFocusGoal(minutes) {
  const n=Number(minutes);
  if (!Number.isInteger(n)||n<15||n>480) return loadDailyFocusGoal();
  try { localStorage.setItem(dailyFocusGoalKey(),String(n)); } catch { return loadDailyFocusGoal(); }
  return n;
}

function sameLocalDay(a,b) {
  return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
}
export function computeTodayFocusMinutes(sessions=loadFocusSessions(), date=new Date()) {
  return (sessions||[]).reduce((sum,s)=>{
    const at=new Date(s?.at||'');
    const minutes=Number(s?.minutes);
    return Number.isFinite(at.getTime())&&at<=date&&sameLocalDay(at,date)&&Number.isFinite(minutes)&&minutes>0 ? sum+minutes : sum;
  },0);
}

export const FOCUS_MODES = [
  { id: 'pomo25', label: '25+5', workMin: 25, breakMin: 5, stopwatch: false },
  { id: 'deep50', label: '50+10', workMin: 50, breakMin: 10, stopwatch: false },
  { id: 'mara90', label: '90+15', workMin: 90, breakMin: 15, stopwatch: false },
  { id: 'free', label: 'Serbest', workMin: 0, breakMin: 0, stopwatch: true },
  { id: 'custom', label: 'Özel süre', workMin: 60, breakMin: 0, stopwatch: false },
];

export function getFocusMode(ft) {
  const mode=FOCUS_MODES.find(m=>m.id===ft.modeId)||FOCUS_MODES[0];
  const valid=v=>Number.isInteger(v)&&v>=1&&v<=480;
  if(mode.stopwatch)return mode;
  const minutes=Number(ft.customDurationMin);
  const workMin=valid(ft.liveWorkMinutes)?ft.liveWorkMinutes:mode.id==='custom'?(valid(minutes)?minutes:60):mode.workMin;
  return {...mode,workMin,breakMin:valid(ft.liveBreakMinutes)?ft.liveBreakMinutes:mode.breakMin};
}

export const FOCUS_SUBJECTS = [
  { key: 'Matematik', color: '#007AFF' },
  { key: 'Geometri', color: '#5856D6' },
  { key: 'Türkçe', color: '#FA114F' },
  { key: 'Fizik', color: '#FF9500' },
  { key: 'Kimya', color: '#34C759' },
  { key: 'Biyoloji', color: '#30B0C7' },
  { key: 'Edebiyat', color: '#AF52DE' },
  { key: 'Tarih', color: '#FF2D55' },
  { key: 'Coğrafya', color: '#0A84FF' },
  { key: 'Felsefe / Din', color: '#636366' },
  { key: 'YDT (Dil)', color: '#32ADE6' },
];

export function loadFocusSessions() {
  try {
    const raw = localStorage.getItem(getFocusLogKey());
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFocusSessions(list) {
  try {
    localStorage.setItem(getFocusLogKey(), JSON.stringify((Array.isArray(list) ? list : []).slice(0, 300)));
  } catch {
    /* ignore */
  }
}

export function recordFocusSession({ subject = 'Matematik', minutes = 25, mode = 'pomo25', eventID=null, at=null } = {}) {
  const mins = Math.max(1, Math.round(Number(minutes) || 0));
  const list = loadFocusSessions();
  if(eventID&&list.some(x=>x.id===eventID))return list.find(x=>x.id===eventID);
  const entry = {
    id: eventID || `fc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    subject,
    minutes: mins,
    mode,
    at: at || new Date().toISOString(),
  };
  list.unshift(entry);
  saveFocusSessions(list);
  return entry;
}

export function computeWeeklyFocusSummary(sessions = loadFocusSessions()) {
  const now = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

  let totalWeekMin = 0;
  const todayMin = computeTodayFocusMinutes(sessions,new Date(now));
  let sessionCount = 0;
  const bySubject = new Map();

  for (const s of sessions || []) {
    if (!s || !Number.isFinite(Number(s.minutes))) continue;
    const ts = Date.parse(s.at || '');
    if (!Number.isFinite(ts) || now - ts > sevenDaysMs) continue;
    const m = Math.max(0, Number(s.minutes));
    totalWeekMin += m;
    sessionCount += 1;
    const subj = s.subject || 'Matematik';
    bySubject.set(subj, (bySubject.get(subj) || 0) + m);
  }

  const colorFor = (subj) => FOCUS_SUBJECTS.find((x) => x.key === subj)?.color || '#007AFF';
  const rows = [...bySubject.entries()]
    .map(([subject, minutes]) => ({ subject, minutes, color: colorFor(subject) }))
    .sort((a, b) => b.minutes - a.minutes);

  const maxMin = rows.length ? Math.max(30, rows[0].minutes) : 60;
  return { totalWeekMin, todayMin, sessionCount, rows, maxMin };
}

export function formatDurationLabel(totalMin) {
  const m = Math.max(0, Math.round(Number(totalMin) || 0));
  if (m < 60) return `${m} dk`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem ? `${h} sa ${rem} dk` : `${h} sa`;
}

export function formatClockMmSs(totalSec) {
  const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (v) => String(v).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function updateFocusClockReadout(element, seconds) {
  if (!element) return;
  const text = formatClockMmSs(seconds);
  element.textContent = text;
  element.classList.toggle('is-hour-clock', text.length > 5);
  element.classList.toggle('is-extra-long', text.length > 8);
}

export function createInitialFocusTimerState() {
  return {
    modeId: 'pomo25',
    customDurationMin: 60,
    liveSessionID: null,
    liveWorkMinutes: null,
    liveBreakMinutes: null,
    phase: 'work', // 'work' | 'break'
    subject: 'Matematik',
    running: false,
    startedAt: null,
    elapsedBeforeMs: 0,
  };
}

const FOCUS_TIMER_STATE_KEY='tercihatlas_focus_timer_v1';
const focusTimerKey=uid=>uid?FOCUS_TIMER_STATE_KEY+'_'+uid:FOCUS_TIMER_STATE_KEY;
export function loadFocusTimerState(uid=null) {
  const base=createInitialFocusTimerState();
  try{
    const raw=JSON.parse(localStorage.getItem(focusTimerKey(uid))||'null');
    if(!raw||!FOCUS_MODES.some(m=>m.id===raw.modeId))return base;
    return {...base,modeId:raw.modeId,customDurationMin:raw.modeId==='custom'&&Number.isInteger(raw.customDurationMin)&&raw.customDurationMin>=1&&raw.customDurationMin<=480?raw.customDurationMin:base.customDurationMin,
      phase:raw.phase==='break'?'break':'work',subject:FOCUS_SUBJECTS.some(s=>s.key===raw.subject)?raw.subject:base.subject,
      running:!!raw.running&&Number.isFinite(raw.startedAt)&&raw.startedAt>0,startedAt:Number(raw.startedAt)||null,
      elapsedBeforeMs:Math.max(0,Number(raw.elapsedBeforeMs)||0),liveSessionID:typeof raw.liveSessionID==='string'?raw.liveSessionID:null,
      liveWorkMinutes:Number.isInteger(raw.liveWorkMinutes)&&raw.liveWorkMinutes>=1&&raw.liveWorkMinutes<=480?raw.liveWorkMinutes:null,
      liveBreakMinutes:Number.isInteger(raw.liveBreakMinutes)&&raw.liveBreakMinutes>=1&&raw.liveBreakMinutes<=480?raw.liveBreakMinutes:null};
  }catch{return base;}
}
export function saveFocusTimerState(ft,uid=null){try{localStorage.setItem(focusTimerKey(uid),JSON.stringify(ft))}catch{}}

export function getFocusElapsedSec(ft) {
  const liveMs = ft.running && ft.startedAt ? Math.max(0, Date.now() - ft.startedAt) : 0;
  return Math.floor((ft.elapsedBeforeMs + liveMs) / 1000);
}

export function renderFocusPomodoroPanelHtml(ft) {
  const mode = getFocusMode(ft);
  const elapsedSec = getFocusElapsedSec(ft);
  const targetMin = mode.stopwatch ? 0 : ft.phase === 'break' ? mode.breakMin : mode.workMin;
  const targetSec = targetMin * 60;
  const displaySec = mode.stopwatch ? elapsedSec : Math.max(0, targetSec - elapsedSec);
  const ratio = mode.stopwatch
    ? Math.min(1, (elapsedSec % 3600) / 3600)
    : targetSec > 0
      ? Math.min(1, elapsedSec / targetSec)
      : 0;

  const radius = 78;
  const circ = 2 * Math.PI * radius;
  const dashOffset = (circ * (1 - ratio)).toFixed(2);
  const ringColor = ft.phase === 'break' ? '#34C759' : FOCUS_SUBJECTS.find((s) => s.key === ft.subject)?.color || '#007AFF';

  const summary = computeWeeklyFocusSummary();
  const dailyGoal=loadDailyFocusGoal();
  const goalChoices=[...new Set([...DAILY_GOAL_CHOICES,dailyGoal])].sort((a,b)=>a-b);
  const canLogNow = !ft.phase || ft.phase === 'work' ? elapsedSec >= 60 : false;

  return `
    <div class="panel panel-full pf-shell" aria-label="Odak ve Pomodoro Çalışma Sayacı">
      <div class="pf-head">
        <div>
          <div class="fitness-eyebrow">GÜNLÜK ODAK &amp; POMODORO</div>
          <h3 class="pf-title">Çalışma Sayacı &amp; Ders Saatleri</h3>
          <div class="pf-sub tabular">Bugün <strong>${formatDurationLabel(summary.todayMin)}</strong> / ${formatDurationLabel(dailyGoal)} · Son 7 gün <strong>${formatDurationLabel(summary.totalWeekMin)}</strong> (${summary.sessionCount} oturum)</div>
        </div>
        <select class="select pf-subj-select" id="pfSubjectSelect" aria-label="Çalışılan ders" ${ft.running ? 'disabled' : ''}>
          ${FOCUS_SUBJECTS.map((s) => `<option value="${escapeHtml(s.key)}" ${ft.subject === s.key ? 'selected' : ''}>${escapeHtml(s.key)}</option>`).join('')}
        </select>
        <select class="select pf-subj-select" id="pfDailyGoalSelect" aria-label="Günlük çalışma hedefi">
          ${goalChoices.map(m=>`<option value="${m}" ${m===dailyGoal?'selected':''}>Hedef · ${formatDurationLabel(m)}</option>`).join('')}
        </select>
      </div>

      <div class="pf-mode-bar segmented" role="tablist" aria-label="Odak modu">
        ${FOCUS_MODES.map(
          (m) => `<button type="button" class="seg-btn seg-btn-sm ${ft.modeId === m.id ? 'active' : ''}" data-pf-mode="${m.id}">${escapeHtml(m.label)}</button>`,
        ).join('')}
      </div>

      ${mode.id==='custom' ? `<div class="pf-custom-duration" aria-label="Özel çalışma süresi">
        <label><span>Saat</span><input class="input tabular" type="number" min="0" max="8" step="1" inputmode="numeric" id="pfCustomHours" value="${Math.floor(mode.workMin/60)}" ${ft.running||ft.elapsedBeforeMs>0||ft.phase==='break'?'disabled':''} /></label>
        <label><span>Dakika</span><input class="input tabular" type="number" min="0" max="59" step="1" inputmode="numeric" id="pfCustomMinutes" value="${mode.workMin%60}" ${ft.running||ft.elapsedBeforeMs>0||ft.phase==='break'?'disabled':''} /></label>
        <div id="pfCustomDurationHint" role="status">${ft.running||ft.elapsedBeforeMs>0||ft.phase==='break'?'Süreyi değiştirmek için sıfırla.':'1 dakika – 8 saat arasında istediğin süreyi gir.'}</div>
      </div>` : ''}
      <div class="pf-stage">
        <div class="pf-clock-wrap">
          <svg class="pf-ring-svg" viewBox="0 0 184 184" width="176" height="176" aria-hidden="true">
            <circle class="pf-ring-track" cx="92" cy="92" r="${radius}" fill="none" stroke-width="10" />
            <circle
              id="pfRingArc"
              class="pf-ring-arc"
              cx="92"
              cy="92"
              r="${radius}"
              fill="none"
              stroke="${ringColor}"
              stroke-width="10"
              stroke-linecap="round"
              transform="rotate(-90 92 92)"
              stroke-dasharray="${circ.toFixed(2)}"
              stroke-dashoffset="${dashOffset}"
            />
          </svg>
          <div class="pf-clock-center">
            <span class="pf-phase-lbl" id="pfPhaseLabel">${mode.stopwatch ? escapeHtml(ft.subject) : ft.phase === 'break' ? 'MOLA ZAMANI' : escapeHtml(ft.subject)}</span>
            <strong class="pf-clock-digits tabular ${displaySec>=3600?'is-hour-clock':''} ${displaySec>=360000?'is-extra-long':''}" id="pfClockDigits">${formatClockMmSs(displaySec)}</strong>
            <span class="pf-clock-hint">${ft.running ? 'Odak devam ediyor' : ft.elapsedBeforeMs > 0 ? 'Duraklatıldı' : 'Hazır'}</span>
          </div>
        </div>

        <div class="pf-controls">
          <button type="button" class="btn btn-primary pf-main-btn" id="pfToggleRunBtn">
            ${ft.running ? 'Duraklat' : ft.elapsedBeforeMs > 0 ? 'Devam Et' : 'Odaklanmaya Başla'}
          </button>
          <div class="pf-sub-controls">
            <button type="button" class="btn btn-sm btn-soft" id="pfSaveSessionBtn" ${canLogNow ? '' : 'disabled'} title="Geçen süreyi haftalık ders grafiğine kaydet">
              ${SF_SYM.checkCircle} Kaydet (${Math.max(1, Math.round(elapsedSec / 60))} dk)
            </button>
            <button type="button" class="btn btn-sm btn-ghost" id="pfResetBtn" ${ft.elapsedBeforeMs === 0 && !ft.running ? 'disabled' : ''}>Sıfırla</button>
            <button type="button" class="btn btn-sm btn-soft" id="pfQuickAdd25Btn" title="Önceden bitirdiğin 25 dakikalık etüdü hızlı ekle">+25 dk Ekle</button>
          </div>
        </div>
      </div>

      <div class="pf-chart-box">
        <div class="pf-chart-head">
          <span>Son 7 Gün — Ders Bazlı Çalışma Süresi</span>
          <strong class="tabular">${formatDurationLabel(summary.totalWeekMin)}</strong>
        </div>
        ${summary.rows.length
          ? `<div class="pf-bars">
              ${summary.rows
                .slice(0, 6)
                .map((r) => {
                  const pct = Math.max(8, Math.round((r.minutes / summary.maxMin) * 100));
                  return `<div class="pf-bar-row">
                    <span class="pf-bar-subj">${escapeHtml(r.subject)}</span>
                    <div class="pf-bar-track"><i style="width:${pct}%;background:${r.color};"></i></div>
                    <strong class="pf-bar-val tabular">${formatDurationLabel(r.minutes)}</strong>
                  </div>`;
                })
                .join('')}
            </div>`
          : `<p class="pf-empty-note">Henüz kayıtlı odak oturumu yok. Bir Pomodoro bitirdiğinde veya <strong>+25 dk Ekle</strong> dediğinde ders bazlı çalışma grafiğin burada oluşur.</p>`}
      </div>
    </div>
  `;
}
