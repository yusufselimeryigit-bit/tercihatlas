/** Compact year-aligned history for classic preference cards. No interpolated values. */
import {escapeHtml,formatRank} from './utils.js?v=198';
export function cardHistoryYears(history,latestYear=2026) {
  const end = Number(latestYear);
  const years=Array.from({length:4},(_,i)=>(Number.isInteger(end)&&end>=2000&&end<=2100?end:2026)-3+i);
  const byYear=new Map((history||[]).filter(h=>h&&Number.isInteger(Number(h.year))).map(h=>[Number(h.year),h]));
  return years.map(year=>{
    const raw=byYear.get(year)?.rank;
    const rank=raw!==null&&raw!==undefined&&raw!==''&&Number.isFinite(Number(raw))&&Number(raw)>0?Number(raw):null;
    return {year,rank};
  });
}
export function renderPreferenceCardHistory(history,latestYear=2026) {
  const points=cardHistoryYears(history,latestYear);
  const valid=points.filter(p=>p.rank!==null);
  if(!valid.length)return '<div class="pc-history-empty">Geçmiş sıralama verisi bulunmuyor</div>';
  const ranks=valid.map(p=>p.rank),low=Math.min(...ranks),high=Math.max(...ranks),span=high-low;
  const first=valid[0].rank,last=valid.at(-1).rank;
  const tone=last<first?'var(--accent)':last>first?'var(--green)':'var(--text-tertiary)';
  const coords=points.map((p,i)=>p.rank===null?null:{x:40+i*80,y:span?7+(p.rank-low)/span*33:23.5});
  // Missing years are gaps rather than invented points or slopes.
  const paths=[];let path='';
  for(const p of coords){if(!p){if(path)paths.push(path);path='';continue;}path+=(path?' L':'M')+p.x+' '+p.y.toFixed(1);}
  if(path)paths.push(path);
  const description=points.map(p=>p.year+': '+(p.rank===null?'veri yok':formatRank(p.rank))).join('; ');
  return '<div class="pc-history-plot"><svg viewBox="0 0 320 48" preserveAspectRatio="none" role="img" aria-label="'+escapeHtml(description)+'"><path d="M0 7H320 M0 24H320 M0 41H320" class="pc-chart-guide"/>'+paths.map(d=>'<path d="'+d+'" fill="none" stroke="'+tone+'" class="pc-chart-stroke"/>').join('')+coords.map((p,i)=>p?'<circle cx="'+p.x+'" cy="'+p.y.toFixed(1)+'" r="'+(i===3?'3.6':'2.6')+'" fill="'+tone+'" class="pc-chart-point"/>':'').join('')+'</svg></div><div class="pc-history-years">'+points.map((p,i)=>'<div class="'+(i===3?'is-latest':'')+'"><span>'+p.year+'</span><strong>'+escapeHtml(p.rank===null?'—':formatRank(p.rank))+'</strong></div>').join('')+'</div>';
}
