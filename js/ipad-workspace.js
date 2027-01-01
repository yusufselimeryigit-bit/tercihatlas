/** Native iPad two-pane preference workspace. Reuses Classic app tokens and real offline records. */
import { escapeHtml, formatRank, formatScore, formatNet, formatDiplomaFromObp, TYT_FIELDS, getAytFieldsForScoreType, RISK_META } from './utils.js?v=199';
import { renderDetailTrendChart } from './charts.js?v=72';
import { computeCardReadiness, renderReadinessBarHtml, renderProsConsBalanceHtml } from './apple-redesign.js?v=199';

export function isIpadDevice(nav = navigator) {
  // iPadOS can report either iPad or desktop-class Macintosh user agent.
  if (/iPhone|iPod/i.test(nav.userAgent || '')) return false;
  return /iPad/i.test(nav.userAgent || '') || (/Macintosh|MacIntel/i.test([nav.userAgent, nav.platform].join(' ')) && Number(nav.maxTouchPoints) > 1);
}
const e = escapeHtml;
const val = v => v == null || v === '' ? '—' : e(v);
const risk = p => RISK_META[p.risk] || RISK_META.hedef;
const rankYear = p => p.latestYear || [...(p.history || [])].filter(h => h.rank != null && Number(h.rank) === Number(p.latestRank)).sort((a,b)=>Number(b.year)-Number(a.year))[0]?.year;
const tile = (label,value) => `<div class="ipad-md-metric"><small>${e(label)}</small><strong>${value}</strong></div>`;
const netSubject = (label,value) => `<span><small>${e(label)}</small><strong>${formatNet(value)}</strong></span>`;

export function renderIpadWorkspace(programs, activeCode, opts) {
  const p = programs.find(item => item.code === activeCode) || programs[0];
  if (!p) return '';
  const { myNets, est, compareCodes, compute2027Projection, compareWithMyNets, isProgramCurrentlyReachable, getNets, renderAvatar, netYear } = opts;
  const nets = getNets(p) || [];
  const n = nets.find(item => String(item.year) === String(netYear)) || nets[0] || null;
  const proj = compute2027Projection(p);
  const gap = compareWithMyNets({...p,nets},myNets);
  const readiness = computeCardReadiness(p,{myNets,est,gap,isReachable:isProgramCurrentlyReachable(p,est)});
  const compared = (compareCodes || []).includes(p.code);
  const history = [...(p.history || [])].sort((a,b)=>Number(a.year)-Number(b.year));
  const dil = String(p.scoreType).toLocaleUpperCase('tr') === 'DİL' || String(p.scoreType).toUpperCase() === 'DIL';
  const aytFields = getAytFieldsForScoreType(p.scoreType);
  const hasAyt = dil || aytFields.length > 0;
  return `<section class="master-detail-shell ipad-md" id="programList" aria-label="iPad bölünmüş tercih ekranı">
    <aside class="md-sidebar md-list-pane ipad-md-sidebar" aria-label="Tercih listesi">
      <div class="ipad-md-listhead"><div><strong>Tercih listem</strong><small>${programs.length} bölüm</small></div><span class="ipad-md-count">${programs.length}</span></div>
      <div class="ipad-md-listrows">${programs.map(item => {
        const active = item.code === p.code;
        return `<button class="md-row ipad-md-row ${active?'active':''}" type="button" data-md-select="${e(item.code)}" data-code="${e(item.code)}" aria-pressed="${active}">
          <span class="ipad-md-order">#${String(item._order).padStart(2,'0')}</span>
          <span class="ipad-md-avatar">${renderAvatar(item)}</span>
          <span class="ipad-md-rowcopy"><strong>${e(item.department)}</strong><small>${e(item.university)}</small><span class="ipad-md-rowmeta"><b class="tabular">${formatRank(item.latestRank)}</b><span>${[rankYear(item),item.scoreType].filter(Boolean).map(e).join(' · ')}</span></span></span>
          <span class="md-row-dot risk-${e(item.risk || 'hedef')}" aria-label="${e(risk(item).label)}" title="${e(risk(item).label)}"></span>
        </button>`;
      }).join('')}</div>
    </aside>
    <article class="md-inspector ipad-md-inspector" aria-label="Seçili bölüm">
      <header class="ipad-md-head">
        <div class="ipad-md-titleline"><span class="ipad-md-hero-avatar">${renderAvatar(p)}</span><div><div class="ipad-md-caption"><span>#${String(p._order).padStart(2,'0')}</span><span class="pill pill-risk-${e(p.risk || 'hedef')}">${e(risk(p).label)}</span></div><h2>${e(p.department)}</h2><p>${e(p.university)}</p><small>${[p.city,p.scoreType,p.language,p.scholarship].filter(Boolean).map(e).join(' · ')}</small></div></div>
        <div class="ipad-md-actions">
          <button class="btn btn-primary" type="button" data-md-open-drawer="${e(p.code)}">Tam detay</button>
          <button class="btn ${compared?'btn-soft':''}" type="button" data-md-compare="${e(p.code)}" aria-pressed="${compared}">${compared?'✓ Kıyaslanıyor':'+ Kıyasla'}</button>
          <button class="btn" type="button" data-md-split="${e(p.code)}">Yan yana kıyasla</button>
        </div>
      </header>
      <div class="ipad-md-metrics tabular">
        ${tile(rankYear(p) ? rankYear(p)+' sıralama':'Taban sıralama',formatRank(p.latestRank))}
        ${tile('2027 tahmini',proj ? formatRank(proj.low)+'–'+formatRank(proj.high) : '—')}
        ${tile('Taban puan',formatScore(p.latestScore))}
        ${tile('Kontenjan',val(p.quota))}
      </div>
      <div class="ipad-md-data">
        <section class="ipad-md-panel ipad-md-trend"><h3>Sıralama geçmişi</h3><p>Yıllara göre taban sıralama</p>${renderDetailTrendChart(history,'rank')}</section>
        <section class="ipad-md-panel ipad-md-net">
          <div class="ipad-md-panelhead"><div><h3>Son yerleşenin netleri</h3><p>YÖK Atlas · gerçek geçmiş yıl verileri</p></div>
          ${nets.length ? `<label class="ipad-md-year"><span class="sr-only">Net yılı</span><select aria-label="Net yılı" data-md-net-year>${nets.map(item=>`<option value="${e(item.year)}"${item===n?' selected':''}>${e(item.year)}</option>`).join('')}</select></label>` : ''}</div>
          ${n ? `<div class="ipad-md-nettotals tabular">${tile('TYT',formatNet(n.tytTotal))}${hasAyt?tile(dil?'YDT':'AYT',formatNet(dil?n.ydt:n.aytTotal)):''}${tile('Diploma',formatDiplomaFromObp(n.obp))}</div>
            <div class="ipad-md-subjects tabular">${TYT_FIELDS.map(f=>netSubject(f.label,n.tyt?.[f.key])).join('')}${dil?netSubject('YDT Yabancı Dil',n.ydt):aytFields.map(f=>netSubject(f.label,n.ayt?.[f.key])).join('')}</div>` : '<div class="chart-empty">Bu bölüm için net verisi bulunamadı.</div>'}
        </section>
      </div>
      <details class="ipad-md-more"><summary>Hedef uyumu ve kişisel notlar</summary>
        ${renderReadinessBarHtml(readiness)}
        ${renderProsConsBalanceHtml(p)}
        ${p.notes ? `<p class="ipad-md-notes">${e(p.notes)}</p>` : ''}
      </details>
    </article>
  </section>`;
}
