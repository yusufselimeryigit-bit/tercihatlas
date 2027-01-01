/** Offline, one-question-per-page PDF export. No external libraries or network requests. */
const encoder = new TextEncoder();
const bytes = value => typeof value === 'string' ? encoder.encode(value) : value;
const A4 = [595.28, 841.89];
const PAGE_W = 1240, PAGE_H = 1754;

function decodeJpeg(dataUrl) {
  if (!/^data:image\/jpeg;base64,/i.test(dataUrl)) throw new Error('Geçersiz PDF görseli.');
  const raw = atob(dataUrl.split(',')[1]);
  return Uint8Array.from(raw, ch => ch.charCodeAt(0));
}

/** Binary JPEG streams; offsets are measured in bytes, not JS string lengths. */
export function buildPdfFromJpegPages(pages) {
  if (!pages.length) throw new Error('PDF için en az bir sayfa seç.');
  const chunks = [], offsets = [0];
  let size = 0;
  const append = part => { const data = bytes(part); chunks.push(data); size += data.length; };
  const object = (number, parts) => {
    offsets[number] = size;
    append(`${number} 0 obj\n`);
    parts.forEach(append);
    append('\nendobj\n');
  };
  append('%PDF-1.4\n');
  append(new Uint8Array([37, 226, 227, 207, 211, 10]));
  object(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
  const kids = pages.map((_,i) => `${3 + i*3} 0 R`).join(' ');
  object(2, [`<< /Type /Pages /Count ${pages.length} /Kids [${kids}] >>`]);
  pages.forEach((page,i) => {
    const number = 3+i*3, image = number+1, content = number+2;
    const {jpeg,width,height} = page;
    if (!(jpeg instanceof Uint8Array) || jpeg[0]!==255 || jpeg[1]!==216 || !(width>0 && height>0)) throw new Error('Geçersiz JPEG sayfası.');
    object(number,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.join(' ')}] /Resources << /XObject << /Img ${image} 0 R >> >> /Contents ${content} 0 R >>`]);
    object(image,[`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,jpeg,'\nendstream']);
    const stream = encoder.encode(`q\n${A4[0]} 0 0 ${A4[1]} 0 0 cm\n/Img Do\nQ\n`);
    object(content,[`<< /Length ${stream.length} >>\nstream\n`,stream,'endstream']);
  });
  const xref = size;
  append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  offsets.slice(1).forEach(offset => append(`${String(offset).padStart(10,'0')} 00000 n \n`));
  append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, {type:'application/pdf'});
}

function localImage(dataUrl) {
  if (typeof dataUrl !== 'string' || !/^data:image\/(?:jpeg|png|webp|gif);base64,/i.test(dataUrl)) throw new Error('Soru görseli cihazda bulunamadı.');
  return new Promise((resolve,reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Soru görseli açılamadı.'));
    img.src = dataUrl;
  });
}
function ellipsis(ctx,text,width) {
  let value = String(text || '');
  if(ctx.measureText(value).width<=width) return value;
  while(value.length && ctx.measureText(value+'…').width>width) value = value.slice(0,-1);
  return value+'…';
}
function wrappedLines(ctx,text,maxWidth,maxLines) {
  const lines=[];
  let line='';
  for (const word of String(text||'').trim().split(/\s+/)) {
    const piece = ellipsis(ctx,word,maxWidth), next = line ? line+' '+piece : piece;
    if (line && ctx.measureText(next).width>maxWidth) {
      lines.push(line);
      if(lines.length===maxLines) return [...lines.slice(0,-1),ellipsis(ctx,lines.at(-1)+'…',maxWidth)];
      line=piece;
    } else line=next;
  }
  if(line && lines.length<maxLines) lines.push(line);
  return lines;
}

async function renderPage(item,dataUrl,index,count) {
  const img=await localImage(dataUrl);
  const canvas=document.createElement('canvas');
  canvas.width=PAGE_W; canvas.height=PAGE_H;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx) throw new Error('PDF sayfası oluşturulamadı.');
  ctx.fillStyle='#fff'; ctx.fillRect(0,0,PAGE_W,PAGE_H);
  const left=68, right=PAGE_W-left, font='-apple-system, BlinkMacSystemFont, Arial, sans-serif';
  ctx.fillStyle='#007aff'; ctx.fillRect(left,62,8,88);
  ctx.fillStyle='#101828'; ctx.font=`bold 34px ${font}`;
  ctx.fillText('TercihAtlas · Hata Defteri',left+28,98);
  ctx.fillStyle='#5b6575'; ctx.font=`500 25px ${font}`;
  ctx.fillText(ellipsis(ctx,[item.examType,item.subject,item.topic].filter(Boolean).join(' · '),right-left-28),left+28,137);
  ctx.strokeStyle='#d8dce3'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(left,171); ctx.lineTo(right,171); ctx.stroke();

  const availableWidth=right-left, top=206, bottom=1600;
  const scale=Math.min(availableWidth/img.naturalWidth,(bottom-top)/img.naturalHeight);
  const w=Math.max(1,Math.round(img.naturalWidth*scale)), h=Math.max(1,Math.round(img.naturalHeight*scale));
  ctx.drawImage(img,Math.round((PAGE_W-w)/2),top,w,h);
  ctx.strokeStyle='#d8dce3'; ctx.beginPath(); ctx.moveTo(left,1658); ctx.lineTo(right,1658); ctx.stroke();
  ctx.fillStyle='#687281'; ctx.font=`500 23px ${font}`;
  ctx.fillText('Kişisel tekrar fasikülü',left,1700);
  ctx.textAlign='right'; ctx.fillText(`${index+1} / ${count}`,right,1700);
  const jpeg=decodeJpeg(canvas.toDataURL('image/jpeg',0.92));
  canvas.width=1; canvas.height=1;
  return {jpeg,width:PAGE_W,height:PAGE_H};
}

