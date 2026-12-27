/**
 * TercihAtlas — Apple HIG First-Launch Onboarding, Auth Sheet, Merge Resolver & Account Deletion UI (v136)
 * Designed for App Store Review Guidelines 5.1.1(v) (Guest-First + In-App Permanent Deletion) & 5.2.1.
 */

import { escapeHtml } from './utils.js?v=198';

export function renderWelcomeOnboardingHtml({ defaultName = '', defaultTargetRank = 15000, defaultScoreType = 'EA' } = {}) {
  const scoreTypes = ['EA', 'SAY', 'SÖZ', 'DİL', 'TYT'];
  const activePt = scoreTypes.includes(defaultScoreType) ? defaultScoreType : 'EA';
  return `
    <div class="ta-welcome-card" role="dialog" aria-modal="true" aria-labelledby="taWelcomeTitle">
      <div class="ta-welcome-hero">
        <div class="ta-welcome-icon-wrap" aria-hidden="true">
          <img src="icon-192.png?v=82" alt="" />
        </div>
        <h1 id="taWelcomeTitle" class="ta-welcome-title">TercihAtlas’a Hoş Geldin</h1>
        <p class="ta-welcome-subtitle">
          YKS 2027 tercih listeni oluştur, 21.493 lisans ve önlisans bölümünü (SAY · EA · SÖZ · DİL · TYT) detaylı incele ve netlerini takip et.
        </p>
      </div>

      <form class="ta-welcome-form" id="taWelcomeForm">
        <div class="ta-auth-field">
          <span>Puan Türün</span>
          <div class="ta-pt-picker-bar" role="radiogroup" aria-label="Puan türü">
            ${scoreTypes
              .map(
                (pt) =>
                  `<button type="button" class="ta-pt-pill ${activePt === pt ? 'active' : ''}" data-welcome-pt="${pt}" aria-pressed="${activePt === pt}">${pt}</button>`,
              )
              .join('')}
          </div>
          <input type="hidden" id="taWelcomeScoreTypeInput" value="${activePt}" />
        </div>

        <div class="ta-welcome-fields">
          <label class="ta-auth-field">
            <span>Adın <small>(isteğe bağlı)</small></span>
            <input
              type="text"
              id="taWelcomeNameInput"
              class="input"
              maxlength="48"
              placeholder="Örn. Deniz"
              value="${escapeHtml(defaultName)}"
              autocomplete="given-name"
            />
          </label>
          <label class="ta-auth-field">
            <span id="taWelcomeRankLabel">Hedef ${activePt} Sıralaması <small>(isteğe bağlı)</small></span>
            <input
              type="number"
              id="taWelcomeRankInput"
              class="input tabular"
              min="1"
              max="3000000"
              step="1"
              placeholder="15000"
              value="${Number(defaultTargetRank) || 15000}"
            />
          </label>
        </div>

        <button type="submit" class="btn btn-primary ta-welcome-primary-btn" id="taWelcomeGuestBtn">
          Hesap Oluşturmadan Başla
        </button>

        <button type="button" class="btn ta-welcome-secondary-btn" id="taWelcomeAuthBtn">
          Giriş Yap veya Hesap Oluştur
        </button>
      </form>

      <div class="ta-welcome-foot">
        <p>Misafir modunda tüm verilerin cihazında güvenle saklanır. Mac, iPad ve iPhone eşitlemesi için dilediğin zaman Ayarlar’dan giriş yapabilirsin.</p>
        <p class="ta-welcome-legal">
          Bağımsız öğrencilik aracıdır; ÖSYM veya YÖK’ün resmi uygulaması değildir.
          <a href="privacy.html" target="_blank" rel="noopener">Gizlilik Politikası</a>
        </p>
      </div>
    </div>
  `;
}

