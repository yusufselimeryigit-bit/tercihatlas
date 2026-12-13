/**
 * TercihAtlas — Native iOS Capacitor Bridge & Apple Feel Engine (v149)
 * Zero-dependency: activates native plugins when Capacitor injects `window.Capacitor.Plugins`,
 * and provides graceful Web/Safari fallbacks for Share, Pull-to-Dismiss Sheet & Offline Pill.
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
  initOfflineStatusPill();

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

/**
 * Opens the native iOS UIActivityViewController Share Sheet via @capacitor/share,
 * falling back to Web Share API or clipboard copy on desktop browsers.
 */
export async function shareNativeContent({ title = 'TercihAtlas', text = '', url = '' } = {}) {
  const payload = {
    title: String(title || 'TercihAtlas'),
    text: String(text || '').trim(),
    ...(url ? { url: String(url) } : {}),
    dialogTitle: 'Paylaş',
  };

  const nativeShare = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.Share : null;
  if (nativeShare && typeof nativeShare.share === 'function') {
    try {
      await nativeShare.share(payload);
      return { ok: true, method: 'native' };
    } catch (err) {
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('cancel')) return { ok: false, cancelled: true, method: 'native' };
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text,
        ...(payload.url ? { url: payload.url } : {}),
      });
      return { ok: true, method: 'webshare' };
    } catch (err) {
      if (err?.name === 'AbortError') return { ok: false, cancelled: true, method: 'webshare' };
    }
  }

  const combined = [payload.title, payload.text, payload.url].filter(Boolean).join('\n');
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(combined);
      return { ok: true, method: 'clipboard' };
    } catch {
      /* fall through */
    }
  }

  return { ok: false, method: 'none' };
}

/**
 * Attaches an authentic iOS Sheet interactive pull-down-to-dismiss gesture to #detailDrawer.
 * Activates only when pulling downward from the top grabber/header OR when the sheet scroll body is at top (scrollTop <= 2).
 */