/** composePhoto(id, originalDataURL) optionally flattens saved ink onto that photo. */
export async function createMistakePdf(items,{loadPhoto,composePhoto,includeSolutions=true,isCurrentScope=()=>true,onProgress}={}) {
  if(!Array.isArray(items)||!items.length||typeof loadPhoto!=='function') throw new Error('PDF için en az bir fotoğraflı soru seç.');
  const pages=[];
  for(let index=0;index<items.length;index++){
    if(!isCurrentScope()) throw new Error('Hesap değişti. PDF işlemi iptal edildi.');
    const item=items[index];
    let photo=await loadPhoto(item.id);
    if(!photo) throw new Error(`${index+1}. sorunun fotoğrafı bu cihazda yok.`);
    if(includeSolutions && composePhoto) photo=await composePhoto(item.id,photo) || photo;
    if(!isCurrentScope()) throw new Error('Hesap değişti. PDF işlemi iptal edildi.');
    pages.push(await renderPage(item,photo,index,items.length));
    onProgress?.(index+1,items.length);
  }
  return buildPdfFromJpegPages(pages);
}
async function blobBase64(blob) {
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result).split(',')[1]);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
export async function shareMistakePdf(blob,filename,{isCurrentScope=()=>true}={}) {
  if(!isCurrentScope()) throw new Error('Hesap değişti. PDF işlemi iptal edildi.');
  const native=window.Capacitor?.isNativePlatform?.() ? window.Capacitor?.Plugins?.TercihAtlasStore : null;
  if(native?.sharePdf){
    try{
      const data=await blobBase64(blob);
      if(!isCurrentScope()) throw new Error('Hesap değişti. PDF işlemi iptal edildi.');
      const res=await native.sharePdf({name:filename,data});
      return res?.cancelled ? 'cancelled' : 'shared';
    }catch(err){if(!isCurrentScope()) throw err; if(/cancel/i.test(String(err?.message)))return 'cancelled';}
  }
  const file=typeof File==='function'?new File([blob],filename,{type:'application/pdf'}):null;
  if(file && navigator.share && (!navigator.canShare || navigator.canShare({files:[file]}))){
    try { await navigator.share({files:[file],title:'TercihAtlas · Hata Defteri'}); return 'shared'; }
    catch(err){ if(err?.name==='AbortError') return 'cancelled'; }
  }
  if(!isCurrentScope()) throw new Error('Hesap değişti. PDF işlemi iptal edildi.');
  const href=URL.createObjectURL(blob), anchor=document.createElement('a');
  anchor.href=href; anchor.download=filename;
  document.body.appendChild(anchor); anchor.click(); anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(href),30000);
  return 'downloaded';
}