export function renderAuthModalHtml({
  mode = 'signin', // 'signin' | 'signup' | 'reset'
  busy = false,
  error = '',
  info = '',
  initialEmail = '',
  initialName = '',
} = {}) {
  const isSignUp = mode === 'signup';
  const isReset = mode === 'reset';

  return `
    <div class="ta-auth-sheet" role="dialog" aria-modal="true" aria-labelledby="taAuthSheetTitle">
      <div class="ta-auth-head">
        <div class="ta-auth-head-brand">
          <img src="icon-192.png?v=82" alt="" class="ta-auth-mini-icon" />
          <div>
            <h2 id="taAuthSheetTitle">${isReset ? 'Şifre Sıfırlama' : isSignUp ? 'Hesap Oluştur' : 'TercihAtlas’a Giriş Yap'}</h2>
            <p>${isReset ? 'Kayıtlı e-posta adresine sıfırlama bağlantısı gönderilir.' : 'Tercihlerin ve netlerin cihazların arasında şifreli eşitlenir.'}</p>
          </div>
        </div>
        <button type="button" class="drawer-close-circle" id="closeAuthModalBtn" aria-label="Kapat">
          <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>

      ${!isReset
        ? `<div class="ta-auth-mode-tabs" role="tablist" aria-label="Hesap işlemi">
            <button type="button" class="ta-auth-tab ${!isSignUp ? 'active' : ''}" data-auth-mode="signin" role="tab" aria-selected="${!isSignUp}">Giriş Yap</button>
            <button type="button" class="ta-auth-tab ${isSignUp ? 'active' : ''}" data-auth-mode="signup" role="tab" aria-selected="${isSignUp}">Hesap Oluştur</button>
          </div>`
        : ''}

      ${error ? `<div class="ta-auth-alert is-error" role="alert">${escapeHtml(error)}</div>` : ''}
      ${info ? `<div class="ta-auth-alert is-info" role="status">${escapeHtml(info)}</div>` : ''}

      <form class="ta-auth-form" id="taAuthForm">
        ${isSignUp
          ? `<label class="ta-auth-field">
              <span>Ad Soyad</span>
              <input
                type="text"
                id="taAuthNameInput"
                class="input"
                maxlength="48"
                placeholder="Adın Soyadın"
                value="${escapeHtml(initialName)}"
                autocomplete="name"
                ${busy ? 'disabled' : ''}
              />
            </label>`
          : ''}

        <label class="ta-auth-field">
          <span>E-posta</span>
          <input
            type="email"
            id="taAuthEmailInput"
            class="input"
            required
            placeholder="ornek@eposta.com"
            value="${escapeHtml(initialEmail)}"
            autocomplete="email"
            autocapitalize="off"
            spellcheck="false"
            ${busy ? 'disabled' : ''}
          />
        </label>

        ${!isReset
          ? `<label class="ta-auth-field">
              <span>Şifre</span>
              <input
                type="password"
                id="taAuthPasswordInput"
                class="input"
                required
                minlength="6"
                placeholder="${isSignUp ? 'En az 6 karakter' : 'Şifren'}"
                autocomplete="${isSignUp ? 'new-password' : 'current-password'}"
                ${busy ? 'disabled' : ''}
              />
            </label>`
          : ''}

        <button type="submit" class="btn btn-primary ta-auth-submit-btn" id="taAuthSubmitBtn" ${busy ? 'disabled' : ''}>
          ${busy
            ? 'İşleniyor...'
            : isReset
              ? 'Sıfırlama Bağlantısı Gönder'
              : isSignUp
                ? 'Hesap Oluştur ve Bulutu Aç'
                : 'Giriş Yap'}
        </button>
      </form>

      <div class="ta-auth-links">
        ${!isReset && !isSignUp
          ? `<button type="button" class="ta-auth-text-btn" data-auth-mode="reset">Şifremi unuttum</button>`
          : ''}
        ${isReset
          ? `<button type="button" class="ta-auth-text-btn" data-auth-mode="signin">← Giriş ekranına dön</button>`
          : ''}
      </div>

      <div class="ta-auth-privacy-note">
        Hesap oluşturmak tamamen isteğe bağlıdır. Dilediğin zaman <strong>Ayarlar → Hesabımı Kalıcı Olarak Sil</strong> adımından tüm verilerini tek seferde silebilirsin.
        <a href="privacy.html" target="_blank" rel="noopener">Gizlilik Politikası</a>
      </div>
    </div>
  `;
}

