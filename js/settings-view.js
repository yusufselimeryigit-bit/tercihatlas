/**
 * TercihAtlas — v136 App Store Ready iOS 26 "Ayarlar" (Settings) Tab
 * Grouped inset Apple Settings architecture covering Guest-First & Firebase Auth Account,
 * Per-User Cloud Sync, In-App Permanent Account Deletion (Guideline 5.1.1(v)),
 * YKS Tools, Appearance/Haptics, Data Backup/Restore, and App Store Legal & Privacy.
 */

import { TR_PROVINCES } from './turkey-map-guide.js?v=179';
import { SF_SYM } from './sf-symbols.js?v=196';

const ACCENT_OPTIONS = [
  { id: 'blue', label: 'Apple Mavi', hex: '#007AFF' },
  { id: 'indigo', label: 'İndigo', hex: '#5856D6' },
  { id: 'purple', label: 'Mor', hex: '#AF52DE' },
  { id: 'rose', label: 'Gül', hex: '#FF2D55' },
  { id: 'orange', label: 'Turuncu', hex: '#FF9500' },
  { id: 'green', label: 'Yeşil', hex: '#34C759' },
  { id: 'graphite', label: 'Grafit', hex: '#636366' },
];

const SURFACE_OPTIONS = [
  { id: 'classic', label: 'Klasik' },
  { id: 'aurora', label: 'Aurora' },
  { id: 'contrast', label: 'Kontrast' },
];

const THEME_OPTIONS = [
  { id: 'light', label: 'Açık' },
  { id: 'dark', label: 'Koyu' },
  { id: 'system', label: 'Sistem' },
];

const CHEVRON_SVG = `<svg class="ios-set-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`;

function getInitials(name) {
  const parts = String(name || 'Ö')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return 'Ö';
  if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase('tr');
  return (parts[0][0] + parts[parts.length - 1][0]).toLocaleUpperCase('tr');
}

