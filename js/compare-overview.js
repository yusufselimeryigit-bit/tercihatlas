/** A compact, descriptive comparison of real program data, not a placement recommendation. */
import {escapeHtml,formatRank,formatNet,formatDiplomaFromObp} from './utils.js?v=199';
const finite = (v,min=0) => v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=min?Number(v):null;
const positive = v => finite(v,1);
function yearFor(p) {
  const actual = (p.history||[]).filter(h=>positive(h?.rank)!==null&&positive(h?.year)!==null).map(h=>Number(h.year));
  return positive(p.latestYear)??(actual.length?Math.max(...actual):null);
}
export function comparisonScope(programs) {
  const types=new Set(programs.map(p=>String(p.scoreType||'')));
  const years=new Set(programs.map(yearFor));
  return programs.length>=2&&types.size===1&&!types.has('')&&years.size===1&&!years.has(null);
}
const fmtBudget = v => v==null?'—':v>=1_000_000?(v/1_000_000).toLocaleString('tr-TR',{maximumFractionDigits:2})+' mn ₺':Math.round(v).toLocaleString('tr-TR')+' ₺';
export function buildComparisonOverview(programs,{netsByCode=new Map(),budgetTotals=new Map(),staffTotals=new Map()}={}) {
  const comparable=comparisonScope(programs);
  const items=programs.map(p=>({p,year:yearFor(p),rank:positive(p.latestRank),net:netsByCode.get(p.code)||null,budget:positive(budgetTotals.get(p.code)),staff:positive(staffTotals.get(p.code))}));
  const insights=[];
  function insight(key,ascending,label,format,valid=true) {
    if(!valid||items.length<2||items.some(x=>x[key]===null))return;
    const sorted=[...items].sort((a,b)=>ascending?a[key]-b[key]:b[key]-a[key]);
    const first=sorted[0],second=sorted[1];
    if(first[key]===second[key])return; // tied leader: avoid misleading one-winner badges
    const diff=Math.abs(first[key]-second[key]);
    insights.push({key,code:first.p.code,label,value:format(first[key]),difference:format(diff),name:first.p.university,department:first.p.department});
  }
  insight('rank',true,'Daha seçici',v=>formatRank(v)+' sıra',comparable);
  insight('budget',true,'Düşük tahmini bütçe',fmtBudget);
  insight('staff',false,'Daha geniş kadro',v=>formatRank(v)+' kişi');
  return {items,insights,comparable};
}
const shortName = value => String(value||'').replace(/\s+ÜNİVERSİTESİ$/i,'').trim();
const metric = (label,val,extra='') => '<div class="co-metric"><span>'+escapeHtml(label)+'</span><strong class="tabular">'+escapeHtml(val)+'</strong>'+extra+'</div>';
export function renderCompareOverview(programs, options={}) {
  if(programs.length<2)return '';
  const {items,insights,comparable}=buildComparisonOverview(programs,options);
  const avatar=options.renderAvatar||(()=> '');
  const badge=(item,key)=>insights.some(i=>i.key===key&&i.code===item.p.code)?'<span class="co-leading">✓</span>':'';
  const hasBudget=items.some(i=>i.budget!==null);
  const tiles=items.map(item=>{
    const p=item.p,n=item.net;
    const second=p.scoreType==='DİL'?'YDT':'AYT';
    const rank=item.rank==null?'—':formatRank(item.rank);
    const budget=item.budget===null?'—':fmtBudget(item.budget);
    const rankLabel=item.year?item.year+' taban sırası':'Taban sırası';
    return '<article class="co-program"><div class="co-program-head">'+avatar(p)+'<div class="co-program-title"><strong>'+escapeHtml(p.department)+'</strong><small>'+escapeHtml(p.university)+'</small></div></div>'+
      '<div class="co-rank"><div><span>'+escapeHtml(rankLabel)+'</span><strong class="tabular">'+rank+'</strong></div><span class="co-type">'+escapeHtml(p.scoreType||'—')+'</span>'+badge(item,'rank')+'</div>'+
      '<div class="co-net-label">'+(n?escapeHtml(n.year||'')+' '+(n.estimated?'tahmini netler':'son yerleşen'):'Son yerleşen')+'</div>'+
      '<div class="co-net-grid">'+metric('TYT',formatNet(n?.tytTotal))+metric(second,formatNet(p.scoreType==='DİL'?n?.ydt:n?.aytTotal))+metric('Diploma',formatDiplomaFromObp(n?.obp))+'</div>'+
      '<div class="co-facts">'+(hasBudget?metric('Tahmini bütçe',budget,badge(item,'budget')):metric('Kontenjan',positive(p.quota)===null?'—':formatRank(p.quota)))+metric('Kadro',item.staff==null?'—':formatRank(item.staff),badge(item,'staff'))+'</div></article>';
  }).join('');
  const differences=insights.map(i=>'<div class="co-insight"><div><span class="co-insight-label">'+escapeHtml(i.label)+'</span><strong>'+escapeHtml(shortName(i.name))+' · '+escapeHtml(i.department)+'</strong><small>'+escapeHtml(i.value)+'</small></div><span class="co-gap tabular">'+escapeHtml(i.difference)+' fark</span></div>').join('');
  return '<section class="co-overview" aria-label="Karşılaştırma özeti"><div class="co-heading"><div><h2>Karşılaştırma özeti</h2><p>Seçili bölümlerin temel farkları</p></div><span class="pill co-count">'+items.length+' bölüm</span></div><div class="co-grid" data-count="'+items.length+'">'+tiles+'</div>'+
    (differences?'<div class="co-insights"><span class="co-insights-title">ÖNE ÇIKAN FARKLAR</span>'+differences+'</div>':'')+
    '<p class="co-foot">'+(!comparable?'Farklı puan türü/yıl sıralamaları doğrudan kıyaslanmaz. ':'')+'✓ yalnızca ilgili ölçütte öne çıkan değeri gösterir; genel başarı garantisi değildir. Farklar en yakın seçenekle hesaplanır. '+(hasBudget?'Bütçe tahminidir.':'')+'</p></section>';
}
