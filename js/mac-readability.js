// Device-local Mac typography preference; no iPhone/iPad or cloud data changes.
const root=document.documentElement;
const controls=document.getElementById('macReadingControls');
const levels=[.88,1,1.12,1.24];
const names=['Orta','Büyük','Daha büyük','En büyük'];
let level=1;
function start(){
  if (!root.classList.contains('ta-mac-device') || !controls) return false;
  if (controls.dataset.ready) return true;
  controls.dataset.ready='1';
  try { const stored=localStorage.getItem('ta_mac_reading_level');if(stored!==null&&/^[0-3]$/.test(stored))level=Number(stored); } catch{}
  const minus=controls.querySelector('[data-readability="minus"]'),plus=controls.querySelector('[data-readability="plus"]'),out=controls.querySelector('output');
  function apply(){
    root.style.setProperty('--mac-type-scale',String(levels[level]));
    out.textContent=names[level];
    minus.disabled=level===0;plus.disabled=level===levels.length-1;
    try{localStorage.setItem('ta_mac_reading_level',String(level))}catch{}
    requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  }
  function step(delta){level=Math.max(0,Math.min(levels.length-1,level+delta));apply();}
  minus.addEventListener('click',()=>step(-1));plus.addEventListener('click',()=>step(1));
  document.addEventListener('keydown',event=>{
    if(!event.metaKey||event.altKey||event.ctrlKey||/INPUT|TEXTAREA|SELECT/.test(event.target?.tagName||'')||event.target?.isContentEditable)return;
    if(['+','=','-','0'].includes(event.key)){
      event.preventDefault();
      if(event.key==='0'){level=1;apply();}else step(event.key==='-'?-1:1);
    }
  });
  apply();return true;
}
if(!start()){
  const observer=new MutationObserver(()=>{if(start())observer.disconnect()});
  observer.observe(root,{attributes:true,attributeFilter:['class']});
}
