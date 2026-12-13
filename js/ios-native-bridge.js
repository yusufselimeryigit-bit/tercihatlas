/**
 * TercihAtlas — Native iOS Capacitor Bridge (v145)
 * Zero-dependency: automatically activates only inside the native iOS WKWebView
 * where Capacitor injects `window.Capacitor.Plugins`. Complete no-op on Web/PWA.
 */

export function isNativeIosApp() {
  try {
    const cap = typeof window !== 'undefined' ? window.Capacitor : null;
    return Boolean(cap?.isNativePlatform?.() && cap.getPlatform?.() === 'ios');
  } catch {
    return false;
  }
}

export function initIosNativeBridge() {
  if (!isNativeIosApp()) return;
  const plugins = window.Capacitor?.Plugins || {};

  document.documentElement.classList.add('is-capacitor-ios');

  // 1. Native iOS Status Bar: crisp dark text/icons over Apple HIG Light Mode (#F2F2F7)
  if (plugins.StatusBar) {
    try {
      plugins.StatusBar.setStyle?.({ style: 'LIGHT' })?.catch?.(() => {});
      plugins.StatusBar.setOverlaysWebView?.({ overlay: true })?.catch?.(() => {});
    } catch {
      /* ignore */
    }
  }

  // 2. Native iOS Keyboard: clean light keyboard & accessory bar
  if (plugins.Keyboard) {
    try {
      plugins.Keyboard.setStyle?.({ style: 'LIGHT' })?.catch?.(() => {});
      plugins.Keyboard.setAccessoryBarVisible?.({ isVisible: true })?.catch?.(() => {});
      plugins.Keyboard.setScroll?.({ isDisabled: false })?.catch?.(() => {});
    } catch {
      /* ignore */
    }
  }

  // 3. Smooth handoff from native LaunchScreen (#F2F2F7) to TercihAtlas WebGL2 Liquid Glass splash
  if (plugins.SplashScreen) {
    requestAnimationFrame(() => {
      try {
        plugins.SplashScreen.hide?.({ fadeOutDuration: 180 })?.catch?.(() => {});
      } catch {
        /* ignore */
      }
    });
  }
}