export function renderSettingsViewHtml({
  state,
  authUser = null,
  syncStatus = 'local',
  syncMessage = 'Yalnızca Cihazda',
  currentTheme = 'light',
  currentAccent = 'blue',
  currentSurface = 'classic',
  hapticsEnabled = true,
  yksNotificationsEnabled = false,
  readOnlyShare = false,
  appVersion = '1.0.1',
  proEnabled = false,
  proStatus = null,
  proLocked = false,
  escapeHtml = (s) => String(s || ''),
} = {}) {
  const isSignedIn = Boolean(authUser?.uid);
  const displayName =
    state?.studentName || authUser?.displayName || (isSignedIn ? authUser.email?.split('@')[0] : '') || 'Öğrenci';
  const preferredPt = ['EA', 'SAY', 'SÖZ', 'DİL', 'TYT'].includes(state?.preferredScoreType)
    ? state.preferredScoreType
    : 'EA';
  const targetRank = Number(state?.targetRank) || 15000;
  const programCount = state?.programs?.length || 0;
  const examCount = state?.examHistory?.length || 0;
  const scenarioCount = state?.scenarios?.length || 1;
  const activeScenario =
    (state?.scenarios || []).find((s) => s.id === state?.activeScenarioId)?.name || 'Ana Plan';
  const snapshotCount = state?.snapshots?.length || 0;
  const obpVal = state?.myNets?.obp;
  const obpLabel =
    obpVal != null && Number.isFinite(Number(obpVal))
      ? `OBP ${Number(obpVal).toFixed(1).replace('.', ',')} (Dip. ${(Number(obpVal) / 5).toFixed(1).replace('.', ',')})`
      : 'OBP girilmedi';
  const usdTry = Number(state?.costSettings?.usdTry) || 38;
  const initials = getInitials(displayName);

  const syncTone =
    syncStatus === 'synced' || syncStatus === 'connected'
      ? 'is-ok'
      : syncStatus === 'error'
        ? 'is-err'
        : 'is-local';

  // Details are replaced on each settings render, so preserve current open
  // sections across theme, notification and profile changes without saving data.
  const disclosureOpen = (id, defaultOpen = false) => {
    const existing = typeof document !== 'undefined' ? document.querySelector(`#mainRoot details[data-settings-group="${id}"]`) : null;
    return (existing ? existing.open : defaultOpen) ? ' open' : '';
  };
  const disclosureHeader = (title, subtitle) => `<summary class="ta-polish-disclosure"><span class="ta-polish-disclosure-copy"><strong>${title}</strong><small>${subtitle}</small></span><span class="ta-polish-disclosure-chevron" aria-hidden="true"></span></summary>`;

  return `<div class="ios-settings-page ta-settings-overview">
    <!-- 1. Apple ID Style Account / Guest Hero -->
    ${!isSignedIn && !readOnlyShare
      ? `<section class="ios-settings-card ios-guest-cta-card">
          <div class="ios-guest-cta-top">
            <div class="ios-guest-avatar" aria-hidden="true">
              <img src="icon-192.png?v=82" alt="" />
            </div>
            <div class="ios-guest-cta-copy">
              <strong>TercihAtlas Hesabına Giriş Yap</strong>
              <span>Verilerin şu an yalnızca bu cihazda. Mac, iPad ve iPhone arasında şifreli eşitlemek için ücretsiz hesap aç.</span>
            </div>
          </div>
          <div class="ios-guest-cta-actions">
            <button type="button" class="btn btn-primary ios-guest-signin-btn" id="settingsOpenAuthBtn">Giriş Yap veya Hesap Oluştur</button>
          </div>
        </section>`
      : ''}

    <section class="ios-settings-card ios-settings-hero">
      <div class="ios-hero-top">
        <div class="ios-hero-avatar" aria-hidden="true">${escapeHtml(initials)}</div>
        <div class="ios-hero-meta">
          <strong>${escapeHtml(displayName)}</strong>
          <span>${isSignedIn ? `${escapeHtml(authUser.email || '')} · ` : 'Misafir Modu · '}${programCount} Tercih · ${examCount} Deneme · ${escapeHtml(obpLabel)}</span>
        </div>
      </div>

      <form class="ios-profile-form" id="settingsProfileForm">
        <div class="ios-field-group ios-field-full">
          <span>Ana Puan Türüm</span>
          <div class="ta-pt-picker-bar" role="radiogroup" aria-label="Ana puan türü">
            ${['EA', 'SAY', 'SÖZ', 'DİL', 'TYT']
              .map(
                (pt) =>
                  `<button type="button" class="ta-pt-pill ${preferredPt === pt ? 'active' : ''}" data-settings-pt="${pt}" ${readOnlyShare ? 'disabled' : ''}>${pt}</button>`,
              )
              .join('')}
          </div>
        </div>
        <label class="ios-field-group">
          <span>Kullanıcı Adı / Ad Soyad</span>
          <input
            type="text"
            id="settingsNameInput"
            class="input"
            value="${escapeHtml(state?.studentName || authUser?.displayName || '')}"
            placeholder="Adın Soyadın"
            maxlength="48"
            ${readOnlyShare ? 'disabled' : ''}
          />
        </label>
        <label class="ios-field-group">
          <span>Hedef ${escapeHtml(preferredPt)} Sıralaması</span>
          <input
            type="number"
            id="settingsTargetRankInput"
            class="input tabular"
            min="1"
            max="3000000"
            step="1"
            value="${targetRank}"
            placeholder="Örn. 15000"
            ${readOnlyShare ? 'disabled' : ''}
          />
        </label>
        <label class="ios-field-group ios-field-full">
          <span class="sf-inline-lbl">${SF_SYM.home} Ev Şehrim (Şehir dışı yol &amp; yurt farkı + Türkiye Haritası için)</span>
          <select id="settingsHomeCitySelect" class="select" ${readOnlyShare ? 'disabled' : ''}>
            <option value="">Belirtilmedi</option>
            ${TR_PROVINCES.filter((pr) => pr.key !== 'KKTC')
              .map(
                (pr) =>
                  `<option value="${escapeHtml(pr.name)}" ${state?.homeCity === pr.name ? 'selected' : ''}>${escapeHtml(pr.name)}</option>`,
              )
              .join('')}
          </select>
        </label>
        ${!readOnlyShare
          ? `<button type="submit" class="btn btn-primary ios-save-profile-btn" id="settingsSaveProfileBtn">Profili Kaydet</button>`
          : ''}
      </form>
    </section>

    <!-- 2. Hesap & Bulut Eşitleme -->
    <section class="ios-settings-section">
      <div class="ios-settings-label">Hesap &amp; Bulut Eşitleme</div>
      <div class="ios-settings-group">
        ${isSignedIn
          ? `<button type="button" class="ios-set-row" id="settingsSyncNowBtn">
              <span class="ios-set-ic" style="background:#007AFF;">${SF_SYM.cloud}</span>
              <div class="ios-set-body">
                <strong>Şifreli Bulut Senkronizasyonu</strong>
                <span>Hesabın tüm cihazlarında gerçek zamanlı eşitlenir</span>
              </div>
              <span class="ios-sync-pill ${syncTone}">${escapeHtml(syncMessage)}</span>
            </button>

            ${!authUser.emailVerified
              ? `<button type="button" class="ios-set-row" id="settingsVerifyEmailBtn">
                  <span class="ios-set-ic" style="background:#FF9500;">${SF_SYM.mail}</span>
                  <div class="ios-set-body">
                    <strong>E-posta Adresini Doğrula</strong>
                    <span>Doğrulama bağlantısını tekrar gönder</span>
                  </div>
                  ${CHEVRON_SVG}
                </button>`
              : ''}

            <button type="button" class="ios-set-row" id="settingsResetPasswordBtn">
              <span class="ios-set-ic" style="background:#5856D6;">${SF_SYM.key}</span>
              <div class="ios-set-body">
                <strong>Şifre Değiştir / Sıfırla</strong>
                <span>${escapeHtml(authUser.email || '')} adresine bağlantı gönder</span>
              </div>
              ${CHEVRON_SVG}
            </button>

            <button type="button" class="ios-set-row" id="settingsSignOutBtn">
              <span class="ios-set-ic" style="background:#8E8E93;">${SF_SYM.signOut}</span>
              <div class="ios-set-body">
                <strong>Oturumu Kapat</strong>
                <span>Bulut bağlantısını kapatıp Misafir Moduna dön</span>
              </div>
              ${CHEVRON_SVG}
            </button>

            <button type="button" class="ios-set-row is-destructive" id="settingsDeleteAccountBtn">
              <span class="ios-set-ic" style="background:#FF3B30;">${SF_SYM.warning}</span>
              <div class="ios-set-body">
                <strong>Hesabımı Kalıcı Olarak Sil</strong>
                <span>Hesabını ve buluttaki tüm verilerini geri alınamaz biçimde siler</span>
              </div>
              ${CHEVRON_SVG}
            </button>`
          : `<button type="button" class="ios-set-row" id="settingsOpenAuthRowBtn">
              <span class="ios-set-ic" style="background:#007AFF;">${SF_SYM.cloud}</span>
              <div class="ios-set-body">
                <strong>Bulut Senkronizasyonu</strong>
                <span>Hesap oluşturarak Mac, iPad ve iPhone’da otomatik eşitle</span>
              </div>
              <span class="ios-sync-pill is-local">Misafir</span>
              ${CHEVRON_SVG}
            </button>`}
      </div>
    </section>

    <!-- 4. Görünüm & Deneyim -->
    <details class="ios-settings-section ta-settings-group" data-settings-group="appearance"${disclosureOpen('appearance', false)}>
      ${disclosureHeader('Görünüm &amp; Deneyim', 'Tema, renkler, bildirimler ve diğer tercihler')}
      <div class="ios-settings-group">
        <div class="ios-set-row is-static ios-set-row-wrap">
          <div class="ios-set-row-lead">
            <span class="ios-set-ic" style="background:#1C1C1E;">${SF_SYM.moon}</span>
            <div class="ios-set-body">
              <strong>Görünüm Modu</strong>
              <span>Açık, OLED Koyu veya iOS sistem teması</span>
            </div>
          </div>
          <div class="segmented" role="group" aria-label="Görünüm modu">
            ${THEME_OPTIONS.map(
              (t) => `<button type="button" class="seg-btn seg-btn-sm ${currentTheme === t.id ? 'active' : ''}" data-settings-theme="${t.id}">${t.label}</button>`,
            ).join('')}
          </div>
        </div>

        <div class="ios-set-row is-static ios-set-row-wrap">
          <div class="ios-set-row-lead">
            <span class="ios-set-ic" style="background:#FF2D55;">${SF_SYM.palette}</span>
            <div class="ios-set-body">
              <strong>Vurgu Rengi</strong>
              <span>Buton ve seçim vurguları</span>
            </div>
          </div>
          <div class="ios-accent-dots" role="group" aria-label="Vurgu rengi">
            ${ACCENT_OPTIONS.map(
              (a) => `<button
                type="button"
                class="ios-accent-dot ${currentAccent === a.id ? 'active' : ''}"
                data-settings-accent="${a.id}"
                style="--dot-hex:${a.hex};"
                title="${escapeHtml(a.label)}"
                aria-label="${escapeHtml(a.label)}"
                aria-pressed="${currentAccent === a.id ? 'true' : 'false'}"
              ></button>`,
            ).join('')}
          </div>
        </div>

        <div class="ios-set-row is-static ios-set-row-wrap">
          <div class="ios-set-row-lead">
            <span class="ios-set-ic" style="background:#636366;">${SF_SYM.sparkles}</span>
            <div class="ios-set-body">
              <strong>Yüzey Stili</strong>
              <span>Cam ve kart kontrast yoğunluğu</span>
            </div>
          </div>
          <div class="segmented" role="group" aria-label="Yüzey stili">
            ${SURFACE_OPTIONS.map(
              (s) => `<button type="button" class="seg-btn seg-btn-sm ${currentSurface === s.id ? 'active' : ''}" data-settings-surface="${s.id}">${s.label}</button>`,
            ).join('')}
          </div>
        </div>

        <label class="ios-set-row" for="settingsHapticsToggle">
          <span class="ios-set-ic" style="background:#30B0C7;">${SF_SYM.haptics}</span>
          <div class="ios-set-body">
            <strong>Dokunsal Geri Bildirim</strong>
            <span>Seçim ve geçişlerde hafif titreşim hissi</span>
          </div>
          <span class="ios-switch-wrap">
            <input type="checkbox" id="settingsHapticsToggle" ${hapticsEnabled ? 'checked' : ''} />
            <span class="ios-switch-track" aria-hidden="true"></span>
          </span>
        </label>

        <label class="ios-set-row" for="settingsYksNotifToggle">
          <span class="ios-set-ic" style="background:#FF3B30;">${SF_SYM.bell}</span>
          <div class="ios-set-body">
            <strong>YKS 2027 Hatırlatıcı Bildirimleri</strong>
            <span>Başvuru, sınav, tercih haftası ve haftalık net hatırlatıcısı</span>
          </div>
          <span class="ios-switch-wrap">
            <input type="checkbox" id="settingsYksNotifToggle" ${yksNotificationsEnabled ? 'checked' : ''} />
            <span class="ios-switch-track" aria-hidden="true"></span>
          </span>
        </label>

        ${yksNotificationsEnabled
          ? `<button type="button" class="ios-set-row" id="settingsTestNotifBtn">
              <span class="ios-set-ic" style="background:#FF9500;">${SF_SYM.clock}</span>
              <div class="ios-set-body">
                <strong>Test Bildirimi Gönder (5 sn)</strong>
                <span>iPhone bildirimlerinin çalıştığını anında doğrula</span>
              </div>
              ${CHEVRON_SVG}
            </button>`
          : ''}

        <button type="button" class="ios-set-row" id="settingsReplaySplashBtn">
          <span class="ios-set-ic" style="background:#0E2042;">${SF_SYM.gem}</span>
          <div class="ios-set-body">
            <strong>Giriş Animasyonunu Oynat</strong>
            <span>Liquid Glass açılış logosunu tekrar izle</span>
          </div>
          ${CHEVRON_SVG}
        </button>



        <div class="ios-set-row is-static">
          <span class="ios-set-ic" style="background:#16A34A;">${SF_SYM.dollar}</span>
          <div class="ios-set-body">
            <strong>Bütçe Dolar Kuru (USD / ₺)</strong>
            <span>UOLP ve 4–5 yıllık bütçe hesaplarında baz kur</span>
          </div>
          <input
            type="number"
            id="settingsUsdRateInput"
            class="input tabular ios-eur-input"
            min="20"
            max="120"
            step="any"
            value="${usdTry}"
            aria-label="Dolar kuru"
            ${readOnlyShare ? 'disabled' : ''}
          />
        </div>
      </div>
    </details>

    <!-- 3. YKS & Tercih Araçları -->
    <details class="ios-settings-section ta-settings-group" data-settings-group="tools"${disclosureOpen('tools', false)}>
      ${disclosureHeader('YKS &amp; Tercih Araçları', 'Netlerim, planlar, raporlar ve paylaşım')}
      <div class="ios-settings-group">
        ${proEnabled
          ? `<button type="button" class="ios-set-row" id="settingsProBtn">
              <span class="ios-set-ic" style="background:linear-gradient(135deg,#FF9500,#FF2D55);">${SF_SYM.gem}</span>
              <div class="ios-set-body">
                <strong>TercihAtlas Pro</strong>
                <span>${proStatus?.isPro ? 'Pro paketin aktif · Tüm araçlar sınırsız' : proLocked ? 'YKS 2027 Sezon Paketi · Tüm Pro araçları aç' : 'Erken Erişim · Kilit önizlemesini buradan test et'}</span>
              </div>
              <span class="ios-set-val" style="color:${proStatus?.isPro ? 'var(--green)' : proLocked ? '#FF2D55' : 'var(--accent)'};font-weight:680;">${proStatus?.isPro ? 'Aktif ✓' : proLocked ? 'Pro’ya Geç' : 'Erken Erişim'}</span>
              ${CHEVRON_SVG}
            </button>`
          : ''}
        ${!readOnlyShare
          ? `<button type="button" class="ios-set-row" id="settingsOpenDraft24Btn">
              <span class="ios-set-ic" style="background:#5856D6;">${SF_SYM.wand}</span>
              <div class="ios-set-body">
                <strong>24’lü ÖSYM Taslak Sihirbazı ${proLocked ? '<span class="ta-pro-pill is-compact">PRO</span>' : ''}</strong>
                <span>Sıralamana göre dengeli, baraj kontrollü 24’lü liste kur</span>
              </div>
              ${CHEVRON_SVG}
            </button>`
          : ''}

        <button type="button" class="ios-set-row" id="settingsOpenMyNetsBtn">
          <span class="ios-set-ic" style="background:#34C759;">${SF_SYM.chart}</span>
          <div class="ios-set-body">
            <strong>Netlerim &amp; Deneme PDF</strong>
            <span>TYT/AYT netlerini ve OBP puanını düzenle</span>
          </div>
          <span class="ios-set-val tabular">${examCount} deneme</span>
          ${CHEVRON_SVG}
        </button>

        <button type="button" class="ios-set-row" id="settingsParentReportBtn">
          <span class="ios-set-ic" style="background:#007AFF;">${SF_SYM.doc}</span>
          <div class="ios-set-body">
            <strong>Veli &amp; Rehberlik Karnesi ${proLocked ? '<span class="ta-pro-pill is-compact">PRO</span>' : ''}</strong>
            <span>24’lü tercih özetini WhatsApp / PDF kartı olarak paylaş</span>
          </div>
          <span class="ios-set-val tabular">${programCount} tercih</span>
          ${CHEVRON_SVG}
        </button>

        <button type="button" class="ios-set-row" id="settingsStoryCardBtn">
          <span class="ios-set-ic" style="background:#FF2D55;">${SF_SYM.sparkles}</span>
          <div class="ios-set-body">
            <strong>“Hedefim 2027” Story Kartı ${proLocked ? '<span class="ta-pro-pill is-compact">PRO</span>' : ''}</strong>
            <span>9:16 Instagram Story &amp; WhatsApp durum posteri oluştur</span>
          </div>
          ${CHEVRON_SVG}
        </button>

        <button type="button" class="ios-set-row" id="settingsQrShareBtn">
          <span class="ios-set-ic" style="background:#30B0C7;">${SF_SYM.qrcode}</span>
          <div class="ios-set-body">
            <strong>QR Kod ile Listeni Paylaş</strong>
            <span>Arkadaşın veya rehber öğretmenin kamerayla anında okutsun</span>
          </div>
          <span class="ios-set-val tabular">${programCount} tercih</span>
          ${CHEVRON_SVG}
        </button>

        <button type="button" class="ios-set-row" id="settingsOpenScenariosBtn">
          <span class="ios-set-ic" style="background:#AF52DE;">${SF_SYM.layers}</span>
          <div class="ios-set-body">
            <strong>Senaryo Planları ${proLocked ? '<span class="ta-pro-pill is-compact">PRO</span>' : ''}</strong>
            <span>Aktif plan: ${escapeHtml(activeScenario)}</span>
          </div>
          <span class="ios-set-val tabular">${scenarioCount} plan</span>
          ${CHEVRON_SVG}
        </button>

        <button type="button" class="ios-set-row" id="settingsOpenSnapshotsBtn">
          <span class="ios-set-ic" style="background:#FF9500;">${SF_SYM.clock}</span>
          <div class="ios-set-body">
            <strong>Zaman Makinesi ${proLocked ? '<span class="ta-pro-pill is-compact">PRO</span>' : ''}</strong>
            <span>Eski tercih listesi anlık görüntülerine dön</span>
          </div>
          <span class="ios-set-val tabular">${snapshotCount} kayıt</span>
          ${CHEVRON_SVG}
        </button>
      </div>
    </details>

    <!-- 5. Veri Yönetimi -->
    <details class="ios-settings-section ta-settings-group" data-settings-group="data"${disclosureOpen('data', false)}>
      ${disclosureHeader('Veri Yönetimi', 'Yedekleme, geri yükleme ve liste yönetimi')}
      <div class="ios-settings-group">
        <button type="button" class="ios-set-row" id="settingsExportJsonBtn">
          <span class="ios-set-ic" style="background:#007AFF;">${SF_SYM.upload}</span>
          <div class="ios-set-body">
            <strong>JSON Yedeği İndir</strong>
            <span>Tüm tercihlerini ve netlerini dosya olarak sakla</span>
          </div>
          ${CHEVRON_SVG}
        </button>

        ${authUser?.uid && !readOnlyShare ? `<button type="button" class="ios-set-row" id="settingsExportConflictBtn">
          <span class="ios-set-ic" style="background:#5856D6;">${SF_SYM.upload}</span><div class="ios-set-body"><strong>Eşitleme Çakışması Yedekleri</strong><span>Varsa önceki yerel ve bulut kopyalarını indir</span></div>${CHEVRON_SVG}
        </button>` : ''}
        ${!readOnlyShare
          ? `<button type="button" class="ios-set-row" id="settingsImportJsonBtn">
              <span class="ios-set-ic" style="background:#34C759;">${SF_SYM.download}</span>
              <div class="ios-set-body">
                <strong>JSON Yedeğinden Geri Yükle</strong>
                <span>Daha önce kaydettiğin yedek dosyasını içe aktar</span>
              </div>
              ${CHEVRON_SVG}
            </button>
            <input type="file" id="settingsImportJsonInput" accept=".json,application/json" style="display:none;" />

            <button type="button" class="ios-set-row is-destructive" id="settingsClearListBtn">
              <span class="ios-set-ic" style="background:#FF3B30;">${SF_SYM.trash}</span>
              <div class="ios-set-body">
                <strong>Tercih Listesini Temizle</strong>
                <span>Aktif plandaki ${programCount} tercih programını kaldırır</span>
              </div>
              ${CHEVRON_SVG}
            </button>`
          : ''}
      </div>
    </details>

    <!-- 6. Hakkında & Yasal (App Store Zorunlu) -->
    <details class="ios-settings-section ta-settings-group" data-settings-group="legal"${disclosureOpen('legal', false)}>
      ${disclosureHeader('Hakkında &amp; Yasal', 'Gizlilik politikası, destek, değerlendirme ve sürüm')}
      <div class="ios-settings-group">
        <button type="button" class="ios-set-row" id="settingsPrivacyBtn">
          <span class="ios-set-ic" style="background:#007AFF;">${SF_SYM.shield}</span>
          <div class="ios-set-body">
            <strong>Gizlilik Politikası</strong>
            <span>Verilerin nasıl saklanır, üçüncü taraflarla paylaşılmaz</span>
          </div>
          ${CHEVRON_SVG}
        </button>

        <button type="button" class="ios-set-row" id="settingsSupportBtn">
          <span class="ios-set-ic" style="background:#34C759;">${SF_SYM.chat}</span>
          <div class="ios-set-body">
            <strong>Destek &amp; Sık Sorulan Sorular</strong>
            <span>Yardım merkezi, sık sorulanlar ve iletişim</span>
          </div>
          ${CHEVRON_SVG}
        </button>

        <button type="button" class="ios-set-row" id="settingsRateAppBtn">
          <span class="ios-set-ic" style="background:#FF9500;">${SF_SYM.star}</span>
          <div class="ios-set-body">
            <strong>TercihAtlas’ı Değerlendir</strong>
            <span>App Store’da 5 yıldız vererek gelişmemize destek ol</span>
          </div>
          ${CHEVRON_SVG}
        </button>

        <div class="ios-set-row is-static">
          <span class="ios-set-ic" style="background:#8E8E93;">${SF_SYM.info}</span>
          <div class="ios-set-body">
            <strong>TercihAtlas · YKS 2027</strong>
            <span>21.493 Program (Lisans + Önlisans) · ${escapeHtml(appVersion)}</span>
          </div>
        </div>
      </div>
    </details>
    <p class="ios-legal-footnote">
      TercihAtlas bağımsız bir öğrencilik uygulamasıdır; ÖSYM veya YÖK’ün resmi uygulaması değildir. Bölüm verileri ve ücretler kamuya açık YÖK Atlas ile üniversite duyurularından derlenmiştir.
    </p>
  </div>`;
}
