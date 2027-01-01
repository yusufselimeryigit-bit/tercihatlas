/** Native ActivityKit bridge. Timer clocks run on iOS even while WKWebView is suspended. */
const hour8 = 8 * 3600 * 1000;
let queue = Promise.resolve();
function bridge() {
  if (typeof window === 'undefined' || window.Capacitor?.getPlatform?.() !== 'ios') return null;
  return window.Capacitor?.Plugins?.StudyTimerActivity || null;
}
function enqueue(method, data) {
  const plugin = bridge();
  if (!plugin || typeof plugin[method] !== 'function') return Promise.resolve();
  queue = queue.catch(() => {}).then(() => plugin[method](data)).catch(() => {});
  return queue;
}

export function ensureStudySessionID(state) {
  if(!state.liveSessionID)state.liveSessionID=globalThis.crypto?.randomUUID?.()||('timer-'+Date.now()+'-'+Math.random().toString(36).slice(2));
  return state.liveSessionID;
}
export async function readStudyLiveControls() {
  const result=await enqueue('getControls',{});
  return Array.isArray(result?.events)?result.events:[];
}
export function syncNativeStudyDailyProgress(daily) { return enqueue('setDailyProgress',daily); }
export function acknowledgeStudyLiveControls(ids) {return enqueue('ackControls',{ids})}
export function endStudyLiveActivity(kind, {preservePending=false}={}) {
  return enqueue('end', kind ? {kind,preservePending} : {preservePending});
}
export function makeExamLivePayload(state, presets, now = Date.now()) {
  const preset = presets.find(x => x.id === state.presetId) || presets[0];
  if (!preset || state.completed) return null;
  const rem = state.running ? Math.max(0, Math.ceil((state.endsAt - now) / 1000))
    : Math.max(0, Number(state.remainingSec) || 0);
  if (!rem) return null;
  const endMs = state.running ? Number(state.endsAt) : now + rem * 1000;
  if (!Number.isFinite(endMs) || endMs <= now) return null;
  return {
    kind:'exam', sessionID:state.liveSessionID||null, title: preset.label + ' · Sınav', phase:'Sınav süresi',
    durationMinutes: Math.round((state.liveDurationSec||preset.durationSec)/60),
    running: !!state.running, countsDown:true, frozenSeconds:Math.round(rem),
    startMs: endMs - Math.max(rem, Number(state.liveDurationSec||preset.durationSec) || rem) * 1000, endMs
  };
}
export function makeFocusLivePayload(state, modes, now = Date.now(), daily={}) {
  const mode = modes.find(x => x.id === state.modeId) || modes[0];
  if (!mode) return null;
  const elapsedMs = Math.max(0, Number(state.elapsedBeforeMs) || 0) +
    (state.running && state.startedAt ? Math.max(0, now - Number(state.startedAt)) : 0);
  const countsDown = !mode.stopwatch;
  const custom=Number(state.customDurationMin);
  const workMin=Number.isInteger(state.liveWorkMinutes)&&state.liveWorkMinutes>=1&&state.liveWorkMinutes<=480?state.liveWorkMinutes:mode.id==='custom'&&Number.isInteger(custom)&&custom>=1&&custom<=480?custom:mode.workMin;
  const breakMin=Number.isInteger(state.liveBreakMinutes)&&state.liveBreakMinutes>=1&&state.liveBreakMinutes<=480?state.liveBreakMinutes:mode.breakMin;
  const totalMs = (state.phase === 'break' ? breakMin : workMin) * 60_000;
  const startMs = now - Math.min(elapsedMs, hour8 - 1000);
  const endMs = startMs + (countsDown ? totalMs : hour8);
  const remaining = countsDown ? Math.max(0, totalMs - elapsedMs) : elapsedMs;
  if (countsDown && !remaining) return null;
  return {
    kind:'focus', sessionID:state.liveSessionID||null, title: state.phase === 'break' ? 'Mola' : (state.subject || 'Ders') + ' · ' + (mode.stopwatch ? 'Kronometre' : 'Odak'),
    phase: state.phase === 'break' ? 'Mola' : mode.stopwatch ? 'Kronometre' : 'Odaklanma',
    subject:state.subject||'Matematik', durationMinutes:workMin, breakMinutes:breakMin||5,
    dailyMinutes:Number.isFinite(daily.minutes)?daily.minutes:null,goalMinutes:Number.isFinite(daily.goal)?daily.goal:null,
    running: !!state.running, countsDown,
    frozenSeconds: countsDown ? Math.ceil(remaining / 1000) : Math.floor(remaining / 1000),
    startMs, endMs
  };
}
export function syncExamLiveActivity(state, presets) {
  if(state.running)ensureStudySessionID(state);
  const p = makeExamLivePayload(state, presets);
  return p ? enqueue('sync', p) : endStudyLiveActivity('exam',{preservePending:true});
}
export function syncFocusLiveActivity(state, modes, daily={}) {
  if(state.running)ensureStudySessionID(state);
  const p = makeFocusLivePayload(state, modes, Date.now(), daily);
  return p ? enqueue('sync', p) : endStudyLiveActivity('focus',{preservePending:true});
}
