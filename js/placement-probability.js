/**
 * TercihAtlas — 2027 Yerleşme Olasılığı & Net Açığı Raporu (v186)
 * Computes a transparent, calibrated 2027 placement probability (5%–96%)
 * from:
 *  - Student's estimated rank for the program's scoreType (or targetRank fallback)
 *  - 2027 projected rank band [low, high]
 *  - 3–4 year historical rank slope (rising/stable/falling)
 *  - 2025 -> 2026 quota shock (shrink/growth)
 *  - Exact TYT & AYT/YDT net gap vs last admitted student
 */

import { escapeHtml, formatRank, formatNet } from './utils.js?v=198';
import { SF_SYM } from './sf-symbols.js?v=186';

const formatSignedNetLocal = (v) => `${Number(v) >= 0 ? '+' : ''}${formatNet(v)}`;

export function computePlacementProbabilityReport(
  program,
  { proj, estRanks, targetRank, netGap, quotaInfo } = {},
) {
  const rank2026 = Number(program?.latestRank);
  if (!Number.isFinite(rank2026) || rank2026 <= 0) return null;

  const st = program.scoreType || 'EA';
  const estForType = estRanks?.[st]?.rank || null;
  const studentRank =
    Number.isFinite(estForType) && estForType > 0
      ? estForType
      : Number.isFinite(Number(targetRank)) && Number(targetRank) > 0
        ? Number(targetRank)
        : null;
  const rankSource = Number.isFinite(estForType) && estForType > 0 ? 'nets' : 'target';

  // Historical annual rank movement (positive = getting harder / ranks moving up toward 1)
  const hist = (program.history || [])
    .filter((h) => Number.isFinite(h.rank) && h.rank > 0)
    .sort((a, b) => a.year - b.year);
  let avgAnnualShift = 0;
  if (hist.length >= 2) {
    const first = hist[0];
    const last = hist[hist.length - 1];
    const span = Math.max(1, last.year - first.year);
    // Positive shift means rank number got SMALLER (harder to enter)
    avgAnnualShift = Math.round((first.rank - last.rank) / span);
  }

  // Expected 2027 center rank & spread
  const mid2027 = proj ? (proj.low + proj.high) / 2 : rank2026;
  const spread = Math.max(rank2026 * 0.16, proj ? (proj.high - proj.low) * 0.65 : rank2026 * 0.18, 250);

  let probability = 50;
  if (studentRank !== null) {
    // Positive margin = student's rank is BETTER (smaller number) than projected 2027 cutoff
    const margin = mid2027 - studentRank;
    // Penalize slightly if quota shrank sharply, reward slightly if quota grew
    const quotaAdj = quotaInfo?.decreased ? -0.22 : quotaInfo?.increased ? 0.18 : 0;
    const z = margin / spread + quotaAdj;
    const rawPct = 100 / (1 + Math.exp(-1.55 * z));
    probability = Math.max(5, Math.min(96, Math.round(rawPct)));
  }

  const tone = probability >= 74 ? 'strong' : probability >= 45 ? 'mid' : 'stretch';
  const label =
    probability >= 74 ? 'Güçlü Bölge' : probability >= 45 ? 'Rekabetçi / Sınırda' : 'Sürpriz / Zorlu';

  // Trend radar sentence
  let trendLine = 'Son yıllarda dengeli bir taban sıralama seyri izliyor.';
  if (avgAnnualShift >= 300) {
    trendLine = `Son ${hist.length} yılda her sene ortalama ${formatRank(avgAnnualShift)} sıra öne çekerek yükseldi.`;
  } else if (avgAnnualShift <= -300) {
    trendLine = `Son ${hist.length} yılda her sene ortalama ${formatRank(Math.abs(avgAnnualShift))} sıra gerileyerek erişimi kolaylaştı.`;
  }
  if (quotaInfo?.decreased) {
    trendLine += ` Kontenjan ${Math.abs(quotaInfo.delta)} azaldığı için 2027’de rekabet artabilir.`;
  } else if (quotaInfo?.increased) {
    trendLine += ` Kontenjan +${quotaInfo.delta} arttığı için taban sıralama rahatlayabilir.`;
  }

  // Net gap summary
  const tytDiff = netGap?.tytDiff ?? null;
  const aytDiff = netGap?.aytDiff ?? null;
  const isDil = Boolean(netGap?.isDil);

  return {
    probability,
    tone,
    label,
    studentRank,
    rankSource,
    scoreType: st,
    rank2026,
    trendLine,
    tytDiff,
    aytDiff,
    isDil,
  };
}

