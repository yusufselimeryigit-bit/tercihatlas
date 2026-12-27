/**
 * TercihAtlas — Live "+Net Etkisi" What-If Simulator (v182)
 * Uses the exact 16-subject ÖSYM calibrated engine from yks-calculator.js
 * so students can slide +0..+15 nets and watch their 2026 estimated rank jump
 * AND see locked preferences in their list unlock in real time!
 */

import { escapeHtml, formatRank } from './utils.js?v=198';
import { SF_SYM } from './sf-symbols.js?v=181';
import {
  normalizeCalcInput,
  calculateYksResults,
  buildCalcInputFromMyNets,
} from './yks-calculator.js?v=172';

const SLIDER_PRESETS_BY_TYPE = {
  EA: [
    { id: 'tytMat', label: 'TYT Matematik', group: 'tyt', keys: ['matematik'], color: '#007AFF', maxDelta: 15 },
    { id: 'tytTr', label: 'TYT Türkçe', group: 'tyt', keys: ['turkce'], color: '#5856D6', maxDelta: 15 },
    { id: 'aytMat', label: 'AYT Matematik', group: 'ayt', keys: ['matematik'], color: '#34C759', maxDelta: 15 },
    { id: 'aytEdb', label: 'AYT Edebiyat', group: 'ayt', keys: ['edebiyat'], color: '#FF9500', maxDelta: 12 },
  ],
  SAY: [
    { id: 'tytMat', label: 'TYT Matematik', group: 'tyt', keys: ['matematik'], color: '#007AFF', maxDelta: 15 },
    { id: 'tytFen', label: 'TYT Fen', group: 'tyt', keys: ['fen'], color: '#5856D6', maxDelta: 12 },
    { id: 'aytMat', label: 'AYT Matematik', group: 'ayt', keys: ['matematik'], color: '#34C759', maxDelta: 15 },
    { id: 'aytFen', label: 'AYT Fizik / Kim / Biyo', group: 'ayt', keys: ['fizik', 'kimya', 'biyoloji'], color: '#FF9500', maxDelta: 15 },
  ],
  'SÖZ': [
    { id: 'tytTr', label: 'TYT Türkçe', group: 'tyt', keys: ['turkce'], color: '#007AFF', maxDelta: 15 },
    { id: 'tytSos', label: 'TYT Sosyal', group: 'tyt', keys: ['sosyal'], color: '#5856D6', maxDelta: 12 },
    { id: 'aytEdb', label: 'AYT Edebiyat', group: 'ayt', keys: ['edebiyat'], color: '#34C759', maxDelta: 12 },
    { id: 'aytSos2', label: 'AYT Sos-2 (Tar/Coğ)', group: 'ayt', keys: ['tarih2', 'cografya2', 'felsefe'], color: '#FF9500', maxDelta: 15 },
  ],
  'DİL': [
    { id: 'tytTr', label: 'TYT Türkçe', group: 'tyt', keys: ['turkce'], color: '#007AFF', maxDelta: 15 },
    { id: 'tytMat', label: 'TYT Matematik', group: 'tyt', keys: ['matematik'], color: '#5856D6', maxDelta: 15 },
    { id: 'ydt', label: 'YDT (Yabancı Dil)', group: 'ayt', keys: ['ydt'], color: '#34C759', maxDelta: 20 },
  ],
  TYT: [
    { id: 'tytTr', label: 'TYT Türkçe', group: 'tyt', keys: ['turkce'], color: '#007AFF', maxDelta: 15 },
    { id: 'tytMat', label: 'TYT Matematik', group: 'tyt', keys: ['matematik'], color: '#34C759', maxDelta: 15 },
    { id: 'tytSos', label: 'TYT Sosyal', group: 'tyt', keys: ['sosyal'], color: '#FF9500', maxDelta: 12 },
    { id: 'tytFen', label: 'TYT Fen', group: 'tyt', keys: ['fen'], color: '#5856D6', maxDelta: 12 },
  ],
};

const MAX_QUESTIONS = {
  turkce: 40, sosyal: 20, matematik: 40, fen: 20,
  fizik: 14, kimya: 13, biyoloji: 13,
  edebiyat: 24, tarih1: 10, cografya1: 6,
  tarih2: 11, cografya2: 11, felsefe: 12, din: 6, ydt: 80,
};

