/**
 * TercihAtlas — Official ÖSYM Exam Timer & Study Focus Stopwatch (v163)
 * Wall-clock accurate (survives tab switches & iOS screen lock),
 * with TYT 165m / AYT 180m / YDT 120m / Pomodoro 50m presets,
 * live section tempo guide, subject split laps, and 1-tap score logging.
 */

const STORAGE_KEY = 'tercihatlas_exam_timer_v1';
let activeStorageUid = null;
export function setExamTimerUserScope(uid) { activeStorageUid = uid ? String(uid) : null; }
function scopedStorageKey() { return activeStorageUid ? `${STORAGE_KEY}_${activeStorageUid}` : STORAGE_KEY; }

export const EXAM_TIMER_PRESETS = [
  {
    id: 'TYT',
    label: 'TYT',
    subtitle: '165 dk · 120 Soru',
    durationSec: 165 * 60,
    examType: 'TYT',
    checkpoints: [
      { name: 'Türkçe (40)', mins: 45 },
      { name: 'Sosyal (20)', mins: 20 },
      { name: 'Matematik (40)', mins: 65 },
      { name: 'Fen (20)', mins: 35 },
    ],
  },
  {
    id: 'AYT',
    label: 'AYT',
    subtitle: '180 dk · 80 Soru',
    durationSec: 180 * 60,
    examType: 'AYT',
    checkpoints: [
      { name: '1. Oturum / Mat (40)', mins: 95 },
      { name: '2. Oturum / Alan (40)', mins: 70 },
      { name: 'Kontrol & Kodlama', mins: 15 },
    ],
  },
  {
    id: 'YDT',
    label: 'YDT',
    subtitle: '120 dk · 80 Soru',
    durationSec: 120 * 60,
    examType: 'YDT',
    checkpoints: [
      { name: 'Kelime & Dilbilgisi', mins: 25 },
      { name: 'Paragraf & Okuma', mins: 55 },
      { name: 'Çeviri & Kontrol', mins: 40 },
    ],
  },
  {
    id: 'POMO50',
    label: 'Odak 50',
    subtitle: '50 dk · Etüt',
    durationSec: 50 * 60,
    examType: null,
    checkpoints: [
      { name: 'Derin Odaklanma', mins: 45 },
      { name: 'Özet & Tekrar', mins: 5 },
    ],
  },
];

function getPreset(id) {
  return EXAM_TIMER_PRESETS.find((p) => p.id === id) || EXAM_TIMER_PRESETS[0];
}

