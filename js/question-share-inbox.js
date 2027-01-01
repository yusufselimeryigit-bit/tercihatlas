/** App-group backed local import queue. No network, no implicit account attach. */
const plugin = () => globalThis.Capacitor?.isNativePlatform?.() ? globalThis.Capacitor?.Plugins?.TercihAtlasShareInbox : null;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const dataPattern = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
export async function removeSharedQuestion(id) {
  if (!uuidPattern.test(id || '')) return;
  await plugin()?.remove({id});
}
export async function bindSharedQuestionInbox({ host, isCurrent, onUse, showToast }) {
  const native=plugin();
  if(!native || !host || !isCurrent()) return;
  try { if(!(await native.available()).available || !isCurrent()) return; } catch { return; }
  if (document.getElementById('enSharedQuestionBtn')) return;
  const btn=document.createElement('button');
  btn.type='button';btn.id='enSharedQuestionBtn';btn.className='btn btn-sm btn-soft';btn.textContent='Paylaşım kutusu';
  host.insertAdjacentElement('afterend',btn);
  const refresh=async()=>{ try{const {ids}=await native.list();if(btn.isConnected&&isCurrent())btn.textContent='Paylaşım kutusu'+(ids?.length?' ('+ids.length+')':'');}catch{} };
  void refresh();
  btn.addEventListener('click',async()=>{
    if(!isCurrent()||!btn.isConnected)return;
    btn.disabled=true;
    try {
      const {ids}=await native.list();
      if(!isCurrent())return;
      let remaining=(Array.isArray(ids)?ids:[]).filter(id=>uuidPattern.test(id));
      if(!remaining.length){showToast?.('Paylaşım kutusu boş. Fotoğrafın Paylaş menüsünde TercihAtlas’ı seç.', 'info');return;}
      const overlay=document.createElement('div');
      overlay.className='modal-overlay en-lightbox-overlay open';
      overlay.id='enShareInboxOverlay';
      overlay.innerHTML='<div class="modal en-lightbox-modal" role="dialog" aria-modal="true" aria-label="Paylaşılan soru görselleri"><div class="en-lightbox-head"><strong>Paylaşılan görseller</strong><button type="button" class="drawer-close-circle" aria-label="Kapat">×</button></div><p style="margin:0;color:var(--text-secondary);font-size:13px">Görseli seç ve mevcut Hata Defteri formuna ekle. Kaydetmeden hesabına aktarılmaz.</p><img alt="Paylaşılan soru önizlemesi" style="display:block;width:100%;max-height:52vh;min-height:80px;object-fit:contain;border-radius:12px;background:var(--surface-secondary)"><div style="display:flex;gap:8px;align-items:center;justify-content:space-between"><button type="button" class="btn btn-sm" data-share-prev>Önceki</button><span data-share-count role="status"></span><button type="button" class="btn btn-sm" data-share-next>Sonraki</button></div><div style="display:flex;gap:8px;justify-content:space-between"><button type="button" class="btn btn-sm btn-ghost" data-share-remove>Kutudan sil</button><button type="button" class="btn btn-primary" data-share-use>Bu görseli kullan</button></div></div>';
      document.body.append(overlay);
      let index=0, generation=0, selected=null, busy=false;
      const img=overlay.querySelector('img'), count=overlay.querySelector('[data-share-count]'), use=overlay.querySelector('[data-share-use]'), remove=overlay.querySelector('[data-share-remove]'), prev=overlay.querySelector('[data-share-prev]'), next=overlay.querySelector('[data-share-next]');
      const alive=()=>overlay.isConnected&&isCurrent();
      const close=()=>{generation++;overlay.remove();};
      overlay.querySelector('[aria-label="Kapat"]').addEventListener('click',close);
      overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
      async function load(){
        if(!alive()||!remaining.length){close();return;}
        const serial=++generation;selected=null;busy=true;use.disabled=true;remove.disabled=true;img.removeAttribute('src');
        count.textContent=(index+1)+' / '+remaining.length;prev.disabled=index===0;next.disabled=index===remaining.length-1;
        const id=remaining[index];
        try {
          const response=await native.read({id});
          if(!alive()||serial!==generation)return;
          const dataURL=response?.dataURL;
          if(typeof dataURL!=='string'||dataURL.length>5*1024*1024||!dataPattern.test(dataURL))throw new Error('Görsel okunamadı.');
          img.src=dataURL;selected={id,dataURL};use.disabled=false;remove.disabled=false;
        } catch { if(alive()&&serial===generation){count.textContent='Görsel okunamadı';remove.disabled=false;} }
        finally{if(serial===generation)busy=false;}
      }
      prev.addEventListener('click',()=>{if(index>0){index--;void load();}});
      next.addEventListener('click',()=>{if(index<remaining.length-1){index++;void load();}});
      use.addEventListener('click',()=>{if(!alive()||busy||!selected)return;const item=selected;if(onUse(item)){close();void refresh();}});
      remove.addEventListener('click',async()=>{
        if(!alive()||busy)return;
        busy=true;remove.disabled=true;use.disabled=true;
        try{await native.remove({id:remaining[index]});if(!alive())return;remaining.splice(index,1);index=Math.max(0,Math.min(index,remaining.length-1));void refresh();void load();}
        catch{if(alive()){showToast?.('Görsel kutudan silinemedi.','error');busy=false;remove.disabled=false;use.disabled=!selected;}}
      });
      await load();
    } catch { if(isCurrent())showToast?.('Paylaşım kutusu açılamadı.','error'); }
    finally {btn.disabled=false;}
  });
}
