/**
 * TercihAtlas Pro — Native iOS StoreKit 2 Bridge, Smart Freemium Gate & Apple HIG Paywall (v185)
 *
 * Smart Enforcement Rules:
 *  - When App Store Connect IAP products (`com.tercihatlas.pro.season2027`, `com.tercihatlas.pro.monthly`)
 *    are LIVE (`storeHasLiveProducts === true`), Pro gates automatically activate for non-Pro users
 *    and unlock immediately upon real StoreKit 2 purchase or restore!
 *  - Before App Store Connect IAP products are published (Personal Team / local testing),
 *    all features remain open by default, AND a local "Pro Kilitlerini Önizle" switch inside
 *    Settings -> TercihAtlas Pro lets the developer preview the exact Day-1 locked experience!
 */

import { escapeHtml } from './utils.js?v=198';
import { SF_SYM } from './sf-symbols.js?v=186';

// Master release switch: v1.0.0 launches 100% Free (Apple Guideline 2.1 clean).
// Flip to `true` in v1.1.0 once App Store Connect IAP products & Paid Apps Agreement are active.
export const PRO_PAYWALL_ENABLED = false;

export const PRO_PRODUCT_IDS = {
  season: 'com.tercihatlas.pro.season2027',
  monthly: 'com.tercihatlas.pro.monthly',
};

const PRO_CACHE_KEY = 'tercihatlas_pro_entitlement_v1';
const PRO_PREVIEW_LOCK_KEY = 'tercihatlas_pro_preview_lock_v1';

// Runtime store snapshot populated on boot via StoreKit 2
let runtimeStoreProducts = [];
let runtimeStoreChecked = false;
let runtimeIsDebugBuild = true;
let entitlementListenerBound = false;

const PRO_FEATURES = [
  {
    id: 'mistakes',
    icon: SF_SYM.camera,
    tint: '#FF2D55',
    title: 'Sınırsız Akıllı Hata Defteri & Tekrar Kutusu',
    sub: 'İlk 10 soru ücretsiz; Pro’da sınırsız yanlış soru fotoğrafı + 3g/7g/14g aralıklı tekrar.',
  },
  {
    id: 'probability',
    icon: SF_SYM.target,
    tint: '#007AFF',
    title: '2027 Yerleşme Olasılığı & Net Açığı Raporu',
    sub: 'Her bölümde mevcut netlerinle kişisel % olasılık, TYT/AYT net açığı ve trend radarı.',
  },
  {
    id: 'exams',
    icon: SF_SYM.chart,
    tint: '#34C759',
    title: 'Sınırsız Deneme, Ders Bazlı Grafik & Kurum PDF',
    sub: 'İlk 3 deneme ücretsiz; Pro’da sınırsız deneme geçmişi, ders grafiği ve otomatik PDF okuyucu.',
  },
  {
    id: 'wizard',
    icon: SF_SYM.wand,
    tint: '#5856D6',
    title: '24’lü ÖSYM Sihirbazı & AİS Kod Asistanı',
    sub: 'Baraj korumalı 24’lü taslak üret ve tercih haftasında 9 haneli kodları hatasız gir.',
  },
  {
    id: 'whatif',
    icon: SF_SYM.sliders,
    tint: '#FF9500',
    title: '+Net Simülatörü, 9:16 Poster & Sınırsız Senaryo',
    sub: 'Canlı +Net kaydırıcıları, Hedefim 2027 Story kartı, Veli Karnesi ve Zaman Makinesi.',
  },
];

function getStorePlugin() {
  return typeof window !== 'undefined' ? window.Capacitor?.Plugins?.TercihAtlasStore || null : null;
}

