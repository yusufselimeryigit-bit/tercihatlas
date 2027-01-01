/* Optional, local-only Classic home overview. No state writes or requests. */
import { escapeHtml, formatRank, formatNet } from './utils.js';

const e = escapeHtml;
const integer = value => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)) ? Number(value) : null;
const examTimestamp = (exam, parseExamDate) => {
  const candidate = parseExamDate?.(exam);
  if (Number.isFinite(candidate) && candidate > 0) return candidate;
  const d = Date.parse(exam?.importedAt || exam?.addedAt || '');
  return Number.isFinite(d) ? d : 0;
};

export function getClassicHomeSummary(state, {daysToYks, parseExamDate} = {}) {
  const exams = (state?.examHistory || []).filter(exam => exam && typeof exam === 'object');
  // Read in chronological order regardless of the user's manual list ordering.
  const latest = exams.map((exam, index) => ({exam,index,ts:examTimestamp(exam, parseExamDate)}))
    .sort((a,b)=>b.ts-a.ts || a.index-b.index)[0]?.exam || null;
  const first = state?.programs?.[0] || null;
  const rank = integer(state?.targetRank);
  return {
    days: integer(daysToYks),
    rank: rank && rank > 0 ? rank : null,
    first,
    latest,
    latestNet: integer(latest?.total),
  };
}

export function renderClassicHomeSummary(state, opts={}) {
  if (opts.readOnlyShare) return '';
  const { days,rank,first,latest,latestNet } = getClassicHomeSummary(state, opts);
  const countdown = days === null ? '—' : days > 0 ? formatRank(Math.ceil(days)) : days === 0 ? 'Bugün' : 'Tamamlandı';
  const firstLabel = first ? [first.department, first.university].filter(Boolean).join(' · ') : '';
  const examType = latest?.examType ? String(latest.examType) : '';
  const examDescription = latest ? [latest.examName,latest.examDate].filter(Boolean).join(' · ') : 'Henüz deneme eklenmedi';
  return `<section class="ta-home-summary" aria-label="YKS 2027 kişisel özet">
    <div class="ta-home-summary-head"><strong>YKS 2027</strong><span>Özet</span></div>
    <div class="ta-home-summary-grid">
      <button type="button" data-home-countdown class="ta-home-summary-stat ta-home-summary-countdown" aria-label="YKS geri sayımı ve sınav sayacı">
        <span class="ta-home-summary-label">Sınava kalan</span>
        <div class="ta-home-summary-number">${e(countdown)} ${days > 0 ? '<small>gün</small>' : ''}</div>
        <span class="ta-home-summary-detail">19 Haziran</span>
      </button>
      <div class="ta-home-summary-stat ta-home-summary-target">
        <span class="ta-home-summary-label">Hedef sıralama</span>
        <div class="ta-home-summary-number">${rank === null ? '—' : e(formatRank(rank))}</div>
        <span class="ta-home-summary-detail">${rank === null ? 'Hedef girilmedi' : 'Başarı sırası'}</span>
      </div>
      <div class="ta-home-summary-stat ta-home-summary-exam">
        <span class="ta-home-summary-label">Son deneme${examType?' · '+e(examType):''}</span>
        <div class="ta-home-summary-number">${latestNet === null ? '—' : e(formatNet(latestNet))} ${latestNet === null?'':'<small>net</small>'}</div>
        <span class="ta-home-summary-detail" title="${e(examDescription)}">${e(examDescription || 'Deneme kaydı')}</span>
      </div>
    </div>
    ${firstLabel ? `<div class="ta-home-summary-preference" title="${e(firstLabel)}"><span>1. tercih</span><strong>${e(firstLabel)}</strong></div>` : ''}
  </section>`;
}