function hasAnyPositiveNet(calcInput) {
  const sumObj = (obj) => Object.values(obj || {}).reduce((acc, v) => acc + (Number(v?.d) || 0), 0);
  return sumObj(calcInput?.tyt) + sumObj(calcInput?.ayt) > 0;
}

/**
 * Resolves the baseline calculator input:
 * 1) User's live YKS calculator inputs if non-zero
 * 2) User's saved myNets if present
 * 3) Realistic baseline (so sliders ALWAYS work smoothly even before typing)
 */
function resolveBaselineInput(yksCalculator, myNets, preferredScoreType) {
  const norm = normalizeCalcInput(yksCalculator);
  if (hasAnyPositiveNet(norm)) {
    return { base: norm, source: 'calc' };
  }
  const fromMyNets = buildCalcInputFromMyNets(myNets, norm);
  if (fromMyNets && hasAnyPositiveNet(fromMyNets)) {
    return { base: fromMyNets, source: 'mynets' };
  }
  const demo = normalizeCalcInput({
    diploma: 88,
    selectedType: preferredScoreType || norm.selectedType || 'EA',
    selectedYear: 2026,
    tyt: {
      turkce: { d: 30, y: 4 },
      sosyal: { d: 14, y: 2 },
      matematik: { d: 24, y: 4 },
      fen: { d: 10, y: 2 },
    },
    ayt: {
      matematik: { d: 22, y: 3 },
      fizik: { d: 8, y: 2 },
      kimya: { d: 9, y: 1 },
      biyoloji: { d: 8, y: 2 },
      edebiyat: { d: 18, y: 2 },
      tarih1: { d: 7, y: 1 },
      cografya1: { d: 4, y: 1 },
      tarih2: { d: 7, y: 1 },
      cografya2: { d: 7, y: 1 },
      felsefe: { d: 8, y: 1 },
      din: { d: 4, y: 1 },
      ydt: { d: 58, y: 6 },
    },
  });
  return { base: demo, source: 'sample' };
}

function applyDeltasToInput(baseInput, sliders, deltas = {}) {
  const next = structuredClone(baseInput);
  for (const sl of sliders) {
    const add = Number(deltas[sl.id]) || 0;
    if (add <= 0) continue;
    const perKey = add / sl.keys.length;
    for (const k of sl.keys) {
      const maxQ = MAX_QUESTIONS[k] || 40;
      const cell = next[sl.group]?.[k] || { d: 0, y: 0 };
      // Convert delta cleanly into additional correct answers (trimming wrong answers if near max)
      const curNet = (Number(cell.d) || 0) - (Number(cell.y) || 0) * 0.25;
      const targetNet = Math.min(maxQ, curNet + perKey);
      const newD = Math.min(maxQ, Math.max(0, Math.round(targetNet)));
      const newY = Math.max(0, Math.min(maxQ - newD, Math.round((newD - targetNet) * 4)));
      next[sl.group][k] = { d: newD, y: newY };
    }
  }
  return next;
}

