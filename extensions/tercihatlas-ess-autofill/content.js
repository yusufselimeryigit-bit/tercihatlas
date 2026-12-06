(() => {
  'use strict';

  const SUBJECT_MAP = [
    ['tr', 'Türkçe'],
    ['sos', 'Sosyal B.'],
    ['mat', 'T. Matematik'],
    ['fen', 'Fen B.'],
    ['amat', 'Matematik'],
    ['edb', 'Türk Dili ve Edebiyatı'],
    ['tr1', 'Tarih - 1'],
    ['cg1', 'Coğrafya - 1'],
  ];

  const UNUSED_SUBJECTS = [
    'Fizik',
    'Kimya',
    'Biyoloji',
    'Tarih - 2',
    'Coğrafya - 2',
    'Felsefe Grubu',
    'DKAB / İlave Felsefe',
    'Yabancı Dil Testi',
  ];

  function decodePayloadFromHash() {
    const hash = window.location.hash || '';
    const m = hash.match(/ta_nets=([A-Za-z0-9\-_]+)/);
    if (!m) return null;
    try {
      const b64 = m[1].replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
      const bin = atob(pad);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      const json = new TextDecoder().decode(bytes);
      const parsed = JSON.parse(json);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  function isReactHydrated(el) {
    if (!el) return false;
    return Object.keys(el).some((k) => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
  }

  const nativeInputSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;

  function setReactInputValue(el, val) {
    if (!el) return false;
    const str = val === null || val === undefined || val === '' || val === 0 ? '' : String(val);
    if (nativeInputSetter) {
      nativeInputSetter.call(el, str);
    } else {
      el.value = str;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function findDiplomaInput() {
    const exact = document.querySelector('input[type="number"][max="100"][step="0.01"]');
    if (exact) return exact;
    const labels = Array.from(document.querySelectorAll('label'));
    const dipLabel = labels.find((l) => /diploma/i.test(l.textContent || ''));
    return dipLabel ? dipLabel.querySelector('input') : null;
  }

  function findBrokenObpSwitch() {
    const labels = Array.from(document.querySelectorAll('label'));
    const lbl = labels.find((l) => /önceki sene/i.test(l.textContent || ''));
    return lbl ? lbl.querySelector('button[role="switch"]') : null;
  }

  function applyPayload(data) {
    let filledCount = 0;

    // 1. Diploma Notu
    const dipInp = findDiplomaInput();
    if (dipInp && data.dip != null) {
      setReactInputValue(dipInp, data.dip);
      filledCount += 1;
    }

    // 2. Kırık OBP (Önceki sene yerleştim)
    const brokenSwitch = findBrokenObpSwitch();
    if (brokenSwitch) {
      const isChecked = brokenSwitch.getAttribute('aria-checked') === 'true';
      if (Boolean(data.broken) !== isChecked) {
        brokenSwitch.click();
      }
    }

    // 3. Clear unused subjects (SAY Fen / SÖZ Sos-2 / YDT) so old inputs don't skew scores
    for (const lbl of UNUSED_SUBJECTS) {
      const dEl = document.querySelector(`input[aria-label="${lbl} doğru sayısı"]`);
      const yEl = document.querySelector(`input[aria-label="${lbl} yanlış sayısı"]`);
      if (dEl && dEl.value) setReactInputValue(dEl, '');
      if (yEl && yEl.value) setReactInputValue(yEl, '');
    }

    // 4. Fill all 8 EA subjects (TYT + AYT)
    for (const [key, lbl] of SUBJECT_MAP) {
      const pair = Array.isArray(data[key]) ? data[key] : [0, 0];
      const dEl = document.querySelector(`input[aria-label="${lbl} doğru sayısı"]`);
      const yEl = document.querySelector(`input[aria-label="${lbl} yanlış sayısı"]`);
      if (dEl) {
        setReactInputValue(dEl, pair[0] > 0 ? pair[0] : '');
        filledCount += 1;
      }
      if (yEl) {
        setReactInputValue(yEl, pair[1] > 0 ? pair[1] : '');
      }
    }

    return filledCount;
  }

  function showBanner(data, filledCount) {
    const old = document.getElementById('tercihatlas-ess-toast');
    if (old) old.remove();
    const div = document.createElement('div');
    div.id = 'tercihatlas-ess-toast';
    div.style.cssText = [
      'position:fixed',
      'bottom:22px',
      'right:22px',
      'z-index:2147483647',
      'background:rgba(28,28,30,0.92)',
      'color:#fff',
      'padding:12px 16px',
      'border-radius:14px',
      'font:600 13px/1.4 -apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif',
      'box-shadow:0 12px 32px rgba(0,0,0,0.22)',
      'backdrop-filter:blur(16px)',
      '-webkit-backdrop-filter:blur(16px)',
      'max-width:340px',
      'display:flex',
      'align-items:center',
      'gap:10px',
    ].join(';');
    const title = data.t ? ` · ${data.t}` : '';
    div.innerHTML = `<span style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:999px;background:#34c759;color:#fff;font-size:13px;flex-shrink:0;">✓</span><span>TercihAtlas netleri otomatik dolduruldu${title} (${filledCount} alan · Diploma ${String(data.dip ?? '').replace('.', ',')})</span>`;
    document.body.appendChild(div);
    setTimeout(() => {
      div.style.transition = 'opacity 260ms ease, transform 260ms ease';
      div.style.opacity = '0';
      div.style.transform = 'translateY(8px)';
      setTimeout(() => div.remove(), 300);
    }, 4200);
  }

  function runAutofill() {
    const data = decodePayloadFromHash();
    if (!data) return;

    let attempts = 0;
    const maxAttempts = 40; // up to 6s waiting for Next.js hydration

    const timer = setInterval(() => {
      attempts += 1;
      const trInp = document.querySelector('input[aria-label="Türkçe doğru sayısı"]');
      const ready = trInp && (isReactHydrated(trInp) || attempts >= 16);
      if (!ready && attempts < maxAttempts) return;

      clearInterval(timer);
      setTimeout(() => {
        const count = applyPayload(data);
        // Re-verify once after 400ms in case Next.js localStorage hydration overwrote initial values
        setTimeout(() => {
          const dipInp = findDiplomaInput();
          const trCheck = document.querySelector('input[aria-label="Türkçe doğru sayısı"]');
          const expectedTr = data.tr?.[0] > 0 ? String(data.tr[0]) : '';
          if ((dipInp && String(dipInp.value) !== String(data.dip)) || (trCheck && trCheck.value !== expectedTr)) {
            applyPayload(data);
          }
          try {
            history.replaceState(null, '', window.location.pathname + window.location.search);
          } catch {
            // ignore
          }
        }, 420);

        if (count > 0) {
          showBanner(data, count);
        }
      }, 180);
    }, 150);
  }

  runAutofill();
  window.addEventListener('hashchange', runAutofill);
})();