export function renderMergeConflictModalHtml({ localPrograms = 0, localExams = 0, cloudPrograms = 0, cloudExams = 0 } = {}) {
  return `
    <div class="ta-auth-sheet" role="dialog" aria-modal="true" aria-labelledby="taMergeTitle">
      <div class="ta-auth-head">
        <div>
          <h2 id="taMergeTitle">Verilerini Nasıl Birleştirelim?</h2>
          <p>Hem bu cihazda hem de bulut hesabında kayıtlı veriler bulundu.</p>
        </div>
      </div>

      <div class="ta-merge-summary-grid">
        <div class="ta-merge-stat-box">
          <span>Bu Cihaz</span>
          <strong>${localPrograms} tercih · ${localExams} deneme</strong>
        </div>
        <div class="ta-merge-stat-box">
          <span>Bulut Hesabın</span>
          <strong>${cloudPrograms} tercih · ${cloudExams} deneme</strong>
        </div>
      </div>

      <div class="ta-merge-actions">
        <button type="button" class="btn btn-primary ta-auth-submit-btn" data-merge-choice="merge">
          Tercihleri ve denemeleri birleştir (iki tam yedek saklanır)
        </button>
        <button type="button" class="btn ta-welcome-secondary-btn" data-merge-choice="cloud">
          Buluttaki Verimi Kullan (yerel yedek saklanır)
        </button>
        <button type="button" class="btn ta-welcome-secondary-btn" data-merge-choice="local">
          Bu Cihazdaki Veriyi Buluta Yaz (bulut yedeği saklanır)
        </button>
        <button type="button" class="btn ta-welcome-secondary-btn" data-merge-choice="later">Şimdi Değil · Verilerimi Koru</button>
      </div>
    </div>
  `;
}

export function renderDeleteAccountModalHtml({ email = '', busy = false, error = '' } = {}) {
  return `
    <div class="ta-auth-sheet" role="dialog" aria-modal="true" aria-labelledby="taDelAccTitle">
      <div class="ta-auth-head">
        <div>
          <h2 id="taDelAccTitle" style="color:var(--rose);">Hesabımı Kalıcı Olarak Sil</h2>
          <p>Bu işlem geri alınamaz. Hesabın ve buluttaki tüm tercih, net ve deneme verilerin kalıcı olarak silinir.</p>
        </div>
        <button type="button" class="drawer-close-circle" id="closeDeleteAccModalBtn" aria-label="Kapat" ${busy ? 'disabled' : ''}>
          <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="ta-del-acc-box">
        <strong>Silinecek hesap:</strong> ${escapeHtml(email)}
        <ul>
          <li>Buluttaki tüm tercih listelerin, senaryoların ve notların silinir.</li>
          <li>Firebase kimlik doğrulama hesabın kalıcı olarak kapatılır.</li>
          <li>Cihazdaki yerel veriler temizlenip temiz Misafir Moduna dönülür.</li>
        </ul>
      </div>

      ${error ? `<div class="ta-auth-alert is-error" role="alert">${escapeHtml(error)}</div>` : ''}

      <form class="ta-auth-form" id="taDeleteAccountForm">
        <label class="ta-auth-field">
          <span>Güvenlik Onayı İçin Mevcut Şifren</span>
          <input
            type="password"
            id="taDeleteAccPasswordInput"
            class="input"
            required
            placeholder="Mevcut şifreni gir"
            autocomplete="current-password"
            ${busy ? 'disabled' : ''}
          />
        </label>

        <button type="submit" class="btn ta-del-acc-confirm-btn" id="taDeleteAccSubmitBtn" ${busy ? 'disabled' : ''}>
          ${busy ? 'Hesap ve Veriler Siliniyor...' : 'Hesabımı Kalıcı Olarak Sil'}
        </button>
        <button type="button" class="btn ta-welcome-secondary-btn" id="cancelDeleteAccBtn" ${busy ? 'disabled' : ''}>
          Vazgeç
        </button>
      </form>
    </div>
  `;
}
