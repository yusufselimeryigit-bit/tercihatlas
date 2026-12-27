/**
 * TercihAtlas — ÖSYM AİS Kod Giriş Asistanı (v181)
 * Step-by-step error-proof assistant for entering 9-digit ÖSYM program codes
 * on ais.osym.gov.tr during YKS preference week.
 * Persists entered slots in localStorage so switching to Safari never loses progress.
 */

import { escapeHtml, formatRank } from './utils.js?v=198';
import { SF_SYM } from './sf-symbols.js?v=181';

const AIS_ENTERED_STORAGE_KEY_BASE = 'tercihatlas_ais_entered_v1';
let activeAisScopeUid = null;

export function setAisUserScope(uid) {
  activeAisScopeUid = uid ? String(uid) : null;
}

function getAisStorageKey() {
  return activeAisScopeUid ? `${AIS_ENTERED_STORAGE_KEY_BASE}_${activeAisScopeUid}` : AIS_ENTERED_STORAGE_KEY_BASE;
}

const RISK_LABELS = {
  hayal: 'Sürpriz',
  hedef: 'Hedef',
  guvenli: 'Garanti',
};

export function loadAisEnteredSet() {
  try {
    const raw = localStorage.getItem(getAisStorageKey());
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch {
    return new Set();
  }
}

export function saveAisEnteredSet(set) {
  try {
    localStorage.setItem(getAisStorageKey(), JSON.stringify([...set]));
  } catch {
    /* ignore */
  }
}

/**
 * Formats a 9-digit ÖSYM program code as "1022 10223" for effortless visual reading,
 * while copying always writes the raw space-free 9-digit string.
 */
export function formatOsymCodeSpaced(code) {
  const digits = String(code || '').replace(/\s+/g, '');
  if (digits.length === 9) {
    return `${digits.slice(0, 4)} ${digits.slice(4)}`;
  }
  if (digits.length > 4) {
    return `${digits.slice(0, 4)} ${digits.slice(4)}`;
  }
  return digits || '—';
}

function copyTextReliable(text) {
  const str = String(text || '');
  if (!str) return Promise.resolve(false);
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(str).then(() => true).catch(() => fallbackCopy(str));
  }
  return Promise.resolve(fallbackCopy(str));
}

function fallbackCopy(str) {
  try {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return Boolean(ok);
  } catch {
    return false;
  }
}

export function countAisEnteredForPrograms(programs = []) {
  const entered = loadAisEnteredSet();
  const filled = (programs || []).slice(0, 24);
  let count = 0;
  for (const p of filled) {
    if (entered.has(String(p.code))) count += 1;
  }
  return { enteredCount: count, totalCount: filled.length };
}

/**
 * Opens the step-by-step ÖSYM AİS Code Entry Assistant modal directly under document.body.
 */
