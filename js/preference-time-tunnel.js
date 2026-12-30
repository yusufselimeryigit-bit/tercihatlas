import { escapeHtml, formatRank } from './utils.js?v=198';

export const TUNNEL_YEARS = [2023, 2024, 2025, 2026];
export const TUNNEL_SCORE_TYPES = ['SAY', 'EA', 'SÖZ', 'DİL', 'TYT'];

function positiveInteger(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/** Use only the exact historical year's rank, never projections or another year's rank. */
function historicalRank(program, year) {
  const rows = Array.isArray(program?.history) ? program.history.filter(h => Number(h?.year) === year) : [];
  const numbers = rows.map(h => {
    if (h?.estimated === true || h?.projected === true || h?.synthetic === true || h?.quota === 0 || h?.placed === 0) return null;
    return positiveInteger(h?.rank);
  });
  const distinct = [...new Set(numbers.filter(n => n != null))];
  if (rows.length) return distinct.length === 1 && numbers.every(n => n === distinct[0]) ? distinct[0] : null;
  // Some legacy stored lists default latestYear to 2026; it is not proof of actual year.
  return null;
}

export function simulatePreferenceTimeTunnel(programs, rankValue, scoreType) {
  const rank = positiveInteger(rankValue);
  if (!rank || rank > 3_000_000 || !TUNNEL_SCORE_TYPES.includes(scoreType)) return { status: 'invalid', years: [] };
  const list = Array.isArray(programs) ? programs : [];
  const selected = list.map((program, index) => ({program, order: index + 1}))
    .filter(({program}) => program?.scoreType === scoreType && (!program.country || program.country === 'TR'));
  const excludedCount = list.length - selected.length;
  if (!selected.length) return { status: 'empty', excludedCount, years: [] };
  const years = TUNNEL_YEARS.map(year => {
    const rows = selected.map(({program, order}) => {
      const cutoff = historicalRank(program, year);
      return { program, order, cutoff, status: cutoff == null ? 'missing' : rank <= cutoff ? 'eligible' : 'ineligible' };
    });
    const winner = rows.find(r => r.status === 'eligible') || null;
    const missing = rows.filter(r => r.status === 'missing');
    const missingBefore = winner ? missing.filter(r => r.order < winner.order) : missing;
    const status = winner ? (missingBefore.length ? 'conditional' : 'eligible') :
      (missing.length ? 'missing' : 'ineligible');
    return {year, rows, winner, missingCount: missing.length, missingBefore: missingBefore.length, status};
  });
  return {status: 'ready', rank, scoreType, excludedCount, years};
}

export function renderPreferenceTimeTunnelHtml({ programs, rank = '', scoreType = '' } = {}) {
  const list = Array.isArray(programs) ? programs : [];
  const type = TUNNEL_SCORE_TYPES.includes(scoreType) ? scoreType :
    (TUNNEL_SCORE_TYPES.includes(list[0]?.scoreType) ? list[0].scoreType : '');
  const result = simulatePreferenceTimeTunnel(list, rank, type);
  const details = result.status === 'ready' ? result.years.map(y => {
    let title, description, tone;
    if (y.winner) {
      title = '#' + y.winner.order + ' ' + (y.winner.program.university || 'Üniversite') + ' — ' + (y.winner.program.department || 'Bölüm');
      description = 'O yılın taban sırası: ' + formatRank(y.winner.cutoff);
      if (y.missingBefore) description += ' · Önceki ' + y.missingBefore + ' tercihin verisi yok; ilk tercih sonucu kesinleşmiyor.';
      tone = y.missingBefore ? 'hedef' : 'guvenli';
    } else if (y.status === 'missing') {
      title = 'Sonuç belirlenemedi';
      description = y.missingCount + ' tercihin o yıl sıralaması yok; bilinenlerde eşik karşılanmadı.'; tone = 'hedef';
    } else {
      title = 'Sıralama eşiği karşılanmadı';
      description = 'Bu puan türündeki tercihlerin o yılki bilinen taban sıralarının hiçbiri karşılanmadı.'; tone = 'hayal';
    }
    const badge = y.status === 'eligible' ? 'Eşik uygun' : y.status === 'conditional' ? 'Koşullu sonuç' : y.status === 'missing' ? 'Veri eksik' : 'Eşik uygun değil';
    return `<div class="sim-unlock-row">
      <div style="min-width:0;"><span class="mono" style="font-weight:700;color:var(--accent);">${y.year}</span>
      <strong style="display:block;font-size:13.5px;">${escapeHtml(title)}</strong>
      <div style="font-size:12px;color:var(--text-secondary);">${escapeHtml(description)}</div></div>
      <span class="pill pill-risk-${tone}" style="flex-shrink:0;">${badge}</span>
    </div>`;
  }).join('') : `<div style="font-size:13px;color:var(--text-secondary);">${result.status === 'empty' ? 'Seçilen puan türünde Türkiye tercihin bulunmuyor.' : 'Geçerli bir başarı sırası (1–3.000.000) ve puan türü gir.'}</div>`;
  const excluded = result.excludedCount ? `<p style="font-size:12px;color:var(--text-secondary);margin:10px 0 0;">${result.excludedCount} tercih farklı/belirsiz puan türü veya yurtdışı olduğu için karşılaştırılmadı.</p>` : '';
  return `<div class="panel panel-full" id="preferenceTimeTunnelPanel">
    <div class="panel-title" style="flex-wrap:wrap;gap:10px;">
      <span>Tercih Zaman Tüneli · 2023–2026</span>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <label for="timeTunnelRankInput" style="font-size:12px;color:var(--text-secondary);">Başarı sıran</label>
        <input id="timeTunnelRankInput" class="input tabular" type="number" inputmode="numeric" min="1" max="3000000" step="1" value="${escapeHtml(rank)}" placeholder="Örn. 15000" style="width:145px;height:32px;padding:0 12px;font-weight:700;" />
        <label for="timeTunnelScoreType" style="font-size:12px;color:var(--text-secondary);">Puan türü</label>
        <select id="timeTunnelScoreType" class="input" style="height:32px;padding:0 10px;">
          <option value="" ${!type ? 'selected' : ''}>Seç</option>
          ${TUNNEL_SCORE_TYPES.map(t => `<option value="${t}" ${t===type?'selected':''}>${t}</option>`).join('')}
        </select>
        <button type="button" class="btn btn-sm" id="timeTunnelRunBtn">Simüle et</button>
      </div>
    </div>
    <p style="font-size:12.5px;color:var(--text-secondary);margin:0 0 12px;">Aynı başarı sıranla geçmiş yıllarda mevcut tercih diziliminin ilk sıralama eşiğini karşılayan bölümünü gör. Bu yalnızca geçmiş veriye dayalı bir simülasyondur; yerleşme garantisi veya gelecek tahmini değildir. Kontenjan, özel koşullar, eşit puan ve ek puanlar gerçek sonucu değiştirebilir.</p>
    <div class="sim-unlock-list" aria-live="polite">${details}</div>${excluded}
  </div>`;
}
