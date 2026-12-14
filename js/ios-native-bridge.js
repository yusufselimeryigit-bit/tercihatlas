/**
 * TercihAtlas — Native iOS Capacitor Bridge & Apple Feel Engine (v159 · App Store Release)
 * Zero-dependency: activates native iOS plugins when Capacitor injects `window.Capacitor.Plugins`:
 * - StatusBar (Apple HIG Light Mode dark icons)
 * - Keyboard (clean light accessory bar)
 * - SplashScreen (seamless #F2F2F7 handoff)
 * - Share (UIActivityViewController)
 * - Browser (SFSafariViewController for external YÖK Atlas / university / legal links)
 * - LocalNotifications (100% on-device YKS 2027 milestone & weekly study reminders)
 */

const YKS_NOTIF_STORAGE_KEY = 'tercihatlas_yks_notif_v1';
const YKS_NOTIF_IDS = [1001, 1002, 1003, 1004, 1005];
const PUBLIC_SITE_BASE = 'https://yusufselimeryigit-bit.github.io/tercihatlas/';

export function isNativeIosApp() {
  try {
    const cap = typeof window !== 'undefined' ? window.Capacitor : null;
    return Boolean(cap?.isNativePlatform?.() && cap.getPlatform?.() === 'ios');
  } catch {
    return false;
  }
}

export function setNativeStatusBarTheme(isDark) {
  if (!isNativeIosApp()) return;
  try {
    const sb = window.Capacitor?.Plugins?.StatusBar;
    if (sb && typeof sb.setStyle === 'function') {
      sb.setStyle({ style: isDark ? 'DARK' : 'LIGHT' }).catch?.(() => {});
    }
    if (sb && typeof sb.setBackgroundColor === 'function') {
      sb.setBackgroundColor({ color: isDark ? '#000000' : '#F2F2F7' }).catch?.(() => {});
    }
  } catch {
    /* ignore */
  }
}