export function loadExamTimerState() {
  try {
    const raw = JSON.parse(localStorage.getItem(scopedStorageKey()) || 'null');
    if (raw && raw.presetId) {
      return {
        presetId: raw.presetId,
        running: !!raw.running,
        endsAt: Number(raw.endsAt) || 0,
        remainingSec: Number.isFinite(Number(raw.remainingSec)) ? Number(raw.remainingSec) : getPreset(raw.presetId).durationSec,
        laps: Array.isArray(raw.laps) ? raw.laps : [],
        completed: !!raw.completed,
        liveSessionID: typeof raw.liveSessionID==='string'?raw.liveSessionID:null,
        liveDurationSec: Number.isInteger(raw.liveDurationSec)&&raw.liveDurationSec<=28800&&raw.liveDurationSec>0?raw.liveDurationSec:null,
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    presetId: 'TYT',
    running: false,
    endsAt: 0,
    remainingSec: 165 * 60,
    laps: [],
    completed: false,
    liveSessionID: null,
    liveDurationSec: null,
  };
}

export function saveExamTimerState(st) {
  try {
    localStorage.setItem(scopedStorageKey(), JSON.stringify(st));
  } catch {
    // ignore quota
  }
}

export function getEffectiveRemainingSec(st) {
  if (!st) return 0;
  if (st.running && st.endsAt > 0) {
    return Math.max(0, Math.ceil((st.endsAt - Date.now()) / 1000));
  }
  return Math.max(0, Math.round(st.remainingSec || 0));
}

export function formatTimerClock(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

function getCurrentCheckpoint(preset, elapsedSec) {
  let acc = 0;
  for (let i = 0; i < preset.checkpoints.length; i += 1) {
    acc += preset.checkpoints[i].mins * 60;
    if (elapsedSec < acc) {
      return {
        index: i,
        name: preset.checkpoints[i].name,
        targetLeftSec: acc - elapsedSec,
      };
    }
  }
  const last = preset.checkpoints[preset.checkpoints.length - 1];
  return { index: preset.checkpoints.length - 1, name: last?.name || 'Tamamlandı', targetLeftSec: 0 };
}

export function playTimerCompletionTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.16;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  } catch {
    // audio blocked
  }
}

export function renderExamTimerPanelHtml(st, escapeHtml) {
  const preset = getPreset(st.presetId);
  const rem = getEffectiveRemainingSec(st);
  const total = st.liveDurationSec || preset.durationSec;
  const elapsed = Math.max(0, total - rem);
  const pct = total > 0 ? Math.min(1, Math.max(0, elapsed / total)) : 0;
  const isDone = rem <= 0;
  const isWarn = !isDone && rem <= 15 * 60;
  const ringR = 104;
  const ringC = 2 * Math.PI * ringR;
  const dashOffset = (ringC * (1 - pct)).toFixed(2);
  const cp = getCurrentCheckpoint(preset, elapsed);

  const ringStroke = isDone ? '#34C759' : isWarn ? '#FF9500' : '#007AFF';
  const statusPill = isDone
    ? '<span class="pill pill-risk-guvenli">Süre Doldu · Deneme Tamamlandı</span>'
    : st.running
      ? `<span class="pill pill-accent">Sınav Devam Ediyor · ${escapeHtml(cp.name)}</span>`
      : elapsed > 0
        ? '<span class="pill pill-risk-hedef">Duraklatıldı</span>'
        : `<span class="pill">${escapeHtml(preset.subtitle)} · Hazır</span>`;

  const lapsHtml = st.laps.length
    ? `<div class="et-laps-card">
        <div class="et-laps-head">
          <strong>Ders Geçiş Süreleri (${st.laps.length})</strong>
          <span class="tabular" style="font-size:12px;color:var(--text-tertiary);">Geçen Süre</span>
        </div>
        <div class="et-laps-list">
          ${st.laps
            .map(
              (lap, i) => `<div class="et-lap-row">
                <span class="et-lap-name">${i + 1}. ${escapeHtml(lap.label)}</span>
                <span class="et-lap-meta tabular">+${formatTimerClock(lap.splitSec)} <small>(Toplam ${formatTimerClock(lap.elapsedSec)})</small></span>
              </div>`,
            )
            .join('')}
        </div>
      </div>`
    : '';

  return `
    <div class="panel panel-full et-panel">
      <div class="et-header">
        <div>
          <h3 class="et-title">Resmi ÖSYM Deneme Kronometresi</h3>
          <p class="et-sub">Gerçek sınav süreleri, ders geçiş kayıtları ve ekran kilitlense bile şaşmayan hassas sayaç.</p>
        </div>
        ${statusPill}
      </div>

      <div class="et-preset-strip" role="tablist" aria-label="Sınav Modu">
        ${EXAM_TIMER_PRESETS.map(
          (p) => `<button type="button" class="et-preset-btn ${p.id === preset.id ? 'is-active' : ''}" data-et-preset="${p.id}">
            <strong>${escapeHtml(p.label)}</strong>
            <span>${escapeHtml(p.subtitle)}</span>
          </button>`,
        ).join('')}
      </div>

      <div class="et-dial-stage">
        <div class="et-ring-wrap">
          <svg class="et-ring-svg" viewBox="0 0 240 240" aria-hidden="true">
            <circle cx="120" cy="120" r="${ringR}" fill="none" stroke="rgba(15, 23, 42, 0.08)" stroke-width="11" />
            <circle
              id="etRingProgress"
              cx="120" cy="120" r="${ringR}"
              fill="none"
              stroke="${ringStroke}"
              stroke-width="11"
              stroke-linecap="round"
              stroke-dasharray="${ringC.toFixed(2)}"
              stroke-dashoffset="${dashOffset}"
              transform="rotate(-90 120 120)"
            />
          </svg>
          <div class="et-ring-center">
            <div class="et-clock tabular ${rem>=3600?'is-hour-clock':''}" id="etClockReadout">${formatTimerClock(rem)}</div>
            <div class="et-clock-meta tabular" id="etElapsedReadout">Geçen: ${formatTimerClock(elapsed)} · %${Math.round(pct * 100)}</div>
            <div class="et-clock-cp" id="etCheckpointReadout">${isDone ? 'Tebrikler!' : escapeHtml(cp.name)}</div>
          </div>
        </div>

        <div class="et-actions-row">
          <button type="button" class="btn btn-primary et-main-btn" id="etToggleBtn">
            ${st.running ? 'Duraklat' : isDone ? 'Yeniden Başlat' : elapsed > 0 ? 'Devam Et' : 'Sınavı Başlat'}
          </button>
          <button type="button" class="btn btn-soft et-sec-btn" id="etLapBtn" ${!st.running && elapsed === 0 ? 'disabled' : ''}>
            Ders Geçişi Kaydet
          </button>
          <button type="button" class="btn btn-ghost et-sec-btn" id="etResetBtn" ${!st.running && elapsed === 0 ? 'disabled' : ''}>
            Sıfırla
          </button>
        </div>

        ${preset.examType && (elapsed >= 60 || isDone)
          ? `<div class="et-finish-cta">
              <div>
                <strong>Denemeyi bitirdin mi?</strong>
                <span>${escapeHtml(preset.label)} netlerini şimdi kaydedip sıralama trendini güncelle.</span>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="etLogScoreBtn" data-et-log-type="${escapeHtml(preset.examType)}">
                Netleri Kaydet →
              </button>
            </div>`
          : ''}
      </div>

      <div class="et-pace-grid">
        ${preset.checkpoints
          .map((c, idx) => {
            const stateCls = isDone || idx < cp.index ? 'is-done' : idx === cp.index && (st.running || elapsed > 0) ? 'is-current' : '';
            return `<div class="et-pace-card ${stateCls}">
              <span class="et-pace-name">${escapeHtml(c.name)}</span>
              <strong class="tabular">${c.mins} dk</strong>
            </div>`;
          })
          .join('')}
      </div>

      ${lapsHtml}
    </div>
  `;
}

export function updateExamTimerLiveDom(st) {
  const clockEl = document.getElementById('etClockReadout');
  if (!clockEl) return false;
  const preset = getPreset(st.presetId);
  const rem = getEffectiveRemainingSec(st);
  const total = st.liveDurationSec || preset.durationSec;
  const elapsed = Math.max(0, total - rem);
  const pct = total > 0 ? Math.min(1, Math.max(0, elapsed / total)) : 0;
  const ringR = 104;
  const ringC = 2 * Math.PI * ringR;
  const cp = getCurrentCheckpoint(preset, elapsed);

  clockEl.textContent = formatTimerClock(rem);
  clockEl.classList.toggle('is-hour-clock', rem >= 3600);
  const elEl = document.getElementById('etElapsedReadout');
  if (elEl) elEl.textContent = `Geçen: ${formatTimerClock(elapsed)} · %${Math.round(pct * 100)}`;
  const cpEl = document.getElementById('etCheckpointReadout');
  if (cpEl) cpEl.textContent = rem <= 0 ? 'Tebrikler!' : cp.name;
  const progEl = document.getElementById('etRingProgress');
  if (progEl) {
    progEl.setAttribute('stroke-dashoffset', (ringC * (1 - pct)).toFixed(2));
    progEl.setAttribute('stroke', rem <= 0 ? '#34C759' : rem <= 15 * 60 ? '#FF9500' : '#007AFF');
  }
  return rem <= 0;
}
