/**
 * TercihAtlas — v101 Apple Engineering & Decision Intelligence Suite
 * 1. Personal OBP Live 2026 Net Adjustment (Standart 85 -> User Diploma + Kırık OBP)
 * 2. "Şu An Nereye Giriyorum?" Live Reachability & Net Distance Evaluator
 * 3. Subject ROI Compass (Net Başına Sıralama Kaldıracı)
 * 4. Preference List Insurance Audit (0–100 Health Score, Dead Prefs, Gaps, Bk/UOLP Traps)
 * 5. 4+1 Year Real Budget Estimator & Graduation / Accreditation / ÇAP Outcome Profile
 * 6. Natural-Language Spotlight (⌘K) Command Parser
 */

import {
  computeOsymStandardRawScore,
  getEffectiveSubjectCoefficients,
  interpolateRankLinear,
  OSYM_YEAR_STATS,
  YKS_RANK_TABLES,
} from './yks-calculator.js?v=172';
import { getUolpGuideForProgram } from './uolp-tuition-guide.js?v=235';
import { applyTuitionVerification, getVerifiedAnnualTry, getKnownAdditionalFee, isJointDegree, tuitionStatus } from './tuition-2026.js?v=35';

const BASE_OBP_2026 = 425; // 85.0 diploma * 5
const BASE_OBP_PLACEMENT_PTS = BASE_OBP_2026 * 0.12; // 51.00 pts

const EA_TYT_CAPS = { turkce: 40, sosyal: 20, matematik: 40, fen: 20 };
const EA_AYT_CAPS = { matematik: 40, edebiyat: 24, tarih1: 10, cografya1: 6 };

const roundQ = (v) => Math.round(v * 4) / 4;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
// 4 yanlış 1 doğru kuralında D + Y <= maxQ olduğundan (maxQ - 1, maxQ) aralığındaki netler (örn. 10 soruda 9,75) imkansızdır.
const snapValidNet = (v, maxQ) => {
  const q = clamp(roundQ(v), 0, maxQ);
  if (q > maxQ - 1 && q < maxQ) return q >= maxQ - 0.375 ? maxQ : maxQ - 1;
  return q;
};

const fmtNetTr = (v) => {
  if (v === null || v === undefined || !Number.isFinite(Number(v))) return '—';
  return Number(v).toFixed(1).replace('.', ',');
};

const fmtSignedNetTr = (v) => {
  if (v === null || v === undefined || !Number.isFinite(Number(v))) return '—';
  const n = Number(v);
  const abs = Math.abs(n).toFixed(1).replace('.', ',');
  return n >= 0 ? `+${abs}` : `-${abs}`;
};

const fmtRankTr = (v) => {
  if (!Number.isFinite(Number(v)) || Number(v) <= 0) return '—';
  return Math.round(Number(v)).toLocaleString('tr-TR');
};

const fmtMoneyTr = (v) => {
  if (!Number.isFinite(Number(v)) || Number(v) <= 0) return '—';
  const num = Math.round(Number(v));
  if (num >= 1000000) return `${(num / 1000000).toFixed(2).replace('.', ',')}M ₺`;
  return `${num.toLocaleString('tr-TR')} ₺`;
};

function foldTr(s) {
  return String(s || '')
    .toLocaleLowerCase('tr')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/\s+/g, ' ')
    .trim();
}

// ============================================================================
// 1. Exact Inverse Official 2026 ÖSYM EA Net Solver (Personal OBP + Kırık OBP)
// ============================================================================
const EA_SOLVER_REL_WEIGHTS = {
  tyt_tr: 0.85,
  tyt_sos: 0.75,
  tyt_mat: 1.15,
  tyt_fen: 0.65,
  ayt_mat: 1.35,
  ayt_edb: 1.05,
  ayt_tr1: 0.85,
  ayt_cg1: 0.85,
};

function netEntryToEaMap(netEntry) {
  const t = netEntry?.tyt || {};
  const a = netEntry?.ayt || {};
  return {
    tyt_tr: Number.isFinite(Number(t.turkce)) ? Number(t.turkce) : 25,
    tyt_sos: Number.isFinite(Number(t.sosyal)) ? Number(t.sosyal) : 12,
    tyt_mat: Number.isFinite(Number(t.matematik)) ? Number(t.matematik) : 16,
    tyt_fen: Number.isFinite(Number(t.fen)) ? Number(t.fen) : 4,
    ayt_mat: Number.isFinite(Number(a.matematik)) ? Number(a.matematik) : 16,
    ayt_edb: Number.isFinite(Number(a.edebiyat)) ? Number(a.edebiyat) : 14,
    ayt_tr1: Number.isFinite(Number(a.tarih1)) ? Number(a.tarih1) : 5,
    ayt_cg1: Number.isFinite(Number(a.cografya1)) ? Number(a.cografya1) : 3,
  };
}