function button(label,cls='btn btn-sm'){
  const el=document.createElement('button');el.type='button';el.className=cls;el.textContent=label;return el;
}
function labelledCheck(label,checked=false){
  const row=document.createElement('label'); row.style.cssText='display:flex;align-items:center;gap:12px;padding:12px;border-radius:13px;background:rgba(118,118,128,.09);font-size:14px;color:var(--text)';
  const check=document.createElement('input');check.type='checkbox';check.checked=checked;check.style.cssText='width:22px;height:22px;flex:none;accent-color:var(--accent,#007aff)';
  const text=document.createElement('span');text.textContent=label;
  row.append(check,text);return {row,check};
}
/** Attaches to existing .en-shell, without changing the render or other feature files. */
export function bindMistakePdfExport(root=document,opts={}){
  const shell=root.matches?.('.en-shell')?root:root.querySelector('.en-shell');
  if(!shell || shell.querySelector('[data-en-pdf-export]')) return;
  const getItems=typeof opts.items==='function'?opts.items:()=>opts.items||[];
  if(!getItems().some(item=>item?.hasPhoto)) return;
  const trigger=button('PDF Oluştur','btn btn-sm btn-soft');trigger.dataset.enPdfExport='1';
  const filter=shell.querySelector('.en-filter-bar');
  if(filter)filter.after(trigger);else shell.querySelector('.en-head')?.after(trigger);
  trigger.style.cssText='align-self:flex-end;min-height:40px';
  trigger.addEventListener('click',()=>openPicker(getItems().filter(item=>item?.hasPhoto),opts));
}
function openPicker(items,opts){
  document.getElementById('mistakePdfExportModal')?.remove();
  const overlay=document.createElement('div');
  overlay.id='mistakePdfExportModal';overlay.className='modal-overlay en-lightbox-overlay';overlay.setAttribute('aria-hidden','true');
  overlay.innerHTML='<div class="modal en-lightbox-modal" role="dialog" aria-modal="true" aria-label="Hata defteri PDF seçimi"><div class="en-lightbox-head"><div><strong>Kişisel soru fasikülü</strong><span>Fotoğraflı sorularını seç</span></div><button type="button" class="drawer-close-circle" aria-label="Kapat">×</button></div><div data-pdf-controls></div><div data-pdf-list></div><p data-pdf-status aria-live="polite"></p><div data-pdf-actions></div></div>';
  const controls=overlay.querySelector('[data-pdf-controls]'), list=overlay.querySelector('[data-pdf-list]'),status=overlay.querySelector('[data-pdf-status]'), actions=overlay.querySelector('[data-pdf-actions]');
  controls.style.cssText='display:grid;gap:8px';
  list.style.cssText='display:grid;gap:7px;overflow:auto;max-height:42dvh;min-height:80px;padding:2px';
  status.style.cssText='color:var(--text-secondary);font-size:13px;margin:2px 0';
  actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end';
  const all=labelledCheck('Tümünü seç',false), solution=labelledCheck('Kaydedilen kalem çözümlerini dahil et',true);
  controls.append(all.row,solution.row);
  const choices=items.map(item=>{
    const selection=labelledCheck([item.examType,item.subject,item.topic||'Soru fotoğrafı'].filter(Boolean).join(' · '),items.length===1);
    list.append(selection.row);return {...selection,item};
  });
  const prepare=button('PDF hazırla','btn btn-primary'), share=button('PDF paylaş / kaydet','btn btn-primary');
  share.hidden=true;share.style.display='none';actions.append(prepare,share);
  let prepared=null,busy=false,closed=false;
  const stillCurrent=()=>!closed && overlay.isConnected && (!opts.isCurrentScope || opts.isCurrentScope());
  const selected=()=>choices.filter(i=>i.check.checked).map(i=>i.item);
  const update=()=>{
    all.check.checked=choices.length>0&&choices.every(i=>i.check.checked);all.check.indeterminate=choices.some(i=>i.check.checked)&&!all.check.checked;
    prepare.disabled=busy||!selected().length;
    share.hidden=!prepared;share.style.display=prepared?'':'none';share.disabled=busy;
    choices.forEach(i=>i.check.disabled=busy);all.check.disabled=solution.check.disabled=busy;
  };
  const invalidate=()=>{prepared=null;status.textContent=`${selected().length} soru seçildi · her soru ayrı A4 sayfası`;update();};
  choices.forEach(i=>i.check.addEventListener('change',invalidate));
  all.check.addEventListener('change',()=>{choices.forEach(i=>i.check.checked=all.check.checked);invalidate();});
  solution.check.addEventListener('change',invalidate);
  const close=()=>{closed=true;prepared=null;overlay.remove();};
  overlay.querySelector('[aria-label="Kapat"]').addEventListener('click',close);
  overlay.addEventListener('click',ev=>{if(ev.target===overlay)close();});
  overlay.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.stopPropagation();close();}});
  prepare.addEventListener('click',async()=>{
    if(busy||!selected().length)return;
    busy=true;prepared=null;update();
    try{
      prepared=await createMistakePdf(selected(),{...opts,includeSolutions:solution.check.checked,isCurrentScope:stillCurrent,onProgress:(n,total)=>{status.textContent=`${n} / ${total} sayfa hazırlanıyor…`;}});
      if(!stillCurrent())return;
      status.textContent=`PDF hazır · ${selected().length} sayfa · ${Math.max(1,Math.round(prepared.size/1024))} KB`;
    }catch(err){if(stillCurrent()){status.textContent=String(err?.message||'PDF hazırlanamadı.');opts.showToast?.(status.textContent,'error');}}
    finally{busy=false;if(stillCurrent())update();}
  });
  share.addEventListener('click',async()=>{
    if(busy||!prepared||!stillCurrent())return;
    busy=true;update();
    try{
      const result=await shareMistakePdf(prepared,`TercihAtlas-Soru-Fasikulu-${new Date().toISOString().slice(0,10)}.pdf`,{isCurrentScope:stillCurrent});
      if(stillCurrent()&&result!=='cancelled')opts.showToast?.(result==='shared'?'PDF paylaşım menüsü açıldı.':'PDF indirme başlatıldı.','success');
    }catch(err){if(stillCurrent())opts.showToast?.(String(err?.message||'PDF kaydedilemedi.'),'error');}
    finally{busy=false;if(stillCurrent())update();}
  });
  document.body.appendChild(overlay);overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');invalidate();
}