export function renderPlacementProbabilityCardHtml(
  program,
  { proj, estRanks, targetRank, netGap, quotaInfo, proLocked = false } = {},
) {
  const rep = computePlacementProbabilityReport(program, {
    proj,
    estRanks,
    targetRank,
    netGap,
    quotaInfo,
  });
  if (!rep) return '';

  const gapPills = [];
  if (rep.tytDiff !== null) {
    const need = rep.tytDiff < 0;
    gapPills.push(
      `<span class="pp-gap-pill ${need ? 'is-need' : 'is-ok'} tabular">TYT: ${need ? `${formatNet(Math.abs(rep.tytDiff))} net gerekli` : `${formatSignedNetLocal(rep.tytDiff)} net önde ✓`}</span>`,
    );
  }
  if (rep.aytDiff !== null) {
    const need = rep.aytDiff < 0;
    const lbl = rep.isDil ? 'YDT' : 'AYT';
    gapPills.push(
      `<span class="pp-gap-pill ${need ? 'is-need' : 'is-ok'} tabular">${lbl}: ${need ? `${formatNet(Math.abs(rep.aytDiff))} net gerekli` : `${formatSignedNetLocal(rep.aytDiff)} net önde ✓`}</span>`,
    );
  }

  const sourceCaption =
    rep.rankSource === 'nets'
      ? `Mevcut ${rep.scoreType} netlerin (#${formatRank(rep.studentRank)}) baz alındı`
      : rep.studentRank
        ? `Hedef sıralaman (#${formatRank(rep.studentRank)}) baz alındı · Netlerini girerek kesinleştir`
        : 'Netlerini girerek kişisel 2027 olasılığını hesapla';

  return `
    <section class="pp-card tone-${rep.tone} ${proLocked ? 'is-pro-locked' : ''}" aria-label="2027 Yerleşme Olasılığı Raporu">
      <div class="pp-head">
        <div class="pp-title-wrap">
          <span class="pp-ic">${SF_SYM.target}</span>
          <div>
            <div class="pp-eyebrow">2027 YERLEŞME OLASILIĞI &amp; TREND RADARI</div>
            <div class="pp-sub">${escapeHtml(sourceCaption)}</div>
          </div>
        </div>
        ${proLocked
          ? `<span class="ta-pro-pill">PRO</span>`
          : `<div class="pp-score-badge tone-${rep.tone} tabular"><strong>%${rep.probability}</strong><span>${escapeHtml(rep.label)}</span></div>`}
      </div>

      <div class="pp-body-wrap">
        <div class="pp-body ${proLocked ? 'is-blurred-preview' : ''}">
          <div class="pp-gauge-track" aria-hidden="true">
            <div class="pp-gauge-fill tone-${rep.tone}" style="width:${rep.probability}%"></div>
          </div>

          ${gapPills.length ? `<div class="pp-gaps-row">${gapPills.join('')}</div>` : ''}

          <p class="pp-trend-line">${escapeHtml(rep.trendLine)}</p>
        </div>

        ${proLocked
          ? `<button type="button" class="pp-lock-overlay" id="drawerUnlockProbProBtn">
              <span class="whatif-lock-badge">${SF_SYM.gem} TercihAtlas Pro</span>
              <strong>2027 Yerleşme Olasılığını &amp; Net Açığını Gör</strong>
            </button>`
          : ''}
      </div>
    </section>
  `;
}
