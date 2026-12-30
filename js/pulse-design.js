/** Optional, device-local Pulse design. No data is sent or changed by this module. */
export const DESIGN_KEY = 'tercihatlas_pulse_mode_v1';
export const normalizeDesignMode = mode => mode === 'pulse' ? 'pulse' : 'classic';
export function readDesignMode(storage=globalThis.localStorage) {
  try { return normalizeDesignMode(storage?.getItem(DESIGN_KEY)); } catch { return 'classic'; }
}
export function applyDesignMode(mode,{doc=globalThis.document,storage=globalThis.localStorage}={}) {
  const chosen=normalizeDesignMode(mode);
  try { storage?.setItem(DESIGN_KEY,chosen); } catch {}
  if(chosen==='pulse') doc?.documentElement?.setAttribute('data-atlas-design','pulse');
  else doc?.documentElement?.removeAttribute('data-atlas-design');
  doc?.querySelectorAll?.('[data-atlas-pulse-css]').forEach(link=>{link.media=chosen==='pulse'?'all':'not all';});
  return chosen;
}
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = (n,d=0) => n==null || !Number.isFinite(Number(n)) ? '—' : Number(n).toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
const numeric = n => n!==null && n!==undefined && n!=='' && Number.isFinite(Number(n));
const sum = values => values.some(numeric) ? values.filter(numeric).reduce((a,n)=>a+Number(n),0) : null;
const paths = {
  pulse:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 4v16M3 12h7"/>',
  preferences:'<path d="M4 5h16M4 12h16M4 19h16"/><circle cx="6" cy="5" r="1.3"/><circle cx="6" cy="12" r="1.3"/>',
  compare:'<rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="16" rx="2"/>',
  analysis:'<path d="M3 19V5m0 14h18M7 14l4-5 4 3 5-6"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m12 2 2 3 4-.2 1 4 3 3-3 3-1 4-4-.2-2 3-2-3-4 .2-1-4-3-3 3-3 1-4 4 .2z"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  mark:'<path d="M5 20 12 4l7 16M8 15h8"/><circle cx="12" cy="4" r="1.5" fill="currentColor"/>'
};
const icon = id => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[id]+'</svg>';
const tabs=[['pulse','Genel Bakış'],['preferences','Tercihler'],['compare','Karşılaştır'],['analysis','Analiz'],['settings','Ayarlar']];
export function pulseStats(state,estimate) {
  const type=['EA','SAY','SÖZ','DİL','TYT'].includes(state?.preferredScoreType)?state.preferredScoreType:'EA';
  const tyt=sum(Object.values(state?.myNets?.tyt||{}));
  const keys={EA:['matematik','edebiyat','tarih1','cografya1'],SAY:['matematik','fizik','kimya','biyoloji'],'SÖZ':['edebiyat','tarih1','cografya1','tarih2','cografya2','felsefe','din']};
  const ayt=type==='DİL'?(numeric(state?.myNets?.ydt)?Number(state.myNets.ydt):null):type==='TYT'?null:sum((keys[type]||[]).map(k=>state?.myNets?.ayt?.[k]));
  const rank=estimate?.[type]?.rank??null;
  const exams=(kind)=>(state?.examHistory||[]).filter(e=>e.examType===kind&&numeric(e.total)).map(e=>({...e,total:Number(e.total)})).sort((a,b)=>String(a.examDate||'').localeCompare(String(b.examDate||'')));
  const tytExams=exams('TYT'),aytExams=exams(type==='DİL'?'YDT':'AYT');
  const diff=es=>es.length>=2?es.at(-1).total-es.at(-2).total:null;
  return {type,tyt,ayt,rank,tytExams,tytDiff:diff(tytExams),aytDiff:diff(aytExams),count:state?.programs?.length||0,plan:state?.scenarios?.find(s=>s.id===state.activeScenarioId)?.name||'Ana Plan'};
}
export function renderPulseNav(tab,state,estimate){
  const s=pulseStats(state,estimate);
  const checks=[['Puan türünü seç',!!state?.preferredScoreType,'settings'],['Güncel netlerini gir',s.tyt!=null,'nets'],['Tercih listesini tamamla',s.count>=24,'preferences']];
  const done=checks.filter(x=>x[1]).length;
  return '<div class="pulse-brand"><span class="pulse-mark">'+icon('mark')+'</span><div><b>TercihAtlas</b><small>YKS 2027 çalışma alanı</small></div></div>'+
    '<button class="pulse-search" data-pulse-action="search">'+icon('search')+'<span>Program ara</span><kbd>⌘K</kbd></button>'+
    '<nav class="pulse-tabs" aria-label="Pulse navigasyon">'+tabs.map(([id,label])=>'<button type="button" data-pulse-tab="'+id+'" class="'+(tab===id?'is-active':'')+'" '+(tab===id?'aria-current="page"':'')+'>'+icon(id)+'<span>'+label+'</span></button>').join('')+'</nav>'+
    '<section class="pulse-checklist"><h3>Tercih hazırlığın</h3>'+checks.map(([label,checked,target])=>'<button type="button" data-pulse-action="'+target+'"><span class="'+(checked?'done':'')+'">'+(checked?'✓':'')+'</span>'+label+'</button>').join('')+'<div class="pulse-progress"><i style="width:'+done/3*100+'%"></i></div><small>'+done+'/3 tamamlandı</small></section>';
}
export function renderPulseHeading(tab) {
  const titles={preferences:'Tercih listem',compare:'Karşılaştırma',analysis:'Analiz merkezi',settings:'Ayarlar'};
  return '<header class="pulse-heading"><div><span class="pulse-label">TERCİHATLAS / '+esc(titles[tab]?.toLocaleUpperCase('tr-TR')||'')+'</span><h1>'+esc(titles[tab]||'')+'</h1></div><span class="pulse-mark">'+icon('mark')+'</span></header>';
}
const delta = n => n==null ? '<small>Deneme verisi</small>' : '<span class="pulse-delta '+(n<0?'negative':'')+'">'+(n>0?'+':'')+fmt(n,1)+'</span>';
const metric=(label,value,extra)=>'<div class="pulse-card pulse-metric"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong>'+extra+'</div>';
function trend(exams) {
  const es=exams.slice(-8);
  if(!es.length) return '<div class="pulse-empty">Henüz TYT denemesi yok. <button data-pulse-action="nets">Netlerini gir</button></div>';
  const min=Math.min(...es.map(e=>e.total))-2, max=Math.max(...es.map(e=>e.total))+2;
  const points=es.map((e,i)=>[es.length===1?165:8+i*314/(es.length-1),98-(e.total-min)/(max-min)*85]);
  const p=points.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' ');
  return '<div class="pulse-chart"><svg viewBox="0 0 330 112" preserveAspectRatio="none" role="img" aria-label="TYT net gelişimi"><path d="M0 10H330 M0 52H330 M0 94H330" class="pulse-gridline"/>'+(es.length>1?'<polygon points="'+points[0][0]+',104 '+p+' '+points.at(-1)[0]+',104" class="pulse-chart-area"/><polyline points="'+p+'" class="pulse-chart-line"/>':'')+points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3" class="pulse-chart-point"/>').join('')+'</svg></div><div class="pulse-axis">'+es.filter((_,i)=>i===0||i===es.length-1||es.length===3).map(e=>'<span>'+esc(/^\d{4}-\d{2}-\d{2}$/.test(e.examDate||'')?new Date(e.examDate+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short'}):e.examDate||e.examName||'Deneme')+'</span>').join('')+'</div>';
}
export function renderPulseDashboard({state,estimate,days}) {
  const s=pulseStats(state,estimate),ex=s.tytExams, programs=(state.programs||[]).slice(0,3);
  const name=state.studentName||'Öğrenci';
  return '<section class="pulse-dashboard"><header class="pulse-heading"><div><span class="pulse-label">TERCİHATLAS / GENEL BAKIŞ</span><h1>YKS kontrol merkezi</h1><p>Denemelerin, hedeflerin ve tercihlerin aynı yerde.</p></div><span class="pulse-profile">'+esc(name)+' · '+esc(s.type)+'</span><span class="pulse-mark">'+icon('mark')+'</span></header>'+
    '<div class="pulse-intro"><section class="pulse-hero"><canvas width="322" height="270" data-pulse-particles aria-hidden="true"></canvas><div><span class="pulse-label">YKS 2027 · ODAK</span><h2>Hedefine doğru ilerle.</h2><strong>'+fmt(Math.max(0,days))+' gün</strong><small>19 Haziran · Planlanan sınav tarihi</small><p>Geri sayımın, mevcut netlerin ve tercih planın.</p></div></section><div class="pulse-kpis">'+metric('TYT net',fmt(s.tyt,1),delta(s.tytDiff))+metric(s.type==='DİL'?'YDT net':'AYT net',fmt(s.ayt,1),delta(s.aytDiff))+metric(s.type+' tahmini',fmt(s.rank),'<small>Kesin sonuç değil</small>')+metric('Tercih listesi',s.count+' / 24','<small>'+esc(s.plan)+'</small>')+'</div></div>'+
    '<div class="pulse-bottom"><section class="pulse-card pulse-trend"><div class="pulse-row"><h2>TYT net gelişimi</h2><button data-pulse-tab="analysis">Analiz</button></div>'+trend(ex)+'</section><section class="pulse-card pulse-prefs"><div class="pulse-row"><h2>Tercih listem</h2><button data-pulse-tab="preferences">'+s.count+' program ›</button></div>'+(programs.length?programs.map(p=>'<button type="button" class="pulse-program" data-pulse-code="'+esc(p.code)+'"><b class="pulse-mono">'+esc(String(p.university||'Ü').replace(/[^\p{L}]/gu,'').slice(0,2).toLocaleUpperCase('tr-TR'))+'</b><span><b>'+esc(p.university)+'</b><small>'+esc(p.department)+'</small></span><strong>'+fmt(p.latestRank)+'<small>'+esc(p.latestYear||'')+' sıra</small></strong></button>').join(''):'<div class="pulse-empty">Henüz tercih eklenmedi. <button data-pulse-action="search">Program ara</button></div>')+'</section></div><p class="pulse-foot">YÖK Atlas verileri çevrimdışı kullanılabilir. Parçacık görseli dekoratiftir; yapay zekâ servisi değildir.</p></section>';
}
export function renderPulsePreferenceMetrics(state,estimate){
  const s=pulseStats(state,estimate);
  return '<div class="pulse-card pulse-strip">'+[['TYT net',fmt(s.tyt,1)],[s.type==='DİL'?'YDT net':'AYT net',fmt(s.ayt,1)],[s.type+' tahmini',fmt(s.rank)]].map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>';
}
let frame=0;
export function stopPulseParticles(){if(frame)cancelAnimationFrame(frame);frame=0;}
export function mountPulseParticles(root) {
  stopPulseParticles(); const c=root?.querySelector('[data-pulse-particles]');if(!c)return;
  const ctx=c.getContext('2d');if(!ctx)return;
  const w=c.width,h=c.height,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed=62718;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const points=[];for(let i=0;i<2600;i++){const a=rnd()*Math.PI*2,b=Math.acos(2*rnd()-1),z=Math.cos(b),x=Math.sin(b)*Math.cos(a),y=Math.sin(b)*Math.sin(a);let sx=w*.52+x*w*.255,sy=h*.36+y*h*.30;const shoulder=rnd()<.36;if(shoulder){const q=rnd()*2-1;const wave=Math.sqrt(Math.max(0,1-q*q));sx=w*.52+q*w*.45;sy=h*.55+wave*h*.12+rnd()*h*.26;if(rnd()>.70&&Math.abs(q)>.90)continue;}else if(y>.78&&Math.abs(x)>.36)continue;const edge=shoulder?(.25+rnd()*.5):Math.pow(Math.abs(z),1.3);points.push({x:sx,y:sy,phase:rnd()*6.28,s:rnd()*.9+.23,a:.14+rnd()*.46*(1-edge*.75)});}
  const start=performance.now();let last=0;
  function draw(t){if(!c.isConnected)return;if(document.hidden){frame=requestAnimationFrame(draw);return;}if(!last||t-last>=33){last=t;const e=(t-start)*.001;ctx.clearRect(0,0,w,h);const g=ctx.createRadialGradient(w*.52,h*.38,0,w*.52,h*.38,w*.49);g.addColorStop(0,'rgba(90,160,255,.17)');g.addColorStop(1,'rgba(90,160,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);for(const p of points){ctx.fillStyle='rgba(193,222,255,'+p.a+')';ctx.beginPath();ctx.arc(p.x+(reduced?0:Math.sin(p.phase+e*.7)*1.2),p.y+(reduced?0:Math.cos(p.phase+e*.5)),p.s,0,6.283);ctx.fill();}}if(!reduced)frame=requestAnimationFrame(draw);}
  draw(start);
}
