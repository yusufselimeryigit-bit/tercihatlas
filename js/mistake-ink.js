/** Local, vector-based ink layer. Photo pixels are never overwritten. */
const COLORS = ['#0f172a','#007aff','#e11d48','#16803c','#e69b10'];
const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
const goodPoint = p => p && [p.x,p.y,p.p].every(Number.isFinite);
export function sanitizeInk(strokes) {
  if (!Array.isArray(strokes)) return [];
  let count=0;
  return strokes.slice(0,400).flatMap(s=>{
    if(!s || !['pen','eraser'].includes(s.tool) || !Array.isArray(s.points))return [];
    const pts=s.points.slice(0,2000).filter(goodPoint).slice(0,Math.max(0,100000-count)).map(p=>({x:clamp(p.x,0,1),y:clamp(p.y,0,1),p:clamp(p.p,0,1)}));
    count+=pts.length;
    return pts.length?[{tool:s.tool,color:COLORS.includes(s.color)?s.color:COLORS[0],width:clamp(Number(s.width)||0.003,0.001,0.05),points:pts}]:[];
  });
}
function segment(ctx,s,a,b,w,h) {
  const base=s.width*Math.min(w,h);
  const factor=s.tool==='eraser'?1:(0.55+0.9*((a.p+b.p)/2));
  ctx.globalCompositeOperation=s.tool==='eraser'?'destination-out':'source-over';
  ctx.strokeStyle=s.color;ctx.fillStyle=s.color;
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.lineWidth=Math.max(.5,base*factor);
  if(a===b){ctx.beginPath();ctx.arc(a.x*w,a.y*h,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();}
  else {ctx.beginPath();ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(b.x*w,b.y*h);ctx.stroke();}
}
export function drawInk(canvas,strokes) {
  const w=canvas.width,h=canvas.height;
  // Reset compositing state and backing bitmap on replay (undo, reopen, PDF).
  canvas.width=w;
  const ctx=canvas.getContext('2d');
  for(const s of sanitizeInk(strokes)){
    segment(ctx,s,s.points[0],s.points[0],w,h);
    for(let i=1;i<s.points.length;i++)segment(ctx,s,s.points[i-1],s.points[i],w,h);
  }
  ctx.globalCompositeOperation='source-over';
}
export async function compositeMistakePhoto(dataUrl,strokes) {
  const img=new Image();img.src=dataUrl;
  await img.decode();
  const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
  const layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
  drawInk(layer,strokes);
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);ctx.drawImage(layer,0,0);
  return canvas.toDataURL('image/jpeg',.93);
}
export function inkToolbarHtml() {
  return `<div class="en-ink-toolbar" role="group" aria-label="Soru çözüm araçları">
    <div class="en-ink-tools"><button type="button" data-ink-tool="pan" aria-pressed="false">Gezin</button><button type="button" data-ink-tool="pen" aria-pressed="true">Kalem</button><button type="button" data-ink-tool="eraser" aria-pressed="false">Silgi</button>
      <div class="en-ink-colors" role="group" aria-label="Kalem rengi">${COLORS.map((c,i)=>`<button type="button" data-ink-color="${c}" style="--ink-color:${c}" aria-label="${['Siyah','Mavi','Kırmızı','Yeşil','Turuncu'][i]}" aria-pressed="${i===0}"></button>`).join('')}</div>
      <label class="en-ink-width"><span>Kalınlık</span><select aria-label="Kalınlık" data-ink-width><option value="0.002">İnce</option><option value="0.004" selected>Orta</option><option value="0.008">Kalın</option></select></label>
    </div>
    <div class="en-ink-actions">
      <button type="button" data-ink-undo aria-label="Çizimi geri al">↶ <span>Geri al</span></button><button type="button" data-ink-redo aria-label="Çizimi yinele">↷ <span>Yinele</span></button>
      <button type="button" data-ink-finger aria-pressed="false">Parmak</button><button type="button" data-ink-hide aria-pressed="false">Çözümü gizle</button>
      <button type="button" data-ink-clear>Tüm çizimi sil</button><button type="button" class="en-ink-save" data-ink-save>Kaydet</button>
    </div>
    <div class="en-ink-bottom"><label>Yakınlaştır <input type="range" min="100" max="250" step="25" value="100" data-ink-zoom aria-label="Soru yakınlaştırma"><output data-ink-zoom-label>%100</output></label><span role="status" data-ink-status>Çizimler sadece bu cihazda saklanır.</span></div>
  </div>`;
}
export function mountMistakeInk(overlay,{strokes:initial,save,onError}){
  const img=overlay.querySelector('.en-ink-photo'),canvas=overlay.querySelector('.en-ink-canvas'),wrap=overlay.querySelector('.en-ink-imagewrap');
  const ctx=canvas.getContext('2d'),q=s=>overlay.querySelector(s),all=s=>[...overlay.querySelectorAll(s)];
  const modal=q('.en-ink-modal'),stage=q('.en-ink-stage');
  let strokes=sanitizeInk(initial),redo=[],current=null,pointer=null,tool='pen',color=COLORS[0],width=.004;
  let dirty=false,saving=null,hidden=false,revision=0;
  const ipad=!/iPhone|iPod/i.test(navigator.userAgent)&&(/iPad/i.test(navigator.userAgent)||(/Macintosh|MacIntel/i.test([navigator.userAgent,navigator.platform].join(' '))&&navigator.maxTouchPoints>1));
  let finger=!ipad;
  const status=t=>{q('[data-ink-status]').textContent=t};
  const update=()=>{
    canvas.style.pointerEvents=(tool==='pan'||hidden)?'none':'auto';canvas.style.visibility=hidden?'hidden':'visible';
    all('[data-ink-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.inkTool===tool)));
    all('[data-ink-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.inkColor===color)));
    q('[data-ink-finger]').setAttribute('aria-pressed',String(finger));
    q('[data-ink-hide]').setAttribute('aria-pressed',String(hidden));q('[data-ink-hide]').textContent=hidden?'Çözümü göster':'Çözümü gizle';
    q('[data-ink-undo]').disabled=!strokes.length||hidden;q('[data-ink-redo]').disabled=!redo.length||hidden;
    q('[data-ink-clear]').disabled=!strokes.length||hidden;q('[data-ink-save]').disabled=!!saving||!dirty;
  };
  const redraw=()=>{if(canvas.width&&canvas.height)drawInk(canvas,strokes);update()};
  let fullscreen=false,toolsHidden=false,zoom=100;
  const fitPhoto=()=>{
    if(!fullscreen||!img.naturalWidth||!stage.clientWidth||!stage.clientHeight){wrap.style.width=zoom+'%';return;}
    const ratio=img.naturalWidth/img.naturalHeight;
    const base=Math.min(stage.clientWidth-2,(stage.clientHeight-2)*ratio);
    wrap.style.width=Math.max(1,Math.floor(base*zoom/100))+'px';
  };
  const syncLayout=()=>{
    modal.classList.toggle('is-ink-fullscreen',fullscreen);
    modal.classList.toggle('ink-tools-hidden',fullscreen&&toolsHidden);
    q('[data-ink-fullscreen]').setAttribute('aria-pressed',String(fullscreen));
    q('[data-ink-fullscreen]').textContent=fullscreen?'Küçült':'Tam ekran';
    q('[data-ink-collapse]').hidden=!fullscreen;
    q('[data-ink-collapse]').setAttribute('aria-expanded',String(!toolsHidden));
    q('[data-ink-collapse]').textContent=toolsHidden?'Araçları göster':'Araçları gizle';
    requestAnimationFrame(fitPhoto);
  };
  q('[data-ink-fullscreen]').onclick=()=>{fullscreen=!fullscreen;toolsHidden=false;syncLayout()};
  q('[data-ink-collapse]').onclick=()=>{toolsHidden=!toolsHidden;syncLayout()};
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{if(!overlay.isConnected){observer.disconnect();return;}fitPhoto();}):null;
  observer?.observe(stage);
  const ready=()=>{if(!img.naturalWidth)return;canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;redraw();fitPhoto()};

  if(img.complete)ready();else img.addEventListener('load',ready,{once:true});
  const changed=()=>{dirty=true;revision++;status('Kaydedilmemiş çizim');update()};
  const setTool=t=>{tool=t;hidden=false;update()};
  const point=e=>{const r=canvas.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width,0,1),y:clamp((e.clientY-r.top)/r.height,0,1),p:e.pointerType==='pen'&&e.pressure>0?clamp(e.pressure,0,1):.5}};
  canvas.addEventListener('pointerdown',e=>{
    if(tool==='pan'||hidden||pointer!==null||(e.pointerType==='touch'&&!finger)||e.button!==0||strokes.length>=400||!canvas.width||!canvas.height)return;
    e.preventDefault();pointer=e.pointerId;try{canvas.setPointerCapture?.(e.pointerId)}catch{}
    current={tool,color,width:tool==='eraser'?Math.max(.016,width*3):width,points:[point(e)]};
    segment(ctx,current,current.points[0],current.points[0],canvas.width,canvas.height);
  });
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer||!current)return;e.preventDefault();
    const events=e.getCoalescedEvents?.()||[e];
    for(const ev of (events.length?events:[e])){
      if(current.points.length>=2000)break;
      const p=point(ev),prev=current.points.at(-1);current.points.push(p);segment(ctx,current,prev,p,canvas.width,canvas.height);
    }
  });
  const finish=e=>{
    if(e.pointerId!==pointer||!current)return;const s=current;current=null;pointer=null;
    if(e.type==='pointercancel'){redraw();return;}
    strokes.push(s);redo=[];changed();redraw();
  };
  canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);
  all('[data-ink-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.inkTool));
  all('[data-ink-color]').forEach(b=>b.onclick=()=>{color=b.dataset.inkColor;setTool('pen')});
  q('[data-ink-width]').onchange=e=>width=Number(e.target.value);
  q('[data-ink-finger]').onclick=()=>{finger=!finger;update()};
  q('[data-ink-hide]').onclick=()=>{hidden=!hidden;update()};
  q('[data-ink-undo]').onclick=()=>{if(strokes.length){redo.push(strokes.pop());changed();redraw()}};
  q('[data-ink-redo]').onclick=()=>{if(redo.length){strokes.push(redo.pop());changed();redraw()}};
  q('[data-ink-clear]').onclick=()=>{if(strokes.length){redo=strokes.slice().reverse();strokes=[];changed();redraw()}};
  q('[data-ink-zoom]').oninput=e=>{zoom=Number(e.target.value);fitPhoto();q('[data-ink-zoom-label]').textContent='%'+zoom;setTool('pan')};
  const persist=async()=>{
    if(saving)await saving;
    if(!dirty)return true;
    const rev=revision,value=sanitizeInk(strokes);status('Kaydediliyor…');
    const pending=Promise.resolve().then(()=>save(value));saving=pending;update();
    try{await pending;if(revision===rev){dirty=false;status('Çizim bu cihaza kaydedildi.')}return revision===rev;}
    catch(err){status('Çizim kaydedilemedi. Tekrar dene.');onError?.(err);return false;}
    finally{if(saving===pending)saving=null;update()}
  };
  q('[data-ink-save]').onclick=()=>void persist();
  const keyHandler=e=>{
    if(!overlay.isConnected)return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();q('#enLightboxCloseBtn')?.click();}
    else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.stopImmediatePropagation();q(e.shiftKey?'[data-ink-redo]':'[data-ink-undo]')?.click();}
  };
  overlay.addEventListener('keydown',keyHandler,true);
  // Default to study workspace on iPad, preserve the normal iPhone lightbox.
  fullscreen=ipad&&window.innerWidth>=700;
  syncLayout();update();
  return {persist,getStrokes:()=>sanitizeInk(strokes),dispose:()=>observer?.disconnect()};

}
