/**
 * Local-only image drop binding for the Error Notebook. Never follows dropped
 * links, HTML, or remote URLs. The existing photo compressor owns decoding.
 */
const imageExtension = /\.(?:jpe?g|png|webp|gif|heic|heif|avif|tiff?|bmp|ico|dng)$/i;
const bound = new WeakSet();

export function isQuestionImageFile(file) {
  if (!file || typeof file.size !== 'number' || file.size <= 0) return false;
  const type = String(file.type || '').toLowerCase();
  return (type.startsWith('image/') && type !== 'image/svg+xml') ||
    ((!type || type === 'application/octet-stream') && imageExtension.test(String(file.name || '')));
}

export function getDroppedQuestionImage(dataTransfer) {
  // iPadOS may deliver an item without including it in the files collection.
  const files = Array.from(dataTransfer?.files || []);
  const listed = files.find(isQuestionImageFile);
  if (listed) return listed;
  for (const item of Array.from(dataTransfer?.items || [])) {
    if (item?.kind !== 'file') continue;
    try {
      const file = item.getAsFile?.();
      if (isQuestionImageFile(file)) return file;
    } catch { /* inaccessible item; no remote fallback */ }
  }
  return null;
}

/**
 * @param {HTMLElement} zone label/drop target
 * @param {{input?:HTMLInputElement,onFile:Function,onReject?:Function}} options
 * The onFile callback should use the same validated, scoped preview flow
 * as the normal file picker. Only one photo is supported per question.
 */
export function bindMistakeImageDrop(zone, { input, onFile, onReject } = {}) {
  if (!zone || typeof onFile !== 'function' || bound.has(zone)) return;
  bound.add(zone);
  let depth = 0;
  let busy = false;
  zone.tabIndex = 0;
  zone.setAttribute('role', 'button');
  zone.setAttribute('aria-label', 'Soru fotoğrafı seç veya buraya sürükle');
  const highlight = active => {
    zone.classList.toggle('en-photo-drop-active', active);
  };
  const reject = () => onReject?.('Bir soru fotoğrafını dosya olarak sürükleyin. Safari adresleri kabul edilmez; görseli Fotoğraflar veya Dosyalar’a kaydedip tekrar deneyin.');
  async function importFile(file) {
    if (!file) { reject(); return; }
    if (busy) return;
    busy = true;
    zone.setAttribute('aria-busy', 'true');
    try { await onFile(file); }
    catch { onReject?.('Fotoğraf okunamadı. Başka bir görselle tekrar dene.'); }
    finally { busy = false; zone.removeAttribute('aria-busy'); }
  }
  zone.addEventListener('dragenter', event => {
    event.preventDefault();
    depth++;
    highlight(true);
  });
  zone.addEventListener('dragover', event => {
    event.preventDefault();
    // Prevent navigations on URL or HTML drops as well as file drops.
    if (event.dataTransfer) {
      try { event.dataTransfer.dropEffect = 'copy'; } catch {}
    }
    highlight(true);
  });
  zone.addEventListener('dragleave', () => {
    depth = Math.max(0, depth - 1);
    if (!depth) highlight(false);
  });
  zone.addEventListener('dragend', () => { depth = 0; highlight(false); });
  zone.addEventListener('drop', event => {
    event.preventDefault();
    event.stopPropagation();
    depth = 0;
    highlight(false);
    // Read the protected transfer synchronously before awaiting anything.
    void importFile(getDroppedQuestionImage(event.dataTransfer));
  });
  zone.addEventListener('keydown', event => {
    if (event.target !== zone || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    input?.click();
  });
}