export function solve2026EaNetsForScore(baseNetEntry, targetPlacementScore, { diploma = 85, brokenObp = false } = {}) {
  const dip = clamp(Number(diploma) || 85, 50, 100);
  const userObp = Math.round(dip * 5 * 10) / 10;
  const userPlacementPts = userObp * (brokenObp ? 0.06 : 0.12);
  const deltaPlacementPts = userPlacementPts - BASE_OBP_PLACEMENT_PTS;

  const stats26 = OSYM_YEAR_STATS[2026];
  const baseMap = netEntryToEaMap(baseNetEntry);
  const keys = Object.keys(EA_SOLVER_REL_WEIGHTS);

  const tgtScore = Number(targetPlacementScore);
  if (!Number.isFinite(tgtScore) || tgtScore < 150) {
    const raw = computeOsymStandardRawScore(baseMap, 'EA', 2026);
    const place = Math.round((raw + userPlacementPts) * 100) / 100;
    const rank = interpolateRankLinear(place, YKS_RANK_TABLES.EA[2026]);
    return {
      ...baseNetEntry,
      obp: userObp,
      diploma: dip,
      brokenObp: Boolean(brokenObp),
      personalized: Boolean(brokenObp) || Math.abs(dip - 85) >= 0.05,
      obpDeltaPts: Math.round(deltaPlacementPts * 100) / 100,
      netDeltaTotal: 0,
      verifiedRawScore: raw,
      verifiedPlacementScore: place,
      verifiedRank: rank,
    };
  }

  const targetRaw = clamp(tgtScore - userPlacementPts, 105, 498);
  const baseRaw = computeOsymStandardRawScore(baseMap, 'EA', 2026);
  const increasing = targetRaw >= baseRaw;

  const evalAt = (t) => {
    const out = {};
    for (const k of keys) {
      const maxQ = stats26[k][2];
      const b = clamp(Number(baseMap[k]) || 0, 0, maxQ);
      const eff = 1 - Math.exp(-t * EA_SOLVER_REL_WEIGHTS[k]);
      out[k] = increasing
        ? snapValidNet(b + Math.max(0, maxQ - b) * eff, maxQ)
        : snapValidNet(b * (1 - eff), maxQ);
    }
    return out;
  };

  let lo = 0;
  let hi = 7;
  for (let iter = 0; iter < 30; iter += 1) {
    const mid = (lo + hi) / 2;
    const r = computeOsymStandardRawScore(evalAt(mid), 'EA', 2026);
    if (increasing ? r < targetRaw : r > targetRaw) lo = mid;
    else hi = mid;
  }

  let best = evalAt((lo + hi) / 2);
  const fineKeys = ['tyt_tr', 'tyt_mat', 'tyt_sos', 'ayt_mat', 'ayt_edb', 'ayt_tr1', 'ayt_cg1'];
  for (let step = 0; step < 12; step += 1) {
    const err = targetRaw - computeOsymStandardRawScore(best, 'EA', 2026);
    if (Math.abs(err) <= 0.14) break;
    const dir = err > 0 ? 0.25 : -0.25;
    let picked = null;
    let bestErr = Math.abs(err);
    for (const k of fineKeys) {
      const maxQ = stats26[k][2];
      let nxt = best[k] + dir;
      if (nxt > maxQ - 1 && nxt < maxQ) nxt = dir > 0 ? maxQ : maxQ - 1;
      if (nxt < 0 || nxt > maxQ) continue;
      const cand = { ...best, [k]: nxt };
      const e2 = Math.abs(targetRaw - computeOsymStandardRawScore(cand, 'EA', 2026));
      if (e2 < bestErr) {
        bestErr = e2;
        picked = cand;
      }
    }
    if (!picked) break;
    best = picked;
  }

  const finalRaw = computeOsymStandardRawScore(best, 'EA', 2026);
  const finalPlacement = Math.round((finalRaw + userPlacementPts) * 100) / 100;
  const finalRank = interpolateRankLinear(finalPlacement, YKS_RANK_TABLES.EA[2026]);

  const newTyt = {
    turkce: best.tyt_tr,
    sosyal: best.tyt_sos,
    matematik: best.tyt_mat,
    fen: best.tyt_fen,
  };
  const newAyt = {
    matematik: best.ayt_mat,
    edebiyat: best.ayt_edb,
    tarih1: best.ayt_tr1,
    cografya1: best.ayt_cg1,
  };
  const tytTotal = Math.round((newTyt.turkce + newTyt.sosyal + newTyt.matematik + newTyt.fen) * 100) / 100;
  const aytTotal = Math.round((newAyt.matematik + newAyt.edebiyat + newAyt.tarih1 + newAyt.cografya1) * 100) / 100;
  const prevTotal = (Number(baseNetEntry?.tytTotal) || 0) + (Number(baseNetEntry?.aytTotal) || 0);
  const netDeltaTotal = Math.round((tytTotal + aytTotal - prevTotal) * 100) / 100;

  return {
    ...baseNetEntry,
    obp: userObp,
    diploma: dip,
    brokenObp: Boolean(brokenObp),
    personalized: Boolean(brokenObp) || Math.abs(dip - 85) >= 0.05,
    obpDeltaPts: Math.round(deltaPlacementPts * 100) / 100,
    netDeltaTotal,
    tyt: newTyt,
    tytTotal,
    ayt: newAyt,
    aytTotal,
    verifiedRawScore: finalRaw,
    verifiedPlacementScore: finalPlacement,
    verifiedRank: finalRank,
    targetScore: tgtScore,
  };
}

export function adjustNetForPersonalObp(netEntry, { diploma = 85, brokenObp = false } = {}) {
  if (!netEntry || !netEntry.estimated) return netEntry;
  return solve2026EaNetsForScore(netEntry, netEntry.tabanPuan, { diploma, brokenObp });
}

// ============================================================================
// 2. "Şu An Nereye Giriyorum?" Live Reachability & Net Distance
// ============================================================================
export function getUserEaNetTotals(myNets) {
  if (!myNets) return null;
  const t = myNets.tyt || {};
  const a = myNets.ayt || {};
  const tytVals = [t.turkce, t.sosyal, t.matematik, t.fen].map(Number).filter(Number.isFinite);
  const aytVals = [a.matematik, a.edebiyat, a.tarih1, a.cografya1].map(Number).filter(Number.isFinite);
  if (!tytVals.length && !aytVals.length) return null;
  const tytTotal = tytVals.length ? Math.round(tytVals.reduce((s, x) => s + x, 0) * 10) / 10 : null;
  const aytTotal = aytVals.length ? Math.round(aytVals.reduce((s, x) => s + x, 0) * 10) / 10 : null;
  const obp = Number.isFinite(Number(myNets.obp)) && Number(myNets.obp) > 0 ? Number(myNets.obp) : null;
  return { tytTotal, aytTotal, obp };
}

