/** Local iPad exam master-detail workspace. Existing progression controls remain unchanged. */
import { escapeHtml, formatNet, TYT_FIELDS, getAytFieldsForScoreType } from './utils.js?v=199';

const e=escapeHtml;
const examType=ex=>String(ex.examType||'').toUpperCase();
const examName=ex=>String(ex.examName||'İsimsiz deneme');
const examDate=ex=>String(ex.examDate||ex.importedAt?.slice(0,10)||ex.addedAt?.slice(0,10)||'Tarih yok');
const finite=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v));
const net=v=>finite(v)?formatNet(v):'—';
const number=v=>Number(v).toLocaleString('tr-TR');
const signed=v=>v>0?'+'+formatNet(v):formatNet(v);
const safeLabel=v=>e(String(v));
const AYT_FIELDS=[...new Map(['SAY','EA','SÖZ'].flatMap(getAytFieldsForScoreType).map(f=>[f.key,f])).values()];
function subjectRows(ex){
  const type=examType(ex);const src=type==='TYT'?ex.tyt:type==='AYT'?ex.ayt:null;
  if(type==='YDT'||type==='DİL'||type==='DIL'){const v=typeof ex.ydt==='object'?ex.ydt?.net:ex.ydt;return finite(v)?[{label:'Yabancı Dil',max:80,value:Number(v)}]:[];}
  if(!src)return [];
  return (type==='TYT'?TYT_FIELDS:AYT_FIELDS).filter(f=>finite(src[f.key])).map(f=>({label:f.label.replace(/^(TYT|AYT) /,''),max:f.max,value:Number(src[f.key])}));
}
function getRows(exams){
  const used=new Set();
  return (Array.isArray(exams)?exams:[]).flatMap((ex,index)=> {
    if(!ex||typeof ex!=='object')return [];
    let key=ex.id!=null&&String(ex.id)!==''?'id:'+String(ex.id):'index:'+index;
    if(used.has(key))key+=':'+index;
    used.add(key);return [{ex,index,key}];
  });
}
const validFilter=f=>['ALL','TYT','AYT'].includes(f)?f:'ALL';
const visible=(rows,f)=>rows.filter(r=>f==='ALL'||examType(r.ex)===f);
const filterButtons=(f)=>['ALL','TYT','AYT'].map(v=>'<button type="button" class="ipad-ex-filter'+(v===f?' active':'')+'" data-ipad-ex-filter="'+v+'" aria-pressed="'+(v===f)+'">'+(v==='ALL'?'Tümü':v)+'</button>').join('');
function listHtml(rows,selected){
  return rows.length?rows.map(r=>{
    const x=r.ex,active=r.key===selected?.key;
    return '<button type="button" class="ipad-ex-row'+(active?' active':'')+'" data-ipad-exam-key="'+e(r.key)+'" aria-pressed="'+active+'"><span class="ipad-ex-badge '+(examType(x)==='TYT'?'is-tyt':'is-ayt')+'">'+e(examType(x)||'Sınav')+'</span><span class="ipad-ex-rowcopy"><strong>'+e(examName(x))+'</strong><small>'+e(examDate(x))+'</small></span><span class="ipad-ex-rownet tabular">'+net(x.total)+'<small>net</small></span></button>';
  }).join(''):'<div class="ipad-ex-empty">Bu türde kayıtlı deneme yok.</div>';
}
function dateStamp(ex){const s=String(ex.examDate||'');let m=s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);if(m){const d=new Date(+m[3],+m[2]-1,+m[1]);if(d.getFullYear()===+m[3]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[1])return +d;}m=s.match(/^\d{4}-\d{2}-\d{2}/);if(m&&Number.isFinite(Date.parse(s)))return Date.parse(s);for(const v of [ex.importedAt,ex.addedAt]){const p=Date.parse(v||'');if(Number.isFinite(p))return p;}return null;}
function sameTypeSeries(rows,row){
  const series=rows.filter(r=>examType(r.ex)===examType(row.ex)&&finite(r.ex.total)).map(r=>({...r,stamp:dateStamp(r.ex)}));
  const chronological=series.every(r=>r.stamp!==null);
  return {series:chronological?series.sort((a,b)=>a.stamp-b.stamp||b.index-a.index):series.reverse(),chronological};
}
function trendHtml(rows,row){
  const {series,chronological}=sameTypeSeries(rows,row);
  if(series.length<2)return '<div class="ipad-ex-empty">Gelişim grafiği için iki '+e(examType(row.ex))+' denemesi gerekli.</div>';
  const vals=series.map(r=>Number(r.ex.total));let lo=Math.min(...vals),hi=Math.max(...vals);if(hi===lo){lo-=1;hi+=1;}const pad=Math.max(1,(hi-lo)*.12);lo-=pad;hi+=pad;
  const W=600,H=150,l=24,r=24,t=22,b=22;
  const points=series.map((x,i)=>({x:l+(W-l-r)*i/(series.length-1),y:t+(H-t-b)*(hi-Number(x.ex.total))/(hi-lo),row:x}));
  const path=points.map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' ');
  const picked=points.find(p=>p.row.key===row.key);const chosen=picked?'<circle cx="'+picked.x.toFixed(2)+'" cy="'+picked.y.toFixed(2)+'" r="10" fill="var(--accent)" opacity=".13"/><circle cx="'+picked.x.toFixed(2)+'" cy="'+picked.y.toFixed(2)+'" r="5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>':'';
  return '<div class="ipad-ex-trend-meta"><span>'+series.length+' kayıt · '+(chronological?'tarih sırasıyla':'kayıt sırasıyla')+'</span><strong>En iyi '+net(Math.max(...vals))+' net</strong></div><svg class="ipad-ex-chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+e(examType(row.ex)+' toplam net gelişimi, seçili deneme '+examName(row.ex))+'"><path d="M24 75 H576 M24 128 H576 M24 22 H576" stroke="var(--separator-subtle)" stroke-dasharray="4 5" fill="none"/><path d="'+path+'" stroke="var(--accent)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'+points.map(p=>'<circle cx="'+p.x.toFixed(2)+'" cy="'+p.y.toFixed(2)+'" r="2.5" fill="var(--accent)" opacity=".5"/>').join('')+chosen+'</svg><div class="ipad-ex-chartdates"><span>'+e(examDate(series[0].ex))+'</span><span>'+e(examDate(series.at(-1).ex))+'</span></div>';
}
function tile(label,value){return '<div class="ipad-ex-metric"><span>'+e(label)+'</span><strong>'+value+'</strong></div>';}
function detailHtml(rows,row,actions={}){
  if(!row)return '<div class="ipad-ex-empty"><strong>Deneme seçilmedi</strong><p>Deneme eklediğinde burada netlerin ve grafiklerin görünecek.</p></div>';
  const x=row.ex,entries=subjectRows(x);const {series}=sameTypeSeries(rows,row),i=series.findIndex(y=>y.key===row.key),prev=i>0?series[i-1]:null;const delta=prev?Number(x.total)-Number(prev.ex.total):null;
  const rank=finite(x.institutionRank)&&Number(x.institutionRank)>0?'#'+number(x.institutionRank)+(finite(x.totalParticipants)&&Number(x.totalParticipants)>0?' / '+number(x.totalParticipants):''):'—';
  const tone=delta===null?'':delta>0?'net-delta-pos':delta<0?'net-delta-neg':'';
  const buttons=[actions.onApply&&entries.length?'<button type="button" class="btn btn-soft" data-ipad-ex-action="apply">Netleri Aktif Et</button>':'',actions.onEdit?'<button type="button" class="btn" data-ipad-ex-action="edit">Düzenle</button>':''].join('');
  return '<header class="ipad-ex-title"><div><span class="ipad-ex-eyebrow">'+e(examType(x)||'DENEME')+' · '+e(examDate(x))+'</span><h2>'+e(examName(x))+'</h2><p>Seçili denemenin gerçek kayıtları</p></div>'+(buttons?'<div class="ipad-ex-actions">'+buttons+'</div>':'')+'</header><div class="ipad-ex-metrics tabular">'+tile('Toplam net',net(x.total))+tile('Kurum sırası',e(rank))+tile('Önceki aynı tür',delta===null?'—':'<span class="'+tone+'">'+signed(delta)+' net</span>')+'</div><div class="ipad-ex-card"><h3>Ders netleri</h3><p>'+ (entries.length?'Kayıtlı dersler · azami soru sayısına göre':'Bu denemenin ders kırılımı kaydedilmemiş.')+'</p>'+(entries.length?'<div class="ipad-ex-subjects">'+entries.map(s=>'<div class="ipad-ex-subject"><div><span>'+e(s.label)+'</span><strong class="tabular '+(s.value<0?'net-delta-neg':'')+'">'+net(s.value)+' <small>/ '+s.max+'</small></strong></div><span class="ipad-ex-track"><i style="width:'+Math.min(100,Math.max(0,s.value/s.max*100)).toFixed(1)+'%"></i></span></div>').join('')+'</div>':'')+'</div><div class="ipad-ex-card"><h3>'+e(examType(x))+' gelişim çizgisi</h3><p>Seçili deneme vurgu ile işaretlenir.</p>'+trendHtml(rows,row)+'</div>';
}
function workspaceState(rows,opts){
  const filterType=validFilter(opts.filterType);
  const shown=visible(rows,filterType);
  const selected=shown.find(r=>r.key===opts.selectedKey)||shown[0]||null;
  return {filterType,shown,selected};
}
export function renderIpadExamWorkspace(exams,opts={}){
  const rows=getRows(exams),s=workspaceState(rows,opts);
  return '<section class="ipad-ex-workspace panel-full" aria-label="iPad deneme çalışma alanı"><aside class="ipad-ex-sidebar"><div class="ipad-ex-listhead"><div><strong>Deneme geçmişi</strong><small>'+rows.length+' kayıt</small></div><span class="ipad-ex-count" data-ipad-ex-count>'+s.shown.length+'</span></div><div class="ipad-ex-filters" role="group" aria-label="Deneme türü">'+filterButtons(s.filterType)+'</div><div class="ipad-ex-rows" data-ipad-ex-rows aria-label="Deneme listesi">'+listHtml(s.shown,s.selected)+'</div></aside><article class="ipad-ex-inspector" data-ipad-ex-inspector aria-label="Seçili deneme">'+detailHtml(rows,s.selected,opts)+'</article></section>';
}
export function bindIpadExamWorkspace(root,exams,opts={}){
  const workspace=root?.querySelector?.('.ipad-ex-workspace');if(!workspace||workspace.dataset.ipadExBound)return;
  workspace.dataset.ipadExBound='1';const rows=getRows(exams);let cur=workspaceState(rows,{...opts,selectedKey:opts.selectedKey??workspace.querySelector('[data-ipad-exam-key][aria-pressed="true"]')?.dataset.ipadExamKey,filterType:opts.filterType??workspace.querySelector('[data-ipad-ex-filter][aria-pressed="true"]')?.dataset.ipadExFilter});
  const list=workspace.querySelector('[data-ipad-ex-rows]'),inspector=workspace.querySelector('[data-ipad-ex-inspector]'),count=workspace.querySelector('[data-ipad-ex-count]');
  const paint=(next,focusKey)=>{
    cur=next;const scroll=list.scrollTop;
    list.innerHTML=listHtml(cur.shown,cur.selected);list.scrollTop=scroll;
    inspector.innerHTML=detailHtml(rows,cur.selected,opts);count.textContent=String(cur.shown.length);
    workspace.querySelectorAll('[data-ipad-ex-filter]').forEach(b=>{const a=b.dataset.ipadExFilter===cur.filterType;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a));});
    if(focusKey){const btn=[...list.querySelectorAll('[data-ipad-exam-key]')].find(b=>b.dataset.ipadExamKey===focusKey);btn?.focus({preventScroll:true});}
    opts.onStateChange?.({selectedKey:cur.selected?.key??null,filterType:cur.filterType});
  };
  // Actions are provided only in the actual app binding.
  inspector.innerHTML=detailHtml(rows,cur.selected,opts);
  workspace.addEventListener('click',event=>{
    const filter=event.target.closest?.('[data-ipad-ex-filter]');
    if(filter){if(filter.dataset.ipadExFilter===cur.filterType)return;paint(workspaceState(rows,{filterType:filter.dataset.ipadExFilter,selectedKey:cur.selected?.key}));opts.playHapticFn?.('step');return;}
    const selection=event.target.closest?.('[data-ipad-exam-key]');
    if(selection){if(cur.selected?.key===selection.dataset.ipadExamKey)return;paint(workspaceState(rows,{filterType:cur.filterType,selectedKey:selection.dataset.ipadExamKey}),selection.dataset.ipadExamKey);opts.playHapticFn?.('step');return;}
    const action=event.target.closest?.('[data-ipad-ex-action]');
    if(action&&cur.selected){if(action.dataset.ipadExAction==='apply')opts.onApply?.(cur.selected.index);if(action.dataset.ipadExAction==='edit')opts.onEdit?.(cur.selected.index);}
  });
}
