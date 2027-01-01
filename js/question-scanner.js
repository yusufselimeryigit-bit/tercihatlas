// Native VisionKit question scanner. Returns a perspective-corrected JPEG locally;
// no uploads, server calls, external libraries or permission requests until tapped.
function plugin() {
  const cap = globalThis.window?.Capacitor;
  if (!cap?.isNativePlatform?.() || cap.getPlatform?.() !== 'ios') return null;
  const native = cap.Plugins?.TercihAtlasQuestionScanner;
  return typeof native?.scan === 'function' ? native : null;
}

export function canScanQuestion() {
  try { return Boolean(plugin()); } catch { return false; }
}

export async function scanQuestionDocument() {
  const native = plugin();
  if (!native) throw new Error('Belge tarama yalnızca desteklenen iPhone ve iPad’de kullanılabilir.');
  const result = await native.scan();
  if (result?.cancelled) return null;
  const dataUrl = result?.dataUrl;
  if (typeof dataUrl !== 'string' || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(dataUrl)) {
    throw new Error('Taranan görsel okunamadı.');
  }
  return { dataUrl, pageCount: Math.max(1, Number(result.pageCount) || 1) };
}
