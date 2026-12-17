/**
 * TercihAtlas Pro — Native iOS StoreKit 2 Bridge & Apple HIG Paywall Sheet (v184)
 * - Talks directly to `window.Capacitor.Plugins.TercihAtlasStore` (StoreKit 2 in AppDelegate.swift)
 * - Products:
 *   1) com.tercihatlas.pro.season2027  (Non-Consumable · YKS 2027 Sezon Paketi · Tek Seferlik)
 *   2) com.tercihatlas.pro.monthly     (Auto-Renewable · Aylık Pro)
 * - Guideline 2.1 & 3.1.1 safe:
 *   When App Store Connect products are NOT yet published (e.g. Personal Team / v1.0 launch),
 *   displays a clean "Erken Erişim — Tüm Pro Özellikler Açık" experience with zero dead purchase buttons.
 *   The moment products go live in App Store Connect, live TL prices and real Apple Pay sheets activate automatically!
 */

import { escapeHtml } from './utils.js?v=40';
import { SF_SYM } from './sf-symbols.js?v=181';

export const PRO_PRODUCT_IDS = {
  season: 'com.tercihatlas.pro.season2027',
  monthly: 'com.tercihatlas.pro.monthly',
};

const PRO_CACHE_KEY = 'tercihatlas_pro_entitlement_v1';

const PRO_FEATURES = [
  {
    icon: SF_SYM.wand,
    tint: '#5856D6',
    title: '24’lü Resmi ÖSYM Sihirbazı & AİS Asistanı',
    sub: 'Sürpriz / Hedef / Garanti dengeli taslak üret ve 9 haneli kodları hatasız gir.',
  },
  {
    icon: SF_SYM.sliders,
    tint: '#007AFF',
    title: 'Canlı +Net Etkisi Simülatörü & Kırık OBP',
    sub: 'Her ek netin 2026 sıralamana etkisini ve yeni açılan tercihlerini anlık gör.',
  },
  {
    icon: SF_SYM.chart,
    tint: '#34C759',
    title: 'Kurum Deneme PDF Okuyucu & Çalışma Halkaları',
    sub: 'Dershane PDF’lerinden otomatik net & kurum sırası çıkar, haftalık hedeflerini kapat.',
  },
  {
    icon: SF_SYM.sparkles,
    tint: '#FF2D55',
    title: '9:16 “Hedefim 2027” Poster & Veli Karnesi',
    sub: 'Instagram Story, WhatsApp ve rehberlik paylaşımı için yüksek çözünürlüklü kartlar.',
  },
  {
    icon: SF_SYM.layers,
    tint: '#FF9500',
    title: 'Sınırsız Senaryo, Zaman Makinesi & Bulut',
    sub: 'B planı listeleri oluştur, eski listelerine dön ve iPhone/iPad arasında eşitle.',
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

export async function refreshStoreKitEntitlement() {
  const plugin = getStorePlugin();
  if (!plugin || typeof plugin.getEntitlement !== 'function') {
    return getCachedProStatus();
  }
  try {
    const res = await plugin.getEntitlement();
    if (res && typeof res.isPro === 'boolean') {
      saveCachedProStatus(res);
      return res;
    }
  } catch {
    /* ignore */
  }
  return getCachedProStatus();
}

export async function openTercihAtlasProModal({ playHapticFn, showToastFn, onOpenPrivacy, onEntitlementChange } = {}) {
  const plugin = getStorePlugin();
  let loading = Boolean(plugin);
  let busy = false;
  let products = [];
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
    } else {
      offerBlockHtml = `
        <div class="pro-early-access-card">
          <div class="pro-early-top">
            <span class="pro-early-pill">${SF_SYM.checkCircle} ERKEN ERİŞİM · TÜM ÖZELLİKLER AÇIK</span>
          </div>
          <p class="pro-early-desc">
            v1.0 lansman döneminde yukarıdaki <strong>tüm Pro araçlar ücretsiz</strong> olarak kullanıma açıktır. StoreKit 2 altyapısı hazırdır; App Store paketleri aktif edildiğinde fiyatlar burada doğrudan Apple üzerinden görünür.
          </p>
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
          <h3 id="proPaywallTitle">Tercih ve Deneme Gücünü Aç</h3>
          <p class="pro-hero-sub">21.493 program ve temel hesaplama her zaman ücretsizdir. Pro araçlarla tercih haftasını şansa bırakma.</p>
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

  if (plugin) {
    try {
      const [prodRes, entRes] = await Promise.all([
        plugin.getProducts({ productIds: [PRO_PRODUCT_IDS.season, PRO_PRODUCT_IDS.monthly] }).catch(() => ({ products: [] })),
        plugin.getEntitlement().catch(() => entitlement),
      ]);
      products = Array.isArray(prodRes?.products) ? prodRes.products : [];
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