export function evaluateEaProgramReach(program, { estimatedEaRank = null, myNets = null, personalObp = null } = {}) {
  const rank = Number(program?.latestRank);
  if (!Number.isFinite(rank) || rank <= 0) return null;

  const userTotals = getUserEaNetTotals(myNets);
  const hasRank = Number.isFinite(Number(estimatedEaRank)) && Number(estimatedEaRank) > 0;
  if (!hasRank && !userTotals) return null;

  let refNet = program?._latestNet || (Array.isArray(program?.nets) ? program.nets[0] : null);
  if (refNet?.estimated && personalObp?.diploma) {
    refNet = adjustNetForPersonalObp(refNet, personalObp);
  }

  const tytNeed =
    userTotals?.tytTotal != null && refNet?.tytTotal != null
      ? Math.round((refNet.tytTotal - userTotals.tytTotal) * 10) / 10
      : null;
  const aytNeed =
    userTotals?.aytTotal != null && refNet?.aytTotal != null
      ? Math.round((refNet.aytTotal - userTotals.aytTotal) * 10) / 10
      : null;

  const isReachable = hasRank ? Number(estimatedEaRank) <= rank * 1.03 : tytNeed !== null && aytNeed !== null && tytNeed <= 0 && aytNeed <= 0;

  if (isReachable) {
    const marginRank = hasRank ? Math.max(0, Math.round(rank - Number(estimatedEaRank))) : null;
    return {
      status: 'in',
      reachable: true,
      badge: '✓ Şu an giriyorsun',
      title: marginRank ? `Tahmini EA sıralaman (~${fmtRankTr(estimatedEaRank)}) bu bölümün ${fmtRankTr(marginRank)} sıra önünde` : 'Mevcut netlerin bu bölümün üzerinde',
      tytNeed,
      aytNeed,
    };
  }

  const isClose =
    (hasRank && Number(estimatedEaRank) <= rank * 1.35) ||
    (aytNeed !== null && aytNeed <= 5 && (tytNeed === null || tytNeed <= 10));

  const parts = [];
  if (aytNeed !== null && aytNeed > 0.2) parts.push(`+${fmtNetTr(aytNeed)} AYT`);
  if (tytNeed !== null && tytNeed > 0.2) parts.push(`+${fmtNetTr(tytNeed)} TYT`);
  const badge = parts.length
    ? `${parts.join(' · ')} kaldı`
    : hasRank
      ? `~${fmtRankTr(Number(estimatedEaRank) - rank)} sıra kaldı`
      : 'Hedef';

  return {
    status: isClose ? 'close' : 'stretch',
    reachable: false,
    badge,
    title: hasRank
      ? `Tahmini EA sıralaman: ${fmtRankTr(estimatedEaRank)} · Bölüm 2026 sırası: ${fmtRankTr(rank)}`
      : badge,
    tytNeed,
    aytNeed,
  };
}

// ============================================================================
// 3. Subject ROI Compass (Net Başına Sıralama Kaldıracı)
// ============================================================================
const SUBJECT_META_BY_TYPE = {
  EA: [
    { group: 'ayt', key: 'matematik', label: 'AYT Matematik', max: 40 },
    { group: 'ayt', key: 'edebiyat', label: 'AYT Edebiyat', max: 24 },
    { group: 'ayt', key: 'tarih1', label: 'AYT Tarih-1', max: 10 },
    { group: 'ayt', key: 'cografya1', label: 'AYT Coğrafya-1', max: 6 },
    { group: 'tyt', key: 'turkce', label: 'TYT Türkçe', max: 40 },
    { group: 'tyt', key: 'matematik', label: 'TYT Matematik', max: 40 },
    { group: 'tyt', key: 'sosyal', label: 'TYT Sosyal', max: 20 },
    { group: 'tyt', key: 'fen', label: 'TYT Fen', max: 20 },
  ],
  SAY: [
    { group: 'ayt', key: 'matematik', label: 'AYT Matematik', max: 40 },
    { group: 'ayt', key: 'fizik', label: 'AYT Fizik', max: 14 },
    { group: 'ayt', key: 'kimya', label: 'AYT Kimya', max: 13 },
    { group: 'ayt', key: 'biyoloji', label: 'AYT Biyoloji', max: 13 },
    { group: 'tyt', key: 'matematik', label: 'TYT Matematik', max: 40 },
    { group: 'tyt', key: 'turkce', label: 'TYT Türkçe', max: 40 },
    { group: 'tyt', key: 'fen', label: 'TYT Fen', max: 20 },
    { group: 'tyt', key: 'sosyal', label: 'TYT Sosyal', max: 20 },
  ],
  SÖZ: [
    { group: 'ayt', key: 'edebiyat', label: 'AYT Edebiyat', max: 24 },
    { group: 'ayt', key: 'tarih1', label: 'AYT Tarih-1', max: 10 },
    { group: 'ayt', key: 'cografya1', label: 'AYT Coğrafya-1', max: 6 },
    { group: 'tyt', key: 'turkce', label: 'TYT Türkçe', max: 40 },
    { group: 'tyt', key: 'sosyal', label: 'TYT Sosyal', max: 20 },
    { group: 'tyt', key: 'matematik', label: 'TYT Matematik', max: 40 },
  ],
  DİL: [
    { group: 'ydt', key: 'ydt', label: 'YDT (Yabancı Dil)', max: 80 },
    { group: 'tyt', key: 'turkce', label: 'TYT Türkçe', max: 40 },
    { group: 'tyt', key: 'matematik', label: 'TYT Matematik', max: 40 },
    { group: 'tyt', key: 'sosyal', label: 'TYT Sosyal', max: 20 },
  ],
};

export function computeSubjectRoiCompass({ myNets, targetProgram, targetNet = null, estimatedRanks = null }) {
  if (!myNets || !targetProgram) return null;
  const st = ['SAY', 'EA', 'SÖZ', 'DİL'].includes(targetProgram.scoreType) ? targetProgram.scoreType : 'EA';
  const coeffs = getEffectiveSubjectCoefficients(st, 2026);
  const rankTable = YKS_RANK_TABLES?.[st]?.[2026] || YKS_RANK_TABLES?.EA?.[2026];
  const subjects = SUBJECT_META_BY_TYPE[st] || SUBJECT_META_BY_TYPE.EA;

  const estBranch = estimatedRanks?.[st];
  const baseScore = Number(estBranch?.score) || Number(targetProgram.latestScore) || 400;
  const baseRank = Number(estBranch?.rank) || interpolateRankLinear(baseScore, rankTable) || 50000;

  const refNet = targetNet || (Array.isArray(targetProgram.nets) ? targetProgram.nets[0] : null);
  const rows = [];

  for (const s of subjects) {
    const myVal = s.group === 'ydt' ? Number(myNets.ydt) : Number(myNets[s.group]?.[s.key]);
    const refVal = s.group === 'ydt' ? Number(refNet?.ydt) : Number(refNet?.[s.group]?.[s.key]);
    if (!Number.isFinite(myVal)) continue;

    const coeffKey =
      s.group === 'ydt'
        ? 'ydt'
        : `${s.group}_${s.key}`;
    const ptsPerNet = Number(coeffs?.[coeffKey]) || (s.group === 'ayt' ? 3.0 : 1.35);
    const nextRank = interpolateRankLinear(baseScore + ptsPerNet, rankTable);
    const rankGainPerNet = Math.max(1, Math.round(baseRank - nextRank));
    const roomLeft = Math.max(0, roundQ(s.max - myVal));
    const gapToTarget = Number.isFinite(refVal) ? Math.round((refVal - myVal) * 10) / 10 : null;
    const priorityScore = rankGainPerNet * (gapToTarget !== null ? Math.max(0.35, Math.min(8, gapToTarget + 1)) : Math.min(5, roomLeft));

    rows.push({
      ...s,
      myVal: Math.round(myVal * 10) / 10,
      refVal: Number.isFinite(refVal) ? Math.round(refVal * 10) / 10 : null,
      gapToTarget,
      roomLeft,
      ptsPerNet: Math.round(ptsPerNet * 100) / 100,
      rankGainPerNet,
      priorityScore,
    });
  }

  if (!rows.length) return null;

  // Prefer subjects where user still has room and target deficit
  const actionable = rows.filter((r) => r.roomLeft >= 0.5 && (r.gapToTarget === null || r.gapToTarget > 0.25));
  const pool = actionable.length ? actionable : rows.filter((r) => r.roomLeft >= 0.5);
  if (!pool.length) return null;

  pool.sort((a, b) => b.priorityScore - a.priorityScore);
  const top = pool.slice(0, 3);
  const maxGain = Math.max(...rows.map((r) => r.rankGainPerNet), 1);
  const lowestGain = Math.min(...rows.map((r) => r.rankGainPerNet), maxGain);
  const ratio = Math.max(1, Math.round((top[0].rankGainPerNet / Math.max(1, lowestGain)) * 10) / 10);

  return {
    scoreType: st,
    programName: `${targetProgram.university} — ${targetProgram.department}`,
    top,
    maxGain,
    headline: `${top[0].label} +1 neti ≈ +${fmtRankTr(top[0].rankGainPerNet)} sıra kazandırıyor`,
    subline:
      ratio >= 1.3
        ? `Bu dersteki her +1 net, düşük katsayılı derslere göre ~${String(ratio).replace('.', ',')} kat daha fazla sıralama sıçratır.`
        : `Mevcut seviyende hedefine en hızlı yaklaştıran dersler aşağıda sıralandı.`,
  };
}