export function computeWhatIfSimulation(state, deltas = {}) {
  const { base, source } = resolveBaselineInput(
    state?.yksCalculator,
    state?.myNets,
    state?.preferredScoreType,
  );
  const st = base.selectedType || state?.preferredScoreType || 'EA';
  const yr = base.selectedYear || 2026;
  const sliders = SLIDER_PRESETS_BY_TYPE[st] || SLIDER_PRESETS_BY_TYPE.EA;

  const baseRes = calculateYksResults(base);
  const simInput = applyDeltasToInput(base, sliders, deltas);
  const simRes = calculateYksResults(simInput);

  const baseBranch = baseRes.branches[st] || baseRes.branches.EA;
  const simBranch = simRes.branches[st] || simRes.branches.EA;

  const baseRank = baseBranch?.active ? baseBranch.ranks[yr] : null;
  const simRank = simBranch?.active ? simBranch.ranks[yr] : null;
  const rankGain =
    Number.isFinite(baseRank) && Number.isFinite(simRank)
      ? Math.max(0, baseRank - simRank)
      : 0;

  const totalAddedNets = sliders.reduce((acc, s) => acc + (Number(deltas[s.id]) || 0), 0);

  // Check preference unlock status across matching scoreType programs
  const matchingProgs = (state?.programs || []).filter(
    (p) => p && Number.isFinite(p.latestRank) && p.latestRank > 0 && (p.scoreType === st || st === 'TYT' && p.scoreType === 'TYT'),
  );
  const baseOpenCount = Number.isFinite(baseRank)
    ? matchingProgs.filter((p) => baseRank <= p.latestRank).length
    : 0;
  const simOpenCount = Number.isFinite(simRank)
    ? matchingProgs.filter((p) => simRank <= p.latestRank).length
    : 0;
  const newlyUnlocked =
    Number.isFinite(baseRank) && Number.isFinite(simRank)
      ? matchingProgs.filter((p) => baseRank > p.latestRank && simRank <= p.latestRank)
      : [];
  const nextLocked = Number.isFinite(simRank)
    ? matchingProgs
        .filter((p) => simRank > p.latestRank)
        .sort((a, b) => b.latestRank - a.latestRank)[0] || null
    : null;

  return {
    scoreType: st,
    year: yr,
    source,
    sliders,
    deltas,
    totalAddedNets,
    baseRank,
    simRank,
    rankGain,
    matchingCount: matchingProgs.length,
    baseOpenCount,
    simOpenCount,
    newlyUnlocked,
    nextLocked,
  };
}

