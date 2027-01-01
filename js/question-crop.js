/* Local, non-destructive crop of a pending question photo; geometry is normalized. */
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const MIN = .055;
const DEFAULT = { x: .05, y: .05, w: .90, h: .90 };

export function adjustCropRect(original, handle, dx, dy) {
  let l = original.x, t = original.y, r = l + original.w, b = t + original.h;
  if (handle === 'move') {
    l = clamp(l + dx, 0, 1 - original.w); t = clamp(t + dy, 0, 1 - original.h);
    return { x:l, y:t, w:original.w, h:original.h };
  }
  if (handle.includes('w')) l = clamp(l + dx, 0, r - MIN);
  if (handle.includes('e')) r = clamp(r + dx, l + MIN, 1);
  if (handle.includes('n')) t = clamp(t + dy, 0, b - MIN);
  if (handle.includes('s')) b = clamp(b + dy, t + MIN, 1);
  return { x:l, y:t, w:r-l, h:b-t };
}

export async function cropQuestionPhoto(dataUrl) {
  if (typeof dataUrl !== 'string' || !/^data:image\/(?:jpeg|png|webp|gif);base64,/i.test(dataUrl)) {
    throw new Error('Kırpılacak fotoğraf bulunamadı.');
  }
  const img = new Image();
  img.alt = 'Kırpılacak soru fotoğrafı';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error('Fotoğraf açılamadı.'));
    img.src = dataUrl;
  });
  return new Promise((resolve, reject) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay qc-overlay';
    overlay.id = 'questionCropOverlay';
    overlay.innerHTML = `
      <section class="qc-modal" role="dialog" aria-modal="true" aria-labelledby="qc-title">
        <header class="qc-head"><div><strong id="qc-title">Soruyu kırp</strong><small>Köşeleri sürükleyerek yalnızca istediğin soruyu seç.</small></div>
          <button type="button" class="btn btn-sm btn-ghost" data-qc="cancel" aria-label="Kırpmayı iptal et">Vazgeç</button>
        </header>
        <div class="qc-tools">
          <button type="button" class="btn btn-sm btn-soft" data-qc="zoomout" aria-label="Uzaklaştır">−</button>
          <span class="qc-zoom-label" aria-live="polite">100%</span>
          <button type="button" class="btn btn-sm btn-soft" data-qc="zoomin" aria-label="Yakınlaştır">+</button>
          <button type="button" class="btn btn-sm btn-ghost" data-qc="reset">Tüm fotoğraf</button>
        </div>
        <div class="qc-viewport" aria-label="Fotoğraf kırpma alanı">
          <div class="qc-stage"><div class="qc-selection" aria-label="Seçili alan" data-handle="move" tabindex="0">
            <button type="button" class="qc-handle top-left" data-handle="nw" aria-label="Sol üst köşe" tabindex="0"></button>
            <button type="button" class="qc-handle top-right" data-handle="ne" aria-label="Sağ üst köşe" tabindex="0"></button>
            <button type="button" class="qc-handle bottom-left" data-handle="sw" aria-label="Sol alt köşe" tabindex="0"></button>
            <button type="button" class="qc-handle bottom-right" data-handle="se" aria-label="Sağ alt köşe" tabindex="0"></button>
          </div></div>
        </div>
        <button type="button" class="btn btn-primary qc-apply" data-qc="apply">Seçili soruyu kullan</button>
      </section>`;
    const stage = overlay.querySelector('.qc-stage'), selection = overlay.querySelector('.qc-selection'), viewport = overlay.querySelector('.qc-viewport');
    stage.prepend(img);
    let rect = {...DEFAULT}, zoom = 1, drag = null, done = false;
    const draw = () => Object.assign(selection.style, { left:`${rect.x*100}%`, top:`${rect.y*100}%`, width:`${rect.w*100}%`, height:`${rect.h*100}%` });
    const fit = () => {
      const ratio = img.naturalWidth / img.naturalHeight;
      const w = Math.min(viewport.clientWidth - 8, Math.max(1, viewport.clientHeight - 8) * ratio);
      stage.style.width = `${Math.max(1, w * zoom)}px`;
      overlay.querySelector('.qc-zoom-label').textContent = `${Math.round(zoom * 100)}%`;
    };
    const remove = () => {
      if (done) return false;
      done = true;
      window.removeEventListener('resize', fit);
      document.removeEventListener('keydown', onKey, true);
      overlay.remove();
      return true;
    };
    const cancel = () => { if (remove()) resolve(null); };
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); cancel(); }
    };
    const apply = () => {
      try {
        const x = Math.round(rect.x*img.naturalWidth), y = Math.round(rect.y*img.naturalHeight);
        const w = Math.max(1, Math.min(img.naturalWidth-x, Math.round(rect.w*img.naturalWidth)));
        const h = Math.max(1, Math.min(img.naturalHeight-y, Math.round(rect.h*img.naturalHeight)));
        let output = dataUrl;
        if (x || y || w < img.naturalWidth || h < img.naturalHeight) {
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Fotoğraf kırpılamadı.');
          ctx.fillStyle = '#fff'; ctx.fillRect(0,0,w,h);
          ctx.drawImage(img,x,y,w,h,0,0,w,h);
          output = canvas.toDataURL('image/jpeg', .9);
        }
        if (remove()) resolve(output);
      } catch (error) { if (remove()) reject(error); }
    };
    selection.addEventListener('pointerdown', event => {
      if (event.button !== 0 || drag) return;
      const handle = event.target.closest('[data-handle]')?.dataset.handle;
      if (!handle) return;
      const bounds = stage.getBoundingClientRect();
      drag = { id:event.pointerId, handle, x:event.clientX,y:event.clientY, rect:{...rect},w:bounds.width,h:bounds.height };
      selection.setPointerCapture(event.pointerId);
      event.preventDefault(); event.stopPropagation();
    });
    selection.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      rect = adjustCropRect(drag.rect, drag.handle, (event.clientX-drag.x)/drag.w,(event.clientY-drag.y)/drag.h);
      draw();
    });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) selection.addEventListener(type,event => {
      if (drag?.id === event.pointerId) drag = null;
    });
    selection.addEventListener('keydown', event => {
      const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      const v=moves[event.key]; if (!v) return;
      event.preventDefault(); event.stopPropagation();
      const step = event.shiftKey ? .05 : .01;
      rect=adjustCropRect(rect,event.target.closest('[data-handle]')?.dataset.handle || 'move',v[0]*step,v[1]*step); draw();
    });
    overlay.querySelector('[data-qc="cancel"]').onclick=cancel;
    overlay.querySelector('[data-qc="apply"]').onclick=apply;
    const setZoom = next => {
      const centerX=(viewport.scrollLeft+viewport.clientWidth/2)/Math.max(viewport.scrollWidth,1);
      const centerY=(viewport.scrollTop+viewport.clientHeight/2)/Math.max(viewport.scrollHeight,1);
      zoom=clamp(next,1,3); fit();
      viewport.scrollLeft=Math.max(0,viewport.scrollWidth*centerX-viewport.clientWidth/2);
      viewport.scrollTop=Math.max(0,viewport.scrollHeight*centerY-viewport.clientHeight/2);
      overlay.querySelector('[data-qc="zoomout"]').disabled=zoom<=1;
      overlay.querySelector('[data-qc="zoomin"]').disabled=zoom>=3;
    };
    overlay.querySelector('[data-qc="zoomin"]').onclick=()=>setZoom(zoom+.5);
    overlay.querySelector('[data-qc="zoomout"]').onclick=()=>setZoom(zoom-.5);
    overlay.querySelector('[data-qc="reset"]').onclick=()=>{rect={x:0,y:0,w:1,h:1};draw();setZoom(1);};
    document.body.appendChild(overlay); overlay.classList.add('open');
    window.addEventListener('resize',fit);
    document.addEventListener('keydown',onKey,true);
    draw(); setZoom(1);
  });
}