export function openAisCodeAssistant(
  programs = [],
  { renderAvatarFn, playHapticFn, showToastFn, onProgressChange } = {},
) {
  const filled = (programs || []).slice(0, 24);
  if (!filled.length) {
    showToastFn?.('Önce tercih listene en az 1 bölüm eklemelisin.', 'error');
    return;
  }

  let entered = loadAisEnteredSet();
  // Start on the first un-entered preference slot (or 0 if all done)
  let currentIdx = filled.findIndex((p) => !entered.has(String(p.code)));
  let showingComplete = currentIdx === -1;
  if (currentIdx === -1) currentIdx = 0;
  let justCopiedCode = null;
  let copiedTimer = null;

  let overlay = document.getElementById('aisWizardOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'aisWizardOverlay';
    overlay.className = 'modal-overlay ais-wizard-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
  }

  const closeModal = () => {
    if (copiedTimer) clearTimeout(copiedTimer);
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', onKeyDown);
    onProgressChange?.();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    } else if (e.key === 'ArrowRight' && !showingComplete && currentIdx < filled.length - 1) {
      currentIdx += 1;
      justCopiedCode = null;
      renderModal();
    } else if (e.key === 'ArrowLeft' && !showingComplete && currentIdx > 0) {
      currentIdx -= 1;
      justCopiedCode = null;
      renderModal();
    }
  };

  const getEnteredCount = () => filled.filter((p) => entered.has(String(p.code))).length;

  const findNextUnenteredIndex = (afterIdx) => {
    for (let i = afterIdx + 1; i < filled.length; i++) {
      if (!entered.has(String(filled[i].code))) return i;
    }
    for (let i = 0; i < afterIdx; i++) {
      if (!entered.has(String(filled[i].code))) return i;
    }
    return -1;
  };

  const renderModal = () => {
    const doneCount = getEnteredCount();
    const pct = filled.length ? Math.round((doneCount / filled.length) * 100) : 0;
    const p = filled[currentIdx] || filled[0];
    const codeStr = String(p.code || '');
    const isEntered = entered.has(codeStr);
    const riskKey = p.risk || 'hedef';
    const riskLabel = RISK_LABELS[riskKey] || 'Hedef';
    const slotLabel = `#${String(currentIdx + 1).padStart(2, '0')}`;
    const avatarHtml = typeof renderAvatarFn === 'function' ? renderAvatarFn(p) : '';
    const metaParts = [p.city, p.scoreType, p.language, p.scholarship].filter(Boolean);

    const railHtml = filled
      .map((item, idx) => {
        const itemDone = entered.has(String(item.code));
        const isActive = !showingComplete && idx === currentIdx;
        return `<button type="button" class="ais-slot-pill tabular ${isActive ? 'is-active' : ''} ${itemDone ? 'is-done' : ''}" data-ais-jump="${idx}" title="#${String(idx + 1).padStart(2, '0')} · ${escapeHtml(item.university)}">
          <span>${String(idx + 1).padStart(2, '0')}</span>
          ${itemDone ? '<i class="ais-pill-dot" aria-hidden="true"></i>' : ''}
        </button>`;
      })
      .join('');

    const bodyHtml = showingComplete
      ? `<div class="ais-complete-card">
          <div class="ais-complete-badge">${SF_SYM.checkCircle}</div>
          <h4 class="ais-complete-title">Tüm Tercihler Girildi</h4>
          <p class="ais-complete-sub tabular"><strong>${doneCount} / ${filled.length}</strong> program kodunu başarıyla işaretledin. ÖSYM AİS ekranında <strong>“Tercih Bilgilerini Kontrol Et &amp; Onayla”</strong> adımını tamamlamayı ve tercih çıktını kaydetmeyi unutma.</p>
          <div class="ais-complete-actions">
            <button type="button" class="btn btn-soft" id="aisReviewCodesBtn">Kodları Tekrar İncele</button>
            <button type="button" class="btn btn-primary" id="aisFinishCloseBtn">Tamamla</button>
          </div>
        </div>`
      : `<div class="ais-focus-card">
          <div class="ais-focus-top">
            <div class="ais-focus-badges">
              <span class="ais-slot-badge tabular">${slotLabel} / ${String(filled.length).padStart(2, '0')}</span>
              <span class="pill pill-risk-${escapeHtml(riskKey)}">${escapeHtml(riskLabel)}</span>
              ${isEntered ? `<span class="ais-entered-pill">${SF_SYM.checkCircle} Girildi</span>` : ''}
            </div>
            <span class="ais-focus-rank tabular">${p.latestRank ? `2026: ${formatRank(p.latestRank)}` : 'Yeni'}</span>
          </div>

          <div class="ais-uni-row">
            ${avatarHtml}
            <div class="ais-uni-copy">
              <strong class="ais-dept-name">${escapeHtml(p.department)}</strong>
              <div class="ais-uni-name">${escapeHtml(p.university)}</div>
              ${metaParts.length ? `<div class="ais-uni-meta">${escapeHtml(metaParts.join(' · '))}</div>` : ''}
            </div>
          </div>

          <button type="button" class="ais-code-hero ${justCopiedCode === codeStr ? 'is-copied' : ''}" id="aisCopyHeroBtn" title="9 haneli ÖSYM kodunu boşluksuz kopyala">
            <span class="ais-code-eyebrow">${justCopiedCode === codeStr ? 'PANOYA KOPYALANDI' : '9 HANELİ ÖSYM PROGRAM KODU'}</span>
            <span class="ais-code-digits mono tabular">${escapeHtml(formatOsymCodeSpaced(codeStr))}</span>
            <span class="ais-code-hint">${justCopiedCode === codeStr ? `${SF_SYM.checkCircle} ${escapeHtml(codeStr)} kopyalandı` : `${SF_SYM.copy} Dokun ve kopyala · AİS ${currentIdx + 1}. sıraya yapıştır`}</span>
          </button>

          <div class="ais-primary-cta-wrap">
            <button type="button" class="btn btn-primary ais-primary-cta" id="aisCopyAndNextBtn">
              ${SF_SYM.copy}
              <span>${doneCount === filled.length - (isEntered ? 0 : 1) ? 'Kopyala &amp; Listeyi Tamamla' : 'Kopyala &amp; Sonrakine Geç'}</span>
              ${SF_SYM.chevronRight}
            </button>
          </div>

          <div class="ais-secondary-row">
            <button type="button" class="btn btn-sm btn-soft" id="aisPrevBtn" ${currentIdx === 0 ? 'disabled' : ''}>
              ${SF_SYM.chevronLeft} Önceki
            </button>
            <button type="button" class="btn btn-sm ${isEntered ? 'btn-soft' : ''}" id="aisToggleEnteredBtn">
              ${SF_SYM.checkCircle} ${isEntered ? 'Girildi Geri Al' : 'Girildi İşaretle'}
            </button>
            <button type="button" class="btn btn-sm btn-soft" id="aisNextBtn" ${currentIdx >= filled.length - 1 ? 'disabled' : ''}>
              Sonraki ${SF_SYM.chevronRight}
            </button>
          </div>
        </div>`;

    overlay.innerHTML = `
      <div class="modal ais-wizard-modal" role="dialog" aria-modal="true" aria-labelledby="aisWizardTitle">
        <div class="ais-wizard-head">
          <div class="ais-wizard-head-text">
            <div class="ais-wizard-eyebrow">ÖSYM AİS · HATASIZ KOD GİRİŞİ</div>
            <h3 id="aisWizardTitle">AİS Kod Giriş Asistanı</h3>
          </div>
          <div class="ais-wizard-head-actions">
            ${doneCount > 0 ? `<button type="button" class="btn btn-ghost btn-sm" id="aisResetProgressBtn" title="İşaretlenen kodları sıfırla">${SF_SYM.rotateCcw} Sıfırla</button>` : ''}
            <button type="button" class="drawer-close-circle" id="aisWizardCloseBtn" aria-label="Kapat">
              <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
        </div>

        <div class="ais-progress-block">
          <div class="ais-progress-meta tabular">
            <span><strong>${doneCount} / ${filled.length}</strong> tercih girildi</span>
            <span>%${pct}</span>
          </div>
          <div class="ais-progress-track">
            <div class="ais-progress-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <div class="ais-slot-rail" id="aisSlotRail" role="tablist" aria-label="Tercih sıraları">
          ${railHtml}
        </div>

        <div class="ais-wizard-body">
          ${bodyHtml}
        </div>
      </div>`;

    // Bind events
    overlay.querySelector('#aisWizardCloseBtn')?.addEventListener('click', closeModal);
    overlay.querySelector('#aisFinishCloseBtn')?.addEventListener('click', closeModal);

    overlay.querySelector('#aisReviewCodesBtn')?.addEventListener('click', () => {
      showingComplete = false;
      currentIdx = 0;
      playHapticFn?.('step');
      renderModal();
    });

    overlay.querySelector('#aisResetProgressBtn')?.addEventListener('click', () => {
      entered = new Set();
      saveAisEnteredSet(entered);
      showingComplete = false;
      currentIdx = 0;
      justCopiedCode = null;
      playHapticFn?.('step');
      onProgressChange?.();
      renderModal();
      showToastFn?.('AİS giriş ilerlemesi sıfırlandı.', 'info');
    });

    overlay.querySelectorAll('[data-ais-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentIdx = Number(btn.dataset.aisJump) || 0;
        showingComplete = false;
        justCopiedCode = null;
        playHapticFn?.('tick');
        renderModal();
      });
    });

    overlay.querySelector('#aisCopyHeroBtn')?.addEventListener('click', async () => {
      await copyTextReliable(codeStr);
      justCopiedCode = codeStr;
      playHapticFn?.('commit');
      renderModal();
      showToastFn?.(`${slotLabel} ÖSYM kodu kopyalandı: ${codeStr}`, 'success');
      if (copiedTimer) clearTimeout(copiedTimer);
      copiedTimer = setTimeout(() => {
        justCopiedCode = null;
        if (overlay.classList.contains('open')) renderModal();
      }, 2200);
    });

    overlay.querySelector('#aisCopyAndNextBtn')?.addEventListener('click', async () => {
      await copyTextReliable(codeStr);
      entered.add(codeStr);
      saveAisEnteredSet(entered);
      playHapticFn?.('commit');
      onProgressChange?.();

      const nextUnentered = findNextUnenteredIndex(currentIdx);
      if (nextUnentered === -1) {
        showingComplete = true;
        justCopiedCode = null;
        renderModal();
        showToastFn?.(`${slotLabel} kopyalandı · Tüm tercihler tamamlandı!`, 'success');
      } else {
        currentIdx = nextUnentered;
        justCopiedCode = null;
        renderModal();
        showToastFn?.(`${slotLabel} (${codeStr}) kopyalandı · #${String(nextUnentered + 1).padStart(2, '0')} sıraya geçildi.`, 'success');
      }
    });

    overlay.querySelector('#aisToggleEnteredBtn')?.addEventListener('click', () => {
      if (entered.has(codeStr)) {
        entered.delete(codeStr);
        playHapticFn?.('tick');
      } else {
        entered.add(codeStr);
        playHapticFn?.('commit');
      }
      saveAisEnteredSet(entered);
      onProgressChange?.();
      if (getEnteredCount() === filled.length) {
        showingComplete = true;
      }
      renderModal();
    });

    overlay.querySelector('#aisPrevBtn')?.addEventListener('click', () => {
      if (currentIdx > 0) {
        currentIdx -= 1;
        justCopiedCode = null;
        playHapticFn?.('tick');
        renderModal();
      }
    });

    overlay.querySelector('#aisNextBtn')?.addEventListener('click', () => {
      if (currentIdx < filled.length - 1) {
        currentIdx += 1;
        justCopiedCode = null;
        playHapticFn?.('tick');
        renderModal();
      }
    });

    // Keep active slot pill centered in horizontal rail
    requestAnimationFrame(() => {
      overlay.querySelector('.ais-slot-pill.is-active')?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    });
  };

  overlay.onclick = (e) => {
    if (e.target === overlay) closeModal();
  };

  renderModal();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.addEventListener('keydown', onKeyDown);
}