export function renderWhatIfResultBodyHtml(sim) {
  const rankGainHtml =
    sim.rankGain > 0
      ? `<span class="whatif-gain-pill tabular">+${formatRank(sim.rankGain)} sıra öne</span>`
      : `<span class="whatif-neutral-pill">Kaydırıcıyı sağa çek</span>`;

  let unlockHtml = '';
  if (sim.matchingCount > 0) {
    if (sim.newlyUnlocked.length > 0) {
      unlockHtml = `
        <div class="whatif-unlock-box is-unlocked">
          <div class="whatif-unlock-head">
            <span>${SF_SYM.checkCircle} <strong>${sim.newlyUnlocked.length} Yeni Tercihin Açıldı!</strong></span>
            <span class="tabular">${sim.baseOpenCount}/${sim.matchingCount} → <strong>${sim.simOpenCount}/${sim.matchingCount}</strong></span>
          </div>
          <div class="whatif-unlock-chips">
            ${sim.newlyUnlocked
              .slice(0, 5)
              .map(
                (p) => `<span class="whatif-unlock-chip">${escapeHtml(p.university)} · ${escapeHtml(p.department)} <small class="tabular">(#${formatRank(p.latestRank)})</small></span>`,
              )
              .join('')}
          </div>
        </div>`;
    } else if (sim.nextLocked && Number.isFinite(sim.simRank)) {
      const gapRanks = sim.simRank - sim.nextLocked.latestRank;
      unlockHtml = `
        <div class="whatif-unlock-box">
          <div class="whatif-unlock-head">
            <span>Listendeki ${escapeHtml(sim.scoreType)} tercihleri</span>
            <span class="tabular"><strong>${sim.simOpenCount} / ${sim.matchingCount}</strong> açık</span>
          </div>
          <div class="whatif-next-hint">
            Sıradaki kilitli tercih: <strong>${escapeHtml(sim.nextLocked.university)} — ${escapeHtml(sim.nextLocked.department)}</strong>
            <span class="tabular">(${formatRank(gapRanks)} sıra daha gerekli)</span>
          </div>
        </div>`;
    } else {
      unlockHtml = `
        <div class="whatif-unlock-box is-unlocked">
          <div class="whatif-unlock-head">
            <span>${SF_SYM.checkCircle} Listendeki tüm ${escapeHtml(sim.scoreType)} tercihlerin açık!</span>
            <span class="tabular"><strong>${sim.simOpenCount} / ${sim.matchingCount}</strong></span>
          </div>
        </div>`;
    }
  }

  return `
    <div class="whatif-hero-strip tabular">
      <div class="whatif-rank-col">
        <span class="whatif-col-lbl">Mevcut ${escapeHtml(sim.scoreType)} (${sim.year})</span>
        <strong class="whatif-base-val">${sim.baseRank ? formatRank(sim.baseRank) : '—'}</strong>
      </div>
      <div class="whatif-arrow" aria-hidden="true">${SF_SYM.chevronRight}</div>
      <div class="whatif-rank-col is-sim">
        <span class="whatif-col-lbl">+${sim.totalAddedNets} Net Sonrası</span>
        <strong class="whatif-sim-val">${sim.simRank ? formatRank(sim.simRank) : '—'}</strong>
      </div>
      <div class="whatif-gain-wrap">${rankGainHtml}</div>
    </div>
    ${unlockHtml}
  `;
}

export function renderWhatIfSimulatorPanelHtml(state, deltas = {}, { proLocked = false } = {}) {
  const sim = computeWhatIfSimulation(state, deltas);
  const sourceHint =
    sim.source === 'calc'
      ? 'Yukarıdaki güncel netlerin baz alınıyor'
      : sim.source === 'mynets'
        ? 'Netlerim profilindeki kayıtlı netlerin baz alınıyor'
        : 'Örnek baz netlerle simülasyon · Yukarıdan kendi netlerini girdiğinde kişiselleşir';

  return `
    <div class="panel panel-full whatif-sim-panel ${proLocked ? 'is-pro-locked' : ''}" id="whatIfSimPanel" aria-label="Canlı +Net Etkisi Simülatörü">
      <div class="whatif-head">
        <div>
          <div class="fitness-eyebrow">CANLI WHAT-IF SİMÜLATÖRÜ · ${escapeHtml(sim.scoreType)}</div>
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
            <h3 class="whatif-title">+Net Etkisi Simülatörü</h3>
            ${proLocked ? '<span class="ta-pro-pill">PRO</span>' : ''}
          </div>
          <div class="whatif-sub">${escapeHtml(sourceHint)}</div>
        </div>
        ${!proLocked
          ? `<div class="whatif-presets">
              <button type="button" class="btn btn-sm btn-soft" data-whatif-preset="tyt5">+5 TYT</button>
              <button type="button" class="btn btn-sm btn-soft" data-whatif-preset="ayt5">+5 AYT</button>
              <button type="button" class="btn btn-sm btn-soft" data-whatif-preset="both10">+10 Toplam</button>
              <button type="button" class="btn btn-sm btn-ghost" data-whatif-preset="reset">Sıfırla</button>
            </div>`
          : `<button type="button" class="btn btn-sm btn-primary" id="whatIfUnlockProBtn">${SF_SYM.gem} Pro ile Aç</button>`}
      </div>

      <div id="whatIfLiveResult">
        ${renderWhatIfResultBodyHtml(sim)}
      </div>

      <div class="whatif-sliders-wrap">
        <div class="whatif-sliders-grid ${proLocked ? 'is-blurred-preview' : ''}">
          ${sim.sliders
            .map((sl) => {
              const val = Number(deltas[sl.id]) || 0;
              return `<label class="whatif-slider-card" style="--wi-color:${sl.color};">
                <div class="whatif-slider-top">
                  <span>${escapeHtml(sl.label)}</span>
                  <strong class="tabular" data-whatif-val="${sl.id}">+${val} net</strong>
                </div>
                <input
                  type="range"
                  class="whatif-range"
                  min="0"
                  max="${sl.maxDelta}"
                  step="1"
                  value="${val}"
                  ${proLocked ? 'disabled' : ''}
                  data-whatif-slider="${sl.id}"
                  aria-label="${escapeHtml(sl.label)} ek net"
                />
              </label>`;
            })
            .join('')}
        </div>
        ${proLocked
          ? `<button type="button" class="whatif-pro-lock-overlay" id="whatIfUnlockOverlayBtn">
              <span class="whatif-lock-badge">${SF_SYM.gem} TercihAtlas Pro</span>
              <strong>+Net Kaydırıcılarını &amp; Tercih Kilit Açılımını Aktif Et</strong>
              <span>Tek seferlik YKS 2027 Sezon Paketiyle tüm Pro araçları aç</span>
            </button>`
          : ''}
      </div>
    </div>
  `;
}