export function getCachedProStatus() {
  try {
    const raw = localStorage.getItem(PRO_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return {
      isPro: Boolean(parsed?.isPro),
      activeProductIds: Array.isArray(parsed?.activeProductIds) ? parsed.activeProductIds : [],
      expiresAt: parsed?.expiresAt || '',
    };
  } catch {
    return { isPro: false, activeProductIds: [], expiresAt: '' };
  }
}

function saveCachedProStatus(status) {
  try {
    localStorage.setItem(
      PRO_CACHE_KEY,
      JSON.stringify({
        isPro: Boolean(status?.isPro),
        activeProductIds: Array.isArray(status?.activeProductIds) ? status.activeProductIds : [],
        expiresAt: status?.expiresAt || '',
        checkedAt: new Date().toISOString(),
      }),
    );
  } catch {
    /* ignore */
  }
}

export function isProPreviewLockEnabled() {
  try {
    return localStorage.getItem(PRO_PREVIEW_LOCK_KEY) === '1';
  } catch {
    return false;
  }
}

export function setProPreviewLockEnabled(enabled) {
  try {
    localStorage.setItem(PRO_PREVIEW_LOCK_KEY, enabled ? '1' : '0');
  } catch {
    /* ignore */
  }
}

export function hasLiveStoreKitProducts() {
  return runtimeStoreProducts.length > 0;
}

/**
 * Returns true when Pro feature locks should be enforced right now:
 *  - Never locked if user already owns Pro (`isPro === true`).
 *  - Locked automatically once App Store Connect IAP products are live (`runtimeStoreProducts.length > 0`).
 *  - Also locked when developer toggles "Pro Kilitlerini Önizle" locally before launch.
 */
export function isProFeatureLocked() {
  if (!PRO_PAYWALL_ENABLED) return false;
  const ent = getCachedProStatus();
  if (ent.isPro) return false;
  if (hasLiveStoreKitProducts()) return true;
  return isProPreviewLockEnabled();
}

export function renderProBadgeHtml({ compact = false } = {}) {
  if (!PRO_PAYWALL_ENABLED || !isProFeatureLocked()) return '';
  return `<span class="ta-pro-pill ${compact ? 'is-compact' : ''}">PRO</span>`;
}

/**
 * Boots StoreKit 2 state quietly: fetches active entitlements AND checks whether
 * App Store Connect products are published yet.
 */
export async function refreshStoreKitEntitlement({ onUpdate } = {}) {
  if (!PRO_PAYWALL_ENABLED) return getCachedProStatus();
  const plugin = getStorePlugin();
  if (!plugin) return getCachedProStatus();
  if (!entitlementListenerBound && typeof plugin.addListener === 'function') {
    entitlementListenerBound = true;
    try {
      plugin.addListener('entitlementUpdated', (status) => {
        if (status && typeof status.isPro === 'boolean') {
          saveCachedProStatus(status);
          onUpdate?.(getCachedProStatus());
        }
      });
    } catch {
      /* ignore */
    }
  }
  try {
    const [entRes, prodRes] = await Promise.all([
      typeof plugin.getEntitlement === 'function' ? plugin.getEntitlement().catch(() => null) : null,
      typeof plugin.getProducts === 'function'
        ? plugin.getProducts({ productIds: [PRO_PRODUCT_IDS.season, PRO_PRODUCT_IDS.monthly] }).catch(() => null)
        : null,
    ]);
    runtimeStoreChecked = true;
    const prevLive = runtimeStoreProducts.length > 0;
    const prevPro = getCachedProStatus().isPro;

    if (typeof prodRes?.isDebugBuild === 'boolean') {
      runtimeIsDebugBuild = prodRes.isDebugBuild;
    }
    if (Array.isArray(prodRes?.products)) {
      runtimeStoreProducts = prodRes.products;
    }
    if (entRes && typeof entRes.isPro === 'boolean') {
      saveCachedProStatus(entRes);
    }

    const nowLive = runtimeStoreProducts.length > 0;
    const nowPro = getCachedProStatus().isPro;
    if (prevLive !== nowLive || prevPro !== nowPro) {
      onUpdate?.(getCachedProStatus());
    }
  } catch {
    /* ignore */
  }
  return getCachedProStatus();
}

/**
 * Checks whether a Pro-gated action can run; if locked, opens the Pro paywall
 * highlighting the exact feature the user tapped and returns false.
 */
export function guardProFeature(
  featureLabel,
  { playHapticFn, showToastFn, onOpenPrivacy, onEntitlementChange } = {},
) {
  if (!PRO_PAYWALL_ENABLED || !isProFeatureLocked()) return true;
  playHapticFn?.('step');
  openTercihAtlasProModal({
    highlightReason: featureLabel || '',
    playHapticFn,
    showToastFn,
    onOpenPrivacy,
    onEntitlementChange,
  });
  return false;
}

export async function openTercihAtlasProModal({
  highlightReason = '',
  playHapticFn,
  showToastFn,
  onOpenPrivacy,
  onEntitlementChange,
} = {}) {
  const plugin = getStorePlugin();
  let loading = Boolean(plugin) && !runtimeStoreChecked;
  let busy = false;
  let products = [...runtimeStoreProducts];
  let entitlement = getCachedProStatus();
  let selectedId = PRO_PRODUCT_IDS.season;

  let overlay = document.getElementById('proPaywallOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'proPaywallOverlay';
    overlay.className = 'modal-overlay pro-paywall-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
  }

  const closeModal = () => {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', onKeyDown);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    }
  };

  const renderModal = () => {
    const seasonProd = products.find((p) => p.id === PRO_PRODUCT_IDS.season) || null;
    const monthlyProd = products.find((p) => p.id === PRO_PRODUCT_IDS.monthly) || null;
    const hasLiveStoreProducts = Boolean(seasonProd || monthlyProd);
    const previewLocked = !hasLiveStoreProducts && isProPreviewLockEnabled();

    if (hasLiveStoreProducts && !products.some((p) => p.id === selectedId)) {
      selectedId = (seasonProd || monthlyProd).id;
    }

    const featuresHtml = PRO_FEATURES.map(
      (f) => `<div class="pro-feat-row">
        <span class="pro-feat-ic" style="background:${f.tint};">${f.icon}</span>
        <div class="pro-feat-copy">
          <strong>${escapeHtml(f.title)}</strong>
          <span>${escapeHtml(f.sub)}</span>
        </div>
      </div>`,
    ).join('');

    let offerBlockHtml = '';
    if (entitlement.isPro) {
      offerBlockHtml = `
        <div class="pro-active-banner">
          <div class="pro-active-ic">${SF_SYM.checkCircle}</div>
          <div>
            <strong>TercihAtlas Pro Aktif</strong>
            <span>Tüm YKS 2027 Pro araçlarına sınırsız erişimin açık. Desteğin için teşekkürler!</span>
          </div>
        </div>`;
    } else if (loading) {
      offerBlockHtml = `
        <div class="pro-loading-box">
          <span>App Store paket bilgileri kontrol ediliyor...</span>
        </div>`;
    } else if (hasLiveStoreProducts) {
      const cards = [
        seasonProd
          ? {
              id: seasonProd.id,
              badge: 'EN AVANTAJLI · TEK SEFERLİK',
              title: seasonProd.displayName || 'YKS 2027 Sezon Paketi',
              sub: 'Abonelik yok · Tek ödeme, tüm sezon sınırsız',
              price: seasonProd.displayPrice,
            }
          : null,
        monthlyProd
          ? {
              id: monthlyProd.id,
              badge: 'ESNEK PLAN',
              title: monthlyProd.displayName || 'Aylık Pro',
              sub: 'Her ay otomatik yenilenir · İstediğin zaman iptal et',
              price: `${monthlyProd.displayPrice} / ay`,
            }
          : null,
      ].filter(Boolean);

      offerBlockHtml = `
        <div class="pro-plan-grid">
          ${cards
            .map(
              (c) => `<button type="button" class="pro-plan-card ${selectedId === c.id ? 'is-selected' : ''}" data-pro-pick="${escapeHtml(c.id)}">
                <div class="pro-plan-top">
                  <span class="pro-plan-badge">${escapeHtml(c.badge)}</span>
                  <strong class="pro-plan-price tabular">${escapeHtml(c.price)}</strong>
                </div>
                <div class="pro-plan-title">${escapeHtml(c.title)}</div>
                <div class="pro-plan-sub">${escapeHtml(c.sub)}</div>
              </button>`,
            )
            .join('')}
        </div>
        <button type="button" class="btn btn-primary pro-buy-cta" id="proPurchaseBtn" ${busy ? 'disabled' : ''}>
          ${busy ? 'App Store’a bağlanılıyor...' : 'TercihAtlas Pro’ya Geç'}
        </button>`;
    } else if (!runtimeIsDebugBuild && plugin) {
      // Production App Store build offline / temporary StoreKit fetch failure — zero dev text!
      offerBlockHtml = `
        <div class="pro-early-access-card">
          <div class="pro-early-top">
            <span class="pro-early-pill">${SF_SYM.info} APP STORE BAĞLANTISI GEREKLİ</span>
          </div>
          <p class="pro-early-desc">
            App Store paket fiyatları şu an yüklenemedi. İnternet bağlantını kontrol edip tekrar deneyebilir veya daha önceki satın alımını geri yükleyebilirsin.
          </p>
          <button type="button" class="btn btn-sm btn-primary pro-preview-toggle-btn" id="proRetryFetchBtn" ${busy ? 'disabled' : ''}>
            Paketleri Tekrar Yükle
          </button>
        </div>`;
    } else {
      // Pre-launch / Debug build preview cards (never shown in Release builds when StoreKit is live!)
      const previewCards = [
        {
          id: PRO_PRODUCT_IDS.season,
          badge: 'EN AVANTAJLI · TEK SEFERLİK',
          title: 'YKS 2027 Sezon Paketi',
          sub: 'Abonelik yok · Tüm YKS 2027 sezonu boyunca açık',
          price: '149,99 ₺',
        },
        {
          id: PRO_PRODUCT_IDS.monthly,
          badge: 'ESNEK PLAN',
          title: 'TercihAtlas Pro Aylık',
          sub: 'İstediğin zaman iOS Ayarlar’dan tek tıkla iptal',
          price: '49,99 ₺ / ay',
        },
      ];

      offerBlockHtml = `
        <div class="pro-plan-grid">
          ${previewCards
            .map(
              (c) => `<button type="button" class="pro-plan-card ${selectedId === c.id ? 'is-selected' : ''}" data-pro-pick="${escapeHtml(c.id)}">
                <div class="pro-plan-top">
                  <span class="pro-plan-badge">${escapeHtml(c.badge)}</span>
                  <strong class="pro-plan-price tabular">${escapeHtml(c.price)}</strong>
                </div>
                <div class="pro-plan-title">${escapeHtml(c.title)}</div>
                <div class="pro-plan-sub">${escapeHtml(c.sub)}</div>
              </button>`,
            )
            .join('')}
        </div>
        <div class="pro-early-access-card">
          <div class="pro-early-top">
            <span class="pro-early-pill">${SF_SYM.checkCircle} ${previewLocked ? 'PRO KİLİT ÖNİZLEME MODU AKTİF' : 'ERKEN ERİŞİM · TÜM ÖZELLİKLER AÇIK'}</span>
          </div>
          <p class="pro-early-desc">
            ${previewLocked
              ? 'Şu an App Store’daki ücretsiz kullanıcı deneyimini önizliyorsun. 24 Aralık’ta App Store Connect ürünlerin açıldığında burada gerçek Apple Pay butonu otomatik aktif olur.'
              : 'App Store ürünleri henüz yayında olmadığı için tüm Pro araçlar şu an açık. Aşağıdan kilit önizleme modunu açıp kullanıcıların nasıl göreceğini test edebilirsin.'}
          </p>
          <button type="button" class="btn btn-sm ${previewLocked ? 'btn-soft' : 'btn-primary'} pro-preview-toggle-btn" id="proTogglePreviewLockBtn">
            ${previewLocked ? 'Kilit Önizlemesini Kapat (Her Şeyi Aç)' : 'Pro Kilitlerini Önizle (Kullanıcı Gözüyle Gör)'}
          </button>
        </div>`;
    }

    overlay.innerHTML = `
      <div class="modal pro-paywall-modal" role="dialog" aria-modal="true" aria-labelledby="proPaywallTitle">
        <div class="pro-paywall-hero">
          <button type="button" class="drawer-close-circle pro-close-btn" id="proPaywallCloseBtn" aria-label="Kapat">
            <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
          <div class="pro-crown-badge">${SF_SYM.gem}</div>
          <div class="pro-eyebrow">TERCİHATLAS PRO · YKS 2027</div>
          <h3 id="proPaywallTitle">${highlightReason ? escapeHtml(highlightReason) : 'Tercih ve Deneme Gücünü Aç'}</h3>
          <p class="pro-hero-sub">
            ${highlightReason
              ? 'Bu gelişmiş araç TercihAtlas Pro paketine dâhildir. Tek seferlik Sezon Paketiyle tüm Pro araçları aç.'
              : '21.493 program ve temel hesaplama her zaman ücretsizdir. Pro araçlarla tercih haftasını şansa bırakma.'}
          </p>
        </div>

        <div class="pro-paywall-body">
          <div class="pro-features-list">${featuresHtml}</div>
          ${offerBlockHtml}

          <div class="pro-legal-bar">
            <button type="button" class="pro-legal-link" id="proRestoreBtn" ${busy ? 'disabled' : ''}>Satın Alımları Geri Yükle</button>
            <span>·</span>
            <button type="button" class="pro-legal-link" id="proPrivacyLinkBtn">Gizlilik Politikası</button>
          </div>
          ${hasLiveStoreProducts
            ? `<p class="pro-legal-fine">Ödeme onaylandığında Apple ID hesabınızdan tahsil edilir. Aylık abonelikler dönem bitiminden en az 24 saat önce iOS Ayarlar → Abonelikler’den iptal edilmediği sürece yenilenir. Sezon Paketi tek seferlik ödemedir.</p>`
            : ''}
        </div>
      </div>`;

    overlay.querySelector('#proPaywallCloseBtn')?.addEventListener('click', closeModal);

    overlay.querySelectorAll('[data-pro-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedId = btn.dataset.proPick || PRO_PRODUCT_IDS.season;
        playHapticFn?.('tick');
        renderModal();
      });
    });

    overlay.querySelector('#proRetryFetchBtn')?.addEventListener('click', async () => {
      if (!plugin || busy) return;
      loading = true;
      renderModal();
      try {
        const [prodRes, entRes] = await Promise.all([
          plugin.getProducts({ productIds: [PRO_PRODUCT_IDS.season, PRO_PRODUCT_IDS.monthly] }).catch(() => ({ products: [] })),
          plugin.getEntitlement().catch(() => entitlement),
        ]);
        if (typeof prodRes?.isDebugBuild === 'boolean') runtimeIsDebugBuild = prodRes.isDebugBuild;
        products = Array.isArray(prodRes?.products) ? prodRes.products : [];
        runtimeStoreProducts = [...products];
        if (entRes && typeof entRes.isPro === 'boolean') {
          entitlement = entRes;
          saveCachedProStatus(entitlement);
          onEntitlementChange?.(entitlement);
        }
      } finally {
        loading = false;
        if (overlay.classList.contains('open')) renderModal();
      }
    });

    overlay.querySelector('#proTogglePreviewLockBtn')?.addEventListener('click', () => {
      const next = !isProPreviewLockEnabled();
      setProPreviewLockEnabled(next);
      playHapticFn?.('commit');
      onEntitlementChange?.(entitlement);
      renderModal();
      showToastFn?.(
        next
          ? 'Pro kilit önizlemesi açıldı — artık 6 Pro özellikte PRO rozetini ve kilidi görebilirsin!'
          : 'Pro kilit önizlemesi kapatıldı — tüm özellikler tekrar açık.',
        next ? 'info' : 'success',
      );
    });

    overlay.querySelector('#proPurchaseBtn')?.addEventListener('click', async () => {
      if (!plugin || busy) return;
      busy = true;
      playHapticFn?.('step');
      renderModal();
      try {
        const res = await plugin.purchase({ productId: selectedId });
        if (res?.status === 'purchased') {
          entitlement = res.entitlement || { isPro: true, activeProductIds: [selectedId] };
          saveCachedProStatus(entitlement);
          onEntitlementChange?.(entitlement);
          playHapticFn?.('commit');
          showToastFn?.('TercihAtlas Pro aktif edildi! Başarılar dileriz.', 'success');
        } else if (res?.status === 'pending') {
          showToastFn?.('Satın alma onayı bekleniyor (Aile İzni / Apple onayı).', 'info');
        } else if (res?.status === 'unavailable') {
          showToastFn?.(res.message || 'Ürün henüz mağazada aktif değil.', 'info');
        }
      } catch (err) {
        showToastFn?.(`Satın alma tamamlanamadı: ${err?.message || 'Bilinmeyen hata'}`, 'error');
      } finally {
        busy = false;
        renderModal();
      }
    });

    overlay.querySelector('#proRestoreBtn')?.addEventListener('click', async () => {
      if (!plugin) {
        showToastFn?.('Satın alım geri yükleme yalnızca iOS App Store sürümünde çalışır.', 'info');
        return;
      }
      if (busy) return;
      busy = true;
      playHapticFn?.('step');
      renderModal();
      try {
        const res = await plugin.restore();
        const ent = res?.entitlement || { isPro: false };
        entitlement = ent;
        saveCachedProStatus(ent);
        onEntitlementChange?.(ent);
        if (ent.isPro) {
          playHapticFn?.('commit');
          showToastFn?.('TercihAtlas Pro satın alımın geri yüklendi!', 'success');
        } else {
          showToastFn?.('Bu Apple ID üzerinde aktif Pro satın alımı bulunamadı.', 'info');
        }
      } catch (err) {
        showToastFn?.(`Geri yükleme başarısız: ${err?.message || 'Tekrar dene'}`, 'error');
      } finally {
        busy = false;
        renderModal();
      }
    });

    overlay.querySelector('#proPrivacyLinkBtn')?.addEventListener('click', () => {
      closeModal();
      onOpenPrivacy?.();
    });
  };

  overlay.onclick = (e) => {
    if (e.target === overlay) closeModal();
  };

  renderModal();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.addEventListener('keydown', onKeyDown);

  if (plugin && !runtimeStoreChecked) {
    try {
      const [prodRes, entRes] = await Promise.all([
        plugin.getProducts({ productIds: [PRO_PRODUCT_IDS.season, PRO_PRODUCT_IDS.monthly] }).catch(() => ({ products: [] })),
        plugin.getEntitlement().catch(() => entitlement),
      ]);
      runtimeStoreChecked = true;
      if (typeof prodRes?.isDebugBuild === 'boolean') {
        runtimeIsDebugBuild = prodRes.isDebugBuild;
      }
      products = Array.isArray(prodRes?.products) ? prodRes.products : [];
      runtimeStoreProducts = [...products];
      if (entRes && typeof entRes.isPro === 'boolean') {
        entitlement = entRes;
        saveCachedProStatus(entitlement);
      }
    } finally {
      loading = false;
      if (overlay.classList.contains('open')) renderModal();
    }
  }
}