export function renderSubjectRoiCompassHtml(compass, escapeHtml) {
  if (!compass || !compass.top?.length) return '';
  return `<div class="roi-compass-card">
    <div class="roi-compass-head">
      <div class="roi-compass-title-wrap">
        <span class="roi-compass-kicker">Çalışma Pusulası · Net Kaldıracı</span>
        <strong class="roi-compass-headline">${escapeHtml(compass.headline)}</strong>
        <span class="roi-compass-sub">${escapeHtml(compass.subline)}</span>
      </div>
      <span class="roi-compass-badge tabular">${escapeHtml(compass.scoreType)}</span>
    </div>
    <div class="roi-compass-list">
      ${compass.top
        .map((r, i) => {
          const pct = Math.min(100, Math.max(18, Math.round((r.rankGainPerNet / compass.maxGain) * 100)));
          const gapPill =
            r.gapToTarget !== null && r.gapToTarget > 0
              ? `<span class="roi-gap-tag tabular">Hedefe +${fmtNetTr(r.gapToTarget)} net</span>`
              : `<span class="roi-gap-tag is-ok tabular">${fmtNetTr(r.myVal)} / ${r.max}</span>`;
          return `<div class="roi-row">
            <div class="roi-row-top">
              <span class="roi-subj"><span class="roi-idx">${i + 1}</span>${escapeHtml(r.label)}</span>
              <span class="roi-metrics tabular">
                ${gapPill}
                <strong class="roi-gain">+${fmtRankTr(r.rankGainPerNet)} sıra / +1 net</strong>
              </span>
            </div>
            <div class="roi-bar-track"><div class="roi-bar-fill" style="width:${pct}%;"></div></div>
          </div>`;
        })
        .join('')}
    </div>
  </div>`;
}

// ============================================================================
// 4. Preference List Insurance Audit (0–100 Health Score + Bk / UOLP Traps)
// ============================================================================
export function computeListInsuranceReport(programs, targetRank, auditOrderFn) {
  const list = Array.isArray(programs) ? programs : [];
  if (!list.length) return null;

  const baseAudit = typeof auditOrderFn === 'function' ? auditOrderFn(list, targetRank) : {
    deadPreferences: [],
    rankGaps: [],
    safetyWarning: null,
    issueCount: 0,
    healthy: true,
  };

  const conditionTraps = [];
  for (let i = 0; i < list.length; i += 1) {
    const p = list[i];
    const deptText = `${p.department || ''} ${p.scholarship || ''}`;
    const isUolp = /\buolp\b|çift diploma|suny/i.test(deptText);
    const isPaidPrivate =
      p.universityType === 'VAKIF' &&
      (/ücretli|%25|%50/i.test(p.scholarship || '') || (Number(p.tuition) > 0 && !/burslu/i.test(p.scholarship || '')));

    if (isUolp) {
      conditionTraps.push({
        order: i + 1,
        code: p.code,
        severity: 'info',
        title: `#${i + 1} ${p.university} — Çift Diploma (UOLP) Maliyeti`,
        text: `UOLP programlarında eğitimin bir bölümü yurt dışındaki partner üniversitede (dolar/euro öğrenim ücretiyle) geçer; bütçeyi buna göre planla.`,
      });
    } else if (isPaidPrivate && Number(p.tuition) >= 350000) {
      conditionTraps.push({
        order: i + 1,
        code: p.code,
        severity: 'info',
        title: `#${i + 1} ${p.university} — Yüksek Yıllık Ücret (${fmtMoneyTr(p.tuition)})`,
        text: `4–5 yıllık toplam ücret + yıllık enflasyon artışını ve burs devam koşullarını (Bk.) onaylamadan önce kontrol et.`,
      });
    }
  }

  let score = 100;
  score -= Math.min(40, (baseAudit.deadPreferences?.length || 0) * 16);
  score -= Math.min(24, (baseAudit.rankGaps?.length || 0) * 10);
  if (baseAudit.safetyWarning) score -= 18;
  if (list.length < 4) score -= 8;
  score = clamp(Math.round(score), 15, 100);

  const tone = score >= 85 ? 'green' : score >= 62 ? 'amber' : 'rose';
  const summaryLabel =
    score >= 85
      ? 'Tercih listen sağlıklı görünüyor'
      : score >= 62
        ? 'Dikkat edilmesi gereken sıralama detayları var'
        : 'Tercih listende kritik sıralama riskleri tespit edildi';

  const totalAlerts =
    (baseAudit.deadPreferences?.length || 0) +
    (baseAudit.rankGaps?.length || 0) +
    (baseAudit.safetyWarning ? 1 : 0);

  return {
    score,
    tone,
    summaryLabel,
    totalAlerts,
    deadPreferences: baseAudit.deadPreferences || [],
    rankGaps: baseAudit.rankGaps || [],
    safetyWarning: baseAudit.safetyWarning || null,
    conditionTraps: conditionTraps.slice(0, 3),
  };
}