export function isYksNotificationsEnabled() {
  try {
    return localStorage.getItem(YKS_NOTIF_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function setYksNotifStored(enabled) {
  try {
    localStorage.setItem(YKS_NOTIF_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    /* ignore */
  }
}

/**
 * Opens an external URL cleanly inside iOS SFSafariViewController on native iOS,
 * or opens a new tab on web browsers.
 */
export async function openExternalUrlNative(rawUrl) {
  let url = String(rawUrl || '').trim();
  if (!url) return false;
  if (url === 'privacy.html' || url === './privacy.html') url = `${PUBLIC_SITE_BASE}privacy.html`;
  if (url === 'support.html' || url === './support.html') url = `${PUBLIC_SITE_BASE}support.html`;
  if (!/^https?:\/\//i.test(url)) return false;

  const browser = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.Browser : null;
  if (isNativeIosApp() && browser && typeof browser.open === 'function') {
    try {
      await browser.open({ url, presentationStyle: 'popover', toolbarColor: '#F2F2F7' });
      return true;
    } catch {
      /* fallback */
    }
  }
  window.open(url, '_blank', 'noopener,noreferrer');
  return true;
}

let externalLinksBound = false;
function initNativeExternalLinkHandler() {
  if (externalLinksBound || !isNativeIosApp()) return;
  externalLinksBound = true;
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target?.closest?.('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      const isExternal = /^https?:\/\//i.test(href) || href.endsWith('privacy.html') || href.endsWith('support.html');
      if (!isExternal) return;
      e.preventDefault();
      openExternalUrlNative(href);
    },
    true,
  );
}

/**
 * Schedules 100% on-device local iPhone reminders for YKS 2027 key dates + weekly net check.
 */
export async function scheduleYks2027Reminders() {
  const ln = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.LocalNotifications : null;
  if (isNativeIosApp() && ln) {
    try {
      const perm = await ln.requestPermissions();
      if (perm?.display !== 'granted') {
        setYksNotifStored(false);
        return { ok: false, reason: 'denied' };
      }

      await ln.cancel({ notifications: YKS_NOTIF_IDS.map((id) => ({ id })) }).catch(() => {});

      const now = Date.now();
      const milestones = [
        {
          id: 1001,
          title: 'YKS 2027 Başvuru Dönemi',
          body: 'ÖSYM YKS 2027 başvuru takvimini kontrol etmeyi unutma.',
          at: new Date('2027-02-05T10:00:00+03:00'),
        },
        {
          id: 1002,
          title: 'YKS 2027’ye 1 Ay Kaldı',
          body: 'Son deneme netlerini TercihAtlas’a ekleyip hedef bölümlere mesafeni gör.',
          at: new Date('2027-05-20T09:30:00+03:00'),
        },
        {
          id: 1003,
          title: 'YKS 2027 Sınav Haftası',
          body: 'Sınav giriş belgeni kontrol et — başarılar, TercihAtlas yanında!',
          at: new Date('2027-06-15T10:00:00+03:00'),
        },
        {
          id: 1004,
          title: 'YKS 2027 Tercih Haftası',
          body: '24’lü ÖSYM tercih listeni baraj ve taban sıralamalara göre son kez gözden geçir.',
          at: new Date('2027-07-28T10:00:00+03:00'),
        },
      ];

      const notifications = milestones
        .filter((m) => m.at.getTime() > now + 60000)
        .map((m) => ({
          id: m.id,
          title: m.title,
          body: m.body,
          schedule: { at: m.at, allowWhileIdle: true },
        }));

      // Weekly Sunday 18:00 study/exam check-in reminder (weekday 1 = Sunday in Apple Calendar)
      notifications.push({
        id: 1005,
        title: 'Haftalık YKS Net Kontrolü',
        body: 'Bu haftaki deneme netlerini ekleyip sıralama trendini güncelle.',
        schedule: { on: { weekday: 1, hour: 18, minute: 0 }, repeats: true },
      });

      await ln.schedule({ notifications });
      setYksNotifStored(true);
      return { ok: true, count: notifications.length, native: true };
    } catch (err) {
      return { ok: false, reason: err?.message || 'error' };
    }
  }

  // Web/Browser fallback
  if (typeof Notification !== 'undefined') {
    try {
      const p = await Notification.requestPermission();
      if (p !== 'granted') {
        setYksNotifStored(false);
        return { ok: false, reason: 'denied' };
      }
    } catch {
      /* ignore */
    }
  }
  setYksNotifStored(true);
  return { ok: true, count: 5, native: false };
}

export async function cancelYks2027Reminders() {
  const ln = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.LocalNotifications : null;
  if (isNativeIosApp() && ln) {
    try {
      await ln.cancel({ notifications: YKS_NOTIF_IDS.map((id) => ({ id })) });
    } catch {
      /* ignore */
    }
  }
  setYksNotifStored(false);
  return { ok: true };
}

export async function sendTestYksNotification() {
  const ln = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.LocalNotifications : null;
  if (isNativeIosApp() && ln) {
    try {
      const perm = await ln.requestPermissions();
      if (perm?.display !== 'granted') return { ok: false, reason: 'denied' };
      await ln.schedule({
        notifications: [
          {
            id: 1099,
            title: 'TercihAtlas Bildirimleri Aktif',
            body: 'YKS 2027 başvuru, sınav ve tercih tarihleri zamanında hatırlatılacak.',
            schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
          },
        ],
      });
      return { ok: true, native: true };
    } catch (err) {
      return { ok: false, reason: err?.message || 'error' };
    }
  }
  return { ok: false, reason: 'web' };
}

// ============================================================================
// v172: Per-Milestone YKS 2027 Timeline Reminder Manager (Native iOS + Web)
// ============================================================================
const TIMELINE_REM_KEY = 'tercihatlas_timeline_rem_v1';

export function getTimelineReminderMap() {
  try {
    const raw = localStorage.getItem(TIMELINE_REM_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveTimelineReminderMap(map) {
  try {
    localStorage.setItem(TIMELINE_REM_KEY, JSON.stringify(map || {}));
  } catch {
    /* ignore */
  }
}

function timelineNotifIdFor(eventId) {
  let h = 0;
  const s = String(eventId || 'ev');
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) % 700;
  return 1100 + Math.abs(h);
}

export async function toggleTimelineMilestoneReminder(ev) {
  if (!ev?.id || !ev?.date) return { ok: false, enabled: false };
  const map = getTimelineReminderMap();
  const willEnable = !map[ev.id];
  const notifId = timelineNotifIdFor(ev.id);
  const ln = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.LocalNotifications : null;

  if (willEnable) {
    const targetMs = new Date(`${ev.date}T09:30:00+03:00`).getTime();
    const dayBeforeMs = targetMs - 24 * 60 * 60 * 1000;
    const scheduleAt = new Date(dayBeforeMs > Date.now() + 60000 ? dayBeforeMs : Math.max(Date.now() + 60000, targetMs));

    if (isNativeIosApp() && ln) {
      try {
        const perm = await ln.requestPermissions();
        if (perm?.display !== 'granted') return { ok: false, enabled: false, reason: 'denied' };
        await ln.cancel({ notifications: [{ id: notifId }] }).catch(() => {});
        await ln.schedule({
          notifications: [
            {
              id: notifId,
              title: ev.title || 'YKS 2027 Hatırlatma',
              body: ev.desc || 'YKS 2027 takvim aşaması yaklaşıyor.',
              schedule: { at: scheduleAt, allowWhileIdle: true },
            },
          ],
        });
      } catch (err) {
        return { ok: false, enabled: false, reason: err?.message || 'error' };
      }
    } else if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        /* ignore */
      }
    }
    map[ev.id] = true;
    saveTimelineReminderMap(map);
    return { ok: true, enabled: true, native: isNativeIosApp() && Boolean(ln) };
  }

  if (isNativeIosApp() && ln) {
    try {
      await ln.cancel({ notifications: [{ id: notifId }] });
    } catch {
      /* ignore */
    }
  }
  delete map[ev.id];
  saveTimelineReminderMap(map);
  return { ok: true, enabled: false, native: isNativeIosApp() && Boolean(ln) };
}

export async function scheduleAllTimelineMilestones(events = []) {
  const upcoming = (events || []).filter((ev) => new Date(`${ev.date}T10:00:00+03:00`).getTime() > Date.now() + 60000);
  const map = getTimelineReminderMap();
  const ln = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.LocalNotifications : null;

  if (isNativeIosApp() && ln) {
    try {
      const perm = await ln.requestPermissions();
      if (perm?.display !== 'granted') return { ok: false, count: 0, reason: 'denied' };
      const notifications = upcoming.map((ev) => {
        const targetMs = new Date(`${ev.date}T09:30:00+03:00`).getTime();
        const dayBeforeMs = targetMs - 24 * 60 * 60 * 1000;
        return {
          id: timelineNotifIdFor(ev.id),
          title: ev.title || 'YKS 2027 Hatırlatma',
          body: ev.desc || 'YKS 2027 takvim aşaması yaklaşıyor.',
          schedule: { at: new Date(dayBeforeMs > Date.now() + 60000 ? dayBeforeMs : targetMs), allowWhileIdle: true },
        };
      });
      await ln.cancel({ notifications: notifications.map((n) => ({ id: n.id })) }).catch(() => {});
      if (notifications.length) await ln.schedule({ notifications });
    } catch (err) {
      return { ok: false, count: 0, reason: err?.message || 'error' };
    }
  } else if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch {
      /* ignore */
    }
  }

  for (const ev of upcoming) map[ev.id] = true;
  saveTimelineReminderMap(map);
  return { ok: true, count: upcoming.length, native: isNativeIosApp() && Boolean(ln) };
}

export function initIosNativeBridge() {
  initOfflineStatusPill();

  if (!isNativeIosApp()) return;
  const plugins = window.Capacitor?.Plugins || {};

  document.documentElement.classList.add('is-capacitor-ios');
  initNativeExternalLinkHandler();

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