export function attachNativeSheetPullToDismiss({
  drawerEl,
  backdropEl,
  onDismiss,
  onHaptic = null,
} = {}) {
  if (!drawerEl || drawerEl._taSheetPullBound) return;
  drawerEl._taSheetPullBound = true;

  let active = false;
  let dragging = false;
  let startY = 0;
  let startX = 0;
  let lastY = 0;
  let lastT = 0;
  let velocity = 0;
  let currentDy = 0;
  let armedHaptic = false;

  const isInteractiveControl = (target) =>
    Boolean(target?.closest('input, textarea, select, [type="range"], .lg-slider-wrap, .segmented, button.drawer-close-circle'));

  const resetStyles = (animate = true) => {
    drawerEl.classList.remove('is-sheet-dragging');
    if (animate) {
      drawerEl.style.transition = 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';
      if (backdropEl) backdropEl.style.transition = 'opacity 260ms ease';
    } else {
      drawerEl.style.transition = '';
      if (backdropEl) backdropEl.style.transition = '';
    }
    drawerEl.style.transform = '';
    if (backdropEl) backdropEl.style.opacity = '';
    if (animate) {
      window.setTimeout(() => {
        if (!dragging) {
          drawerEl.style.transition = '';
          if (backdropEl) backdropEl.style.transition = '';
        }
      }, 300);
    }
  };

  drawerEl.addEventListener(
    'touchstart',
    (e) => {
      if (!drawerEl.classList.contains('open')) return;
      if (e.touches.length !== 1) return;
      const target = e.target;
      if (isInteractiveControl(target)) return;

      const onHeader = Boolean(target?.closest('.drawer-topbar, .drawer-header, .drawer-sheet-grabber, .drawer-compact-bar'));
      const bodyEl = drawerEl.querySelector('.drawer-body');
      const atScrollTop = !bodyEl || bodyEl.scrollTop <= 2;
      if (!onHeader && !atScrollTop) return;

      active = true;
      dragging = false;
      armedHaptic = false;
      currentDy = 0;
      velocity = 0;
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
      lastY = startY;
      lastT = performance.now();
    },
    { passive: true },
  );

  drawerEl.addEventListener(
    'touchmove',
    (e) => {
      if (!active || e.touches.length !== 1) return;
      const y = e.touches[0].clientY;
      const x = e.touches[0].clientX;
      const dy = y - startY;
      const dx = x - startX;

      if (!dragging) {
        // Ignore horizontal swipes or upward scrolling
        if (dy < 10 || Math.abs(dx) > Math.abs(dy) * 0.85) {
          if (dy < -8 || Math.abs(dx) > 14) active = false;
          return;
        }
        const bodyEl = drawerEl.querySelector('.drawer-body');
        const onHeader = Boolean(e.target?.closest('.drawer-topbar, .drawer-header, .drawer-sheet-grabber, .drawer-compact-bar'));
        if (!onHeader && bodyEl && bodyEl.scrollTop > 2) {
          active = false;
          return;
        }
        dragging = true;
        drawerEl.classList.add('is-sheet-dragging');
        drawerEl.style.transition = 'none';
        if (backdropEl) backdropEl.style.transition = 'none';
      }

      if (e.cancelable) e.preventDefault();

      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      velocity = (y - lastY) / dt;
      lastY = y;
      lastT = now;

      const clampedDy = Math.max(0, dy);
      currentDy = clampedDy;
      drawerEl.style.transform = `translate3d(0, ${clampedDy.toFixed(1)}px, 0)`;

      if (backdropEl) {
        const progress = Math.min(1, clampedDy / 360);
        backdropEl.style.opacity = String(Math.max(0.15, 1 - progress * 0.78).toFixed(3));
      }

      if (clampedDy >= 112 && !armedHaptic) {
        armedHaptic = true;
        onHaptic?.('step');
      } else if (clampedDy < 96 && armedHaptic) {
        armedHaptic = false;
      }
    },
    { passive: false },
  );

  const finishDrag = () => {
    if (!active) return;
    active = false;
    if (!dragging) return;
    dragging = false;

    const shouldDismiss = currentDy >= 112 || (currentDy >= 48 && velocity > 0.55);
    if (shouldDismiss) {
      onHaptic?.('commit');
      drawerEl.classList.remove('is-sheet-dragging');
      drawerEl.style.transition = 'transform 220ms cubic-bezier(0.32, 0.72, 0, 1)';
      drawerEl.style.transform = 'translate3d(0, 100%, 0)';
      if (backdropEl) {
        backdropEl.style.transition = 'opacity 200ms ease';
        backdropEl.style.opacity = '0';
      }
      window.setTimeout(() => {
        onDismiss?.();
        resetStyles(false);
      }, 210);
    } else {
      resetStyles(true);
    }
  };

  drawerEl.addEventListener('touchend', finishDrag, { passive: true });
  drawerEl.addEventListener('touchcancel', finishDrag, { passive: true });
}

/**
 * Mounts a sleek Apple Dynamic Island-inspired offline / reconnected status pill.
 * Stays completely invisible during normal online operation.
 */
let offlinePillBound = false;
export function initOfflineStatusPill() {
  if (offlinePillBound || typeof window === 'undefined' || typeof document === 'undefined') return;
  offlinePillBound = true;

  let pill = document.getElementById('taNetStatusPill');
  if (!pill) {
    pill = document.createElement('div');
    pill.id = 'taNetStatusPill';
    pill.className = 'ta-net-pill';
    pill.setAttribute('role', 'status');
    pill.setAttribute('aria-live', 'polite');
    document.body.appendChild(pill);
  }

  let hideTimer = null;
  const showOffline = () => {
    if (hideTimer) clearTimeout(hideTimer);
    pill.className = 'ta-net-pill is-visible is-offline';
    pill.innerHTML = `<span class="ta-net-dot" aria-hidden="true"></span><span>Çevrimdışı Mod · 21.493 bölüm cihazda hazır</span>`;
  };
  const showOnlineBack = () => {
    if (hideTimer) clearTimeout(hideTimer);
    pill.className = 'ta-net-pill is-visible is-online';
    pill.innerHTML = `<span class="ta-net-dot" aria-hidden="true"></span><span>Bağlantı sağlandı · Bulut eşitleniyor</span>`;
    hideTimer = window.setTimeout(() => {
      pill.classList.remove('is-visible');
    }, 2600);
  };

  if (navigator.onLine === false) {
    showOffline();
  }
  window.addEventListener('offline', showOffline);
  window.addEventListener('online', showOnlineBack);
}