export function renderListInsuranceCardHtml(report, { expanded = false, readOnlyShare = false, escapeHtml } = {}) {
  if (!report) return '';
  const hasFixableOrder = report.deadPreferences.length > 0 && !readOnlyShare;
  const ringColor = report.tone === 'green' ? '#34c759' : report.tone === 'amber' ? '#ff9500' : '#ff3b30';
  const pills = [];
  if (report.deadPreferences.length) pills.push(`<span class="ins-pill is-rose tabular">${report.deadPreferences.length} Ölü Tercih</span>`);
  if (report.rankGaps.length) pills.push(`<span class="ins-pill is-amber tabular">${report.rankGaps.length} Uçurum</span>`);
  if (report.safetyWarning) pills.push(`<span class="ins-pill is-amber">Güvenli Çıpa Eksik</span>`);
  if (report.conditionTraps.length) pills.push(`<span class="ins-pill is-blue tabular">${report.conditionTraps.length} Maliyet/UOLP Notu</span>`);
  if (!pills.length) pills.push(`<span class="ins-pill is-green">✓ Ölü Tercih Yok</span>`);

  const detailsHtml = expanded
    ? `<div class="ins-details">
        ${report.deadPreferences
          .map(
            (d) => `<div class="ins-issue-row is-rose">
              <strong>Ölü Tercih (#${d.blockerOrder} → #${d.blockedOrder})</strong>
              <span>${escapeHtml(d.blocker.university)} (${fmtRankTr(d.blockerRank)}) üstteyken alttaki ${escapeHtml(d.blocked.university)} (${fmtRankTr(d.blockedRank)}) tercihi neredeyse hiç gelmez.</span>
            </div>`,
          )
          .join('')}
        ${report.rankGaps
          .map(
            (g) => `<div class="ins-issue-row is-amber">
              <strong>Sıralama Uçurumu (#${g.fromOrder} → #${g.toOrder})</strong>
              <span>${fmtRankTr(g.lowRank)} ile ${fmtRankTr(g.highRank)} arasında ${fmtRankTr(g.diff)} sıralık boşluk var — araya köprü tercih eklemen açıkta kalma riskini düşürür.</span>
            </div>`,
          )
          .join('')}
        ${report.safetyWarning
          ? `<div class="ins-issue-row is-amber">
              <strong>Güvenli Çıpa Uyarısı</strong>
              <span>${escapeHtml(report.safetyWarning.text)}</span>
            </div>`
          : ''}
        ${report.conditionTraps
          .map(
            (t) => `<div class="ins-issue-row is-blue">
              <strong>${escapeHtml(t.title)}</strong>
              <span>${escapeHtml(t.text)}</span>
            </div>`,
          )
          .join('')}
        ${!report.totalAlerts && !report.conditionTraps.length
          ? `<div class="ins-issue-row is-green">
              <strong>Liste Dengeli</strong>
              <span>Ölü tercih, büyük sıralama boşluğu veya güvenlik çıpası eksiği bulunmadı.</span>
            </div>`
          : ''}
      </div>`
    : '';

  return `<section class="list-insurance-card tone-${report.tone} ${expanded ? 'is-expanded' : ''}" id="listInsuranceCard" aria-label="Tercih Listesi Sağlık Skoru">
    <div class="ins-head">
      <button type="button" class="ins-toggle-area" id="toggleListInsuranceBtn" aria-expanded="${expanded ? 'true' : 'false'}">
        <span class="ins-ring tabular" style="--ring-pct:${report.score}%;--ring-col:${ringColor};">
          <span>${report.score}</span>
        </span>
        <div class="ins-title-block">
          <div class="ins-title-line">
            <strong>Liste Sağlık Skoru</strong>
            <div class="ins-pills-row">${pills.join('')}</div>
          </div>
          <span class="ins-sub">${escapeHtml(report.summaryLabel)}</span>
        </div>
        <svg class="ins-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      ${hasFixableOrder
        ? `<button type="button" class="btn btn-primary btn-sm ins-fix-btn" id="smartSortDeadBtn">Akıllı Diz</button>`
        : ''}
    </div>
    ${detailsHtml}
  </section>`;
}

// ============================================================================
// 5. 4+1 Year Real Budget Estimator & Graduation / Accreditation Outcome Profile
// ============================================================================
const CITY_MONTHLY_LIVING_TRY = {
  istanbul: 22500,
  ankara: 17500,
  izmir: 18500,
  antalya: 17500,
  bursa: 15500,
  eskisehir: 14500,
  kocaeli: 16000,
  mugla: 17000,
};

const KNOWN_EA_ACCREDITATIONS = [
  { uni: 'koc universitesi', badges: ['AACSB', 'EQUIS', 'AMBA (Triple Crown)'] },
  { uni: 'sabanci universitesi', badges: ['AACSB', 'EQUIS'] },
  { uni: 'ihsan dogramaci bilkent', badges: ['AACSB'] },
  { uni: 'ozyegin universitesi', badges: ['AACSB'] },
  { uni: 'istanbul teknik universitesi', badges: ['AACSB', 'UOLP / SUNY'] },
  { uni: 'istanbul universitesi', badges: ['AACSB (İşletme)'] },
  { uni: 'bogazici universitesi', badges: ['Yüksek Uluslararası Tanınırlık', 'Erasmus+'] },
  { uni: 'orta dogu teknik universitesi', badges: ['SUNY / Çift Diploma', 'Erasmus+'] },
  { uni: 'galatasaray universitesi', badges: ['Frankofon Çift Diploma Ağı'] },
  { uni: 'turk-alman universitesi', badges: ['DAAD / Alman Konsorsiyumu'] },
  { uni: 'marmara universitesi', badges: ['STAR / FIBAA'] },
  { uni: 'hacettepe universitesi', badges: ['TPD / FEDEK'] },
  { uni: 'bahcesehir universitesi', badges: ['CO-OP İş Dünyası Ağı'] },
  { uni: 'tobb ekonomi ve teknoloji', badges: ['Ortak Eğitim (1 Yıl Staj)'] },
];

const DEPT_OUTCOME_SYNERGY = {
  isletme: {
    cap: 'YBS, İktisat, Endüstri Müh. veya Veri Analitiği ÇAP/Yan Dal',
    tracks: 'Yönetim Danışmanlığı · Finans · Ürün Yönetimi · FMCG',
  },
  iktisat: {
    cap: 'İşletme, Matematik, Uluslararası İlişkiler veya Siyaset Bilimi',
    tracks: 'Merkez Bankası / Finans · Makro Analiz · Strateji · Akademi',
  },
  ekonomi: {
    cap: 'Matematik, Veri Bilimi, İşletme veya Finans',
    tracks: 'Yatırım Bankacılığı · Ekonomik Araştırma · FinTech · Danışmanlık',
  },
  hukuk: {
    cap: 'Ekonomi, Uluslararası İlişkiler veya Siyaset Bilimi Yan Dal',
    tracks: 'Şirketler & Bilişim Hukuku · Tahkim · Hakimlik · Avukatlık',
  },
  'yonetim bilisim sistemleri': {
    cap: 'İşletme, Bilgisayar Müh. (Yan Dal), Endüstri Müh. veya Ekonomi',
    tracks: 'Ürün Yönetimi (PM) · Veri Analitiği · Yazılım · ERP/Danışmanlık',
  },
  psikoloji: {
    cap: 'Sosyoloji, Felsefe, İnsan Kaynakları veya Nörobilim Yan Dal',
    tracks: 'Klinik / Örgütsel Psikoloji · UX Araştırma · İK & Yetenek',
  },
  'siyaset bilimi': {
    cap: 'İktisat, Hukuk (Yan Dal), Sosyoloji veya Tarih',
    tracks: 'Diplomasi · Kamu Politikası · Uluslararası Kuruluşlar · Kurumsal İlişkiler',
  },
  'uluslararasi iliskiler': {
    cap: 'İktisat, İşletme, Avrupa Çalışmaları veya Yabancı Dil',
    tracks: 'Dışişleri / Diplomasi · Dış Ticaret · Think-Tank · Çok Uluslu Şirketler',
  },
  'uluslararasi ticaret': {
    cap: 'İşletme, Lojistik, İktisat veya YBS',
    tracks: 'İhracat & Tedarik Zinciri · Kurumsal Finans · Küresel Pazarlama',
  },
};

export function estimateReal4YearBudget(program, eurTry = 39) {
  if (!program) return null;
  program=applyTuitionVerification({...program});
  const lang = foldTr(program.language || '');
  const cityKey = foldTr(program.city || '');
  const uolp = getUolpGuideForProgram(program);
  const isUolp = Boolean(uolp) || Boolean(program._isUolp) || /\buolp\b|çift diploma|suny/i.test(program.department || '');
  const hasPrep = isUolp || /ingilizce|almanca|fransizca|rusca|arapca/.test(lang);
  const degreeYears = Number(program.durationYears) || (program.scoreType==='TYT'?2:4);
  const studyYears = degreeYears+(hasPrep?1:0);
  const monthlyLiving = CITY_MONTHLY_LIVING_TRY[cityKey] || 13500;

  if (uolp && !uolp.projectionUnavailable) {
    const eur = Number(eurTry) || 39;
    const usd = Math.round(eur * 0.93);
    const cad = Math.round(eur * 0.67);
    const fxRate = uolp.abroadCurrency === 'EUR' ? eur : uolp.abroadCurrency === 'CAD' ? cad : usd;

    const trTuitionTotal = Math.round((uolp.trTuitionAnnual || 0) * (uolp.trFeeYears ?? uolp.trYears ?? 2) + (uolp.registrationFeeAnnual || 0)*(uolp.trFeeYears ?? uolp.trYears ?? 2));
    const abroadTuitionTotal = Math.round((uolp.abroadTuitionAnnual || 0) * (uolp.abroadYears || 2) * fxRate);
    const tuitionTotal = trTuitionTotal + abroadTuitionTotal;

    const trLivingTotal = Math.round(monthlyLiving * 9 * (uolp.trYears || 2));
    const abroadLivingTotal = Math.round((uolp.abroadLivingAnnual || 0) * (uolp.abroadYears || 2) * fxRate);
    const livingTotal = trLivingTotal + abroadLivingTotal;
    const grandTotal = tuitionTotal + livingTotal;

    return {
      studyYears: 4,
      hasPrep,
      isUolp: true,
      annualTuition: uolp.trTuitionAnnual || 0,
      tuitionTotal,
      totalTry:uolp.tuitionVerification==='verified'?grandTotal:null,
      monthlyLiving,
      livingTotal,
      grandTotal,
      summaryShort: `4 yıl (TR + ${uolp.country}) · ~${fmtMoneyTr(grandTotal)}`,
      tuitionNote: `${uolp.shortBadge} (Hazırlık hariç 4 yıllık tahmin; ücret/yurt dışı gideri kesin olmayabilir)`,
    };
  }

  const annualTuition = isUolp?null:getVerifiedAnnualTry(program,eurTry);
  const tuitionTotal = annualTuition===null?null:(annualTuition+getKnownAdditionalFee(program))*studyYears;
  const livingTotal = monthlyLiving * 9 * studyYears;
  const grandTotal = tuitionTotal===null?null:tuitionTotal+livingTotal;

  return {
    studyYears,
    hasPrep,
    isUolp,
    totalTry:grandTotal,
    annualTuition,
    tuitionTotal,
    monthlyLiving,
    livingTotal,
    grandTotal,
    summaryShort: grandTotal===null?'Toplam hesaplanamadı':`${studyYears} yıl · ~${fmtMoneyTr(grandTotal)}`,
    tuitionNote: annualTuition===null?'Öğrenim ücreti doğrulanmadı; yaşam gideri ayrı tahmindir.':getKnownAdditionalFee(program)>0?`Öğrenim ${fmtMoneyTr(annualTuition)} + materyal ${fmtMoneyTr(getKnownAdditionalFee(program))}/yıl (2026–27)`:annualTuition>0?`Yıllık ${fmtMoneyTr(annualTuition)} × ${studyYears} yıl (2026–27 baz tarife)`:'Ücretsiz / %100 burslu kontenjan (özel koşullar hariç)',
  };
}

export function deriveProgramOutcomeInsights(program, eurTry = 39) {
  if (!program) return null;
  const uniFold = foldTr(program.university || '');
  const deptFold = foldTr(program.department || '');
  const langFold = foldTr(program.language || '');
  const isUolp = Boolean(program._isUolp) || /\buolp\b|çift diploma|suny/i.test(program.department || '');

  const badges = [];
  if (program.accreditation) badges.push(program.accreditation);
  const uniMatch = KNOWN_EA_ACCREDITATIONS.find((x) => uniFold.includes(x.uni));
  if (uniMatch) {
    for (const b of uniMatch.badges) {
      if (!badges.some((e) => foldTr(e).includes(foldTr(b).slice(0, 5)))) badges.push(b);
    }
  }
  if (isUolp && !badges.some((b) => /uolp|çift/i.test(b))) badges.push('Çift Diploma (UOLP)');

  let synergy = {
    cap: 'İlgili fakülte bölümlerinde ÇAP / Yan Dal ve Erasmus+ değişim olanağı',
    tracks: 'Kurumsal Kariyer · Uzmanlık · Yüksek Lisans',
  };
  for (const [key, val] of Object.entries(DEPT_OUTCOME_SYNERGY)) {
    if (deptFold.includes(key)) {
      synergy = val;
      break;
    }
  }

  const staff = program.academicStaff || {};
  const totalFaculty = (Number(staff.prof) || 0) + (Number(staff.doc) || 0) + (Number(staff.drOgr) || 0);
  const quota = Number(program.quota) || 0;
  const studentPerFaculty = totalFaculty > 0 && quota > 0 ? Math.round((quota / totalFaculty) * 10) / 10 : null;

  const langAdvantage = /ingilizce|almanca|fransizca/.test(langFold)
    ? `${program.language} — Küresel yüksek lisans & çok uluslu şirket avantajı (+1 yıl hazırlık)`
    : `${program.language || 'Türkçe'} — Yabancı dil sertifikası / Erasmus ile desteklenebilir`;

  const budget = estimateReal4YearBudget(program, eurTry);

  return {
    badges: badges.slice(0, 3),
    synergy,
    totalFaculty,
    studentPerFaculty,
    langAdvantage,
    budget,
  };
}

export function renderProgramOutcomeCardHtml(program, { eurTry = 39, escapeHtml } = {}) {
  const info = deriveProgramOutcomeInsights(program, eurTry);
  if (!info) return '';
  const densityTxt =
    info.studentPerFaculty !== null
      ? `1 öğretim üyesine ~${String(info.studentPerFaculty).replace('.', ',')} yeni öğrenci (${info.totalFaculty} akademisyen)`
      : info.totalFaculty > 0
        ? `${info.totalFaculty} öğretim üyesi`
        : 'Akademik yoğunluk verisi bekleniyor';

  return `<section class="drawer-section">
    <div class="section-heading">
      <span>Mezuniyet, Fırsatlar &amp; ${info.budget.studyYears} Yıllık Bütçe</span>
      ${info.badges.length
        ? `<div class="outcome-badge-row">${info.badges.map((b) => `<span class="pill pill-accent">${escapeHtml(b)}</span>`).join('')}</div>`
        : ''}
    </div>
    <div class="outcome-grid">
      <div class="outcome-tile">
        <span class="outcome-kicker">Kariyer &amp; Çıkış Hatları</span>
        <strong class="outcome-val">${escapeHtml(info.synergy.tracks)}</strong>
        <span class="outcome-sub">${escapeHtml(info.synergy.cap)}</span>
      </div>
      <div class="outcome-tile">
        <span class="outcome-kicker">Dil &amp; Akademik Yoğunluk</span>
        <strong class="outcome-val">${escapeHtml(info.langAdvantage)}</strong>
        <span class="outcome-sub tabular">${escapeHtml(densityTxt)}</span>
      </div>
      <div class="outcome-tile outcome-tile-wide">
        <div class="outcome-budget-row">
          <div>
            <span class="outcome-kicker">${info.budget.studyYears} Yıllık Tahmini Toplam Bütçe (${info.budget.hasPrep ? 'Hazırlık + 4 Yıl' : '4 Yıl'})</span>
            <strong class="outcome-val tabular">${info.budget.grandTotal===null?'Doğrulanmadı':fmtMoneyTr(info.budget.grandTotal)}</strong>
            <span class="outcome-sub">${escapeHtml(info.budget.tuitionNote)} · Şehir yaşamı ~${fmtMoneyTr(info.budget.monthlyLiving)}/ay</span>
          </div>
          <div class="outcome-budget-split tabular">
            <span>Okul: <strong>${info.budget.tuitionTotal===null?'Bilinmiyor':fmtMoneyTr(info.budget.tuitionTotal)}</strong></span>
            <span>Yaşam: <strong>${fmtMoneyTr(info.budget.livingTotal)}</strong></span>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

// ============================================================================
// 6. Natural-Language Spotlight (⌘K) Command Parser
// ============================================================================
const SPOTLIGHT_DEPT_KEYWORDS = [
  { kw: ['isletme'], id: 'İşletme' },
  { kw: ['iktisat'], id: 'İktisat' },
  { kw: ['hukuk'], id: 'Hukuk' },
  { kw: ['ybs', 'yonetim bilisim'], id: 'Yönetim Bilişim Sistemleri' },
  { kw: ['psikoloji'], id: 'Psikoloji' },
  { kw: ['sbui', 'siyaset bilimi'], id: 'Siyaset Bilimi ve Uluslararası İlişkiler' },
  { kw: ['ekonomi'], id: 'Ekonomi' },
  { kw: ['uluslararasi iliskiler', 'ul iliskiler'], id: 'Uluslararası İlişkiler' },
  { kw: ['uluslararasi ticaret', 'ticaret ve finansman'], id: 'Uluslararası Ticaret ve Finansman' },
];

const SPOTLIGHT_CITY_KEYWORDS = [
  { kw: 'istanbul', city: 'İstanbul' },
  { kw: 'ankara', city: 'Ankara' },
  { kw: 'izmir', city: 'İzmir' },
  { kw: 'bursa', city: 'Bursa' },
  { kw: 'antalya', city: 'Antalya' },
  { kw: 'eskisehir', city: 'Eskişehir' },
  { kw: 'konya', city: 'Konya' },
  { kw: 'adana', city: 'Adana' },
  { kw: 'kocaeli', city: 'Kocaeli' },
  { kw: 'trabzon', city: 'Trabzon' },
  { kw: 'kayseri', city: 'Kayseri' },
];

const SPOTLIGHT_UNI_HINTS = [
  { kw: ['bogazici', 'boun'], match: 'boğaziçi' },
  { kw: ['koc'], match: 'koç' },
  { kw: ['sabanci'], match: 'sabancı' },
  { kw: ['bilkent'], match: 'bilkent' },
  { kw: ['odtu', 'metu'], match: 'orta doğu teknik' },
  { kw: ['itu'], match: 'istanbul teknik' },
  { kw: ['galatasaray', 'gsu'], match: 'galatasaray' },
  { kw: ['ozyegin', 'ozu'], match: 'özyeğin' },
  { kw: ['tobb', 'etu'], match: 'tobb ekonomi' },
  { kw: ['marmara'], match: 'marmara' },
  { kw: ['hacettepe'], match: 'hacettepe' },
  { kw: ['bahcesehir', 'bau'], match: 'bahçeşehir' },
  { kw: ['turk alman', 'tau'], match: 'türk-alman' },
];

export function parseNaturalSpotlightCommands(rawQuery, atlas = null) {
  const q = foldTr(rawQuery);
  if (!q || q.length < 3) return [];
  const actions = [];

  // 1. Personal OBP command: "obp 92", "diploma 88", "obp 460", "kirik obp 85"
  const obpMatch = q.match(/(?:obp|diploma)\s*[:=]?\s*(\d{2,3}(?:[.,]\d)?)/);
  if (obpMatch) {
    const rawNum = Number(obpMatch[1].replace(',', '.'));
    const isBroken = /kirik/.test(q);
    if (Number.isFinite(rawNum)) {
      const dip = rawNum > 100 ? clamp(rawNum / 5, 50, 100) : clamp(rawNum, 50, 100);
      const obpVal = Math.round(dip * 5 * 10) / 10;
      actions.push({
        type: 'set-obp',
        diploma: Math.round(dip * 10) / 10,
        obp: obpVal,
        brokenObp: isBroken,
        title: `OBP'yi ${obpVal} (Diploma ${String(Math.round(dip * 10) / 10).replace('.', ',')}${isBroken ? ' · Kırık' : ''}) olarak uygula`,
        desc: `Tüm 2026 tahmini netler ve sıralama hesapları bu OBP'ye göre anında güncellenir`,
        badge: 'Canlı OBP',
      });
    }
  }

  // 2. Reachable programs command: "su an girebildiklerim", "nereye giriyorum", "netlerimle"
  if (/girebildik|nereye gir|netlerimle|su an gir/.test(q)) {
    actions.push({
      type: 'ea-reachable',
      title: `Şu An Girebildiğim EA Bölümlerini Göster`,
      desc: `Kayıtlı deneme netlerinle 2026 sıralamasında girebildiğin programları TercihAtlas'ta filtrele`,
      badge: 'Canlı Filtre',
    });
  }

  // 3. List health / dead preference audit command
  if (/liste sagl|olu tercih|stres test|ucurum/.test(q)) {
    actions.push({
      type: 'list-health',
      title: `Tercih Listesi Sağlık & Ölü Tercih Raporunu Aç`,
      desc: `Ölü tercih, sıralama uçurumu, güvenli çıpa ve UOLP maliyet uyarılarını incele`,
      badge: 'Sigorta',
    });
  }

  // 4. Side-by-side university compare: "koc sabanci kiyasla", "bogazici odtu karsilastir"
  if (/kiyasla|karsilastir|vs/.test(q) && atlas?.programs?.length) {
    const matchedUnis = SPOTLIGHT_UNI_HINTS.filter((u) => u.kw.some((k) => q.includes(k)));
    if (matchedUnis.length >= 2) {
      const deptHit = SPOTLIGHT_DEPT_KEYWORDS.find((d) => d.kw.some((k) => q.includes(k)));
      const pickedCodes = [];
      for (const u of matchedUnis.slice(0, 4)) {
        const hit = atlas.programs.find((p) => {
          const uOk = foldTr(p.university).includes(foldTr(u.match));
          const dOk = !deptHit || p.deptGroup === deptHit.id;
          return uOk && dOk;
        });
        if (hit && !pickedCodes.includes(hit.code)) pickedCodes.push(hit.code);
      }
      if (pickedCodes.length >= 2) {
        actions.push({
          type: 'ea-compare',
          codes: pickedCodes,
          title: `${matchedUnis.slice(0, 3).map((u) => u.match.toUpperCase()).join(' vs ')}${deptHit ? ` · ${deptHit.id}` : ''} Yan Yana Kıyasla`,
          desc: `${pickedCodes.length} programı 4 yıllık sıralama, 2026 netleri ve 4+1 bütçesiyle hemen karşılaştır`,
          badge: 'Kıyasla',
        });
      }
    }
  }

  // 5. Natural EA Filter query: e.g. "istanbul burslu ybs", "itu cift diploma", "ankara ingilizce hukuk"
  const filterPatch = {};
  const labelParts = [];

  const matchedDepts = SPOTLIGHT_DEPT_KEYWORDS.filter((d) => d.kw.some((k) => q.includes(k))).map((d) => d.id);
  if (matchedDepts.length) {
    filterPatch.depts = matchedDepts;
    labelParts.push(matchedDepts.join(', '));
  }
  const matchedCities = SPOTLIGHT_CITY_KEYWORDS.filter((c) => q.includes(c.kw)).map((c) => c.city);
  if (matchedCities.length) {
    filterPatch.cities = matchedCities;
    labelParts.push(matchedCities.join(', '));
  }
  if (/cift diploma|uolp|suny/.test(q)) {
    filterPatch.uniTypes = ['UOLP'];
    labelParts.push('Çift Diploma (UOLP)');
  } else if (/\bdevlet\b/.test(q)) {
    filterPatch.uniTypes = ['DEVLET'];
    labelParts.push('Devlet');
  } else if (/\bvakif\b/.test(q)) {
    filterPatch.uniTypes = ['VAKIF'];
    labelParts.push('Vakıf');
  }
  const schols = [];
  if (/burslu/.test(q)) schols.push('Burslu');
  if (/%50|yuzde 50|elli/.test(q)) schols.push('%50 İndirimli');
  if (/%25|yuzde 25/.test(q)) schols.push('%25 İndirimli');
  if (schols.length) {
    filterPatch.scholarships = schols;
    labelParts.push(schols.join(' + '));
  }
  if (/ingilizce/.test(q)) {
    filterPatch.languages = ['İngilizce (%100)', 'İngilizce (%30)'];
    labelParts.push('İngilizce');
  } else if (/almanca/.test(q)) {
    filterPatch.languages = ['Almanca', 'Almanca (%30)'];
    labelParts.push('Almanca');
  }

  // Require at least 2 filter dimensions OR a specialized tag (UOLP / burslu / dept+city) so it feels truly smart
  if (Object.keys(filterPatch).length >= 2 || filterPatch.uniTypes?.[0] === 'UOLP') {
    actions.push({
      type: 'ea-filter',
      filterPatch,
      title: `TercihAtlas'ta Filtrele: ${labelParts.join(' · ')}`,
      desc: `Tüm ilgili filtreleri tek tıkla uygula ve 2026 EA sonuçlarını listele`,
      badge: 'Akıllı Filtre',
    });
  }

  return actions.slice(0, 3);
}
