/**
 * TercihAtlas — PDF'den Okunan Netler: Hızlı Kontrol & Onay Ekranı (v187)
 * Shows parsed TYT/AYT nets, exam name, date, and institution rank before saving
 * so any school/dershane PDF quirk can be corrected in 2 seconds!
 */

import { escapeHtml, formatNet } from './utils.js?v=198';
import { SF_SYM } from './sf-symbols.js?v=186';

const TYT_FIELDS = [
  { key: 'turkce', label: 'TYT Türkçe', max: 40 },
  { key: 'sosyal', label: 'TYT Sosyal', max: 20 },
  { key: 'matematik', label: 'TYT Matematik', max: 40 },
  { key: 'fen', label: 'TYT Fen', max: 20 },
];

const AYT_FIELDS = [
  { key: 'matematik', label: 'AYT Matematik', max: 40 },
  { key: 'fizik', label: 'AYT Fizik', max: 14 },
  { key: 'kimya', label: 'AYT Kimya', max: 13 },
  { key: 'biyoloji', label: 'AYT Biyoloji', max: 13 },
  { key: 'edebiyat', label: 'AYT Edebiyat', max: 24 },
  { key: 'tarih1', label: 'AYT Tarih-1', max: 10 },
  { key: 'cografya1', label: 'AYT Coğrafya-1', max: 6 },
  { key: 'tarih2', label: 'AYT Tarih-2', max: 11 },
  { key: 'cografya2', label: 'AYT Coğrafya-2', max: 11 },
  { key: 'felsefe', label: 'AYT Felsefe', max: 12 },
  { key: 'din', label: 'AYT Din', max: 6 },
];

function computeTotalFromMap(map, fields) {
  let sum = 0;
  for (const f of fields) {
    const v = map?.[f.key];
    if (v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v))) {
      sum += Number(v);
    }
  }
  return Number(sum.toFixed(2));
}

/**
 * Opens an Apple HIG review & quick-edit sheet for one or more parsed PDF exams.
 * Resolves with an array of user-confirmed exam objects, or `null` if cancelled.
 */
export function openPdfReviewModal(parsedItems = [], { failures = [], playHapticFn } = {}) {
  const items = (parsedItems || []).map((it) => ({
    ...it,
    tyt: it.tyt ? { ...it.tyt } : null,
    ayt: it.ayt ? { ...it.ayt } : null,
  }));
  if (!items.length) return Promise.resolve(null);

  return new Promise((resolve) => {
    let activeIdx = 0;

    let overlay = document.getElementById('pdfReviewOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'pdfReviewOverlay';
      overlay.className = 'modal-overlay pdf-review-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      document.body.appendChild(overlay);
    }

    const finish = (result) => {
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      document.removeEventListener('keydown', onKeyDown);
      resolve(result);
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish(null);
      }
    };

    const readFormIntoActive = () => {
      const cur = items[activeIdx];
      if (!cur) return;
      const fields = cur.examType === 'TYT' ? TYT_FIELDS : AYT_FIELDS;
      const nameEl = overlay.querySelector('#prExamName');
      const dateEl = overlay.querySelector('#prExamDate');
      const rankEl = overlay.querySelector('#prInstRank');
      const partEl = overlay.querySelector('#prTotalPart');

      if (nameEl) cur.examName = nameEl.value.trim() || cur.examName;
      if (dateEl) cur.examDate = dateEl.value.trim() || null;
      if (rankEl) {
        const rv = Number(rankEl.value);
        cur.institutionRank = rankEl.value !== '' && Number.isFinite(rv) && rv > 0 ? Math.round(rv) : null;
      }
      if (partEl) {
        const pv = Number(partEl.value);
        cur.totalParticipants = partEl.value !== '' && Number.isFinite(pv) && pv > 0 ? Math.round(pv) : null;
      }

      const targetMap = cur.examType === 'TYT' ? (cur.tyt = cur.tyt || {}) : (cur.ayt = cur.ayt || {});
      for (const f of fields) {
        const inp = overlay.querySelector(`[data-pr-field="${f.key}"]`);
        if (!inp) continue;
        const raw = inp.value.trim().replace(',', '.');
        if (raw === '') {
          targetMap[f.key] = null;
        } else {
          const n = Number(raw);
          targetMap[f.key] = Number.isFinite(n) ? Number(Math.max(-10, Math.min(f.max, n)).toFixed(2)) : null;
        }
      }
      cur.total = computeTotalFromMap(targetMap, fields);
    };

    const renderModal = () => {
      const cur = items[activeIdx] || items[0];
      const fields = cur.examType === 'TYT' ? TYT_FIELDS : AYT_FIELDS;
      const map = cur.examType === 'TYT' ? cur.tyt || {} : cur.ayt || {};
      const liveTotal = computeTotalFromMap(map, fields);
      const filledCount = fields.filter((f) => map[f.key] !== null && map[f.key] !== undefined).length;
      const warnHtml = (cur.warnings || []).length
        ? `<div class="pr-warn-box">${cur.warnings.map((w) => `<div>${escapeHtml(w)}</div>`).join('')}</div>`
        : '';
      const failHtml = failures.length
        ? `<div class="pr-fail-box"><strong>Okunamayan PDF (${failures.length}):</strong> ${failures.map(escapeHtml).join(' · ')}</div>`
        : '';

      const tabsHtml =
        items.length > 1
          ? `<div class="pr-batch-rail" role="tablist">
              ${items
                .map(
                  (it, i) => `<button type="button" class="pr-batch-pill ${i === activeIdx ? 'is-active' : ''}" data-pr-tab="${i}">
                    ${i + 1}. ${escapeHtml((it.examName || 'Deneme').slice(0, 18))}
                  </button>`,
                )
                .join('')}
            </div>`
          : '';

      overlay.innerHTML = `
        <div class="modal pdf-review-modal" role="dialog" aria-modal="true" aria-labelledby="pdfReviewTitle">
          <div class="pr-head">
            <div>
              <div class="ais-wizard-eyebrow">PDF SONUÇ KONTROLÜ · ${escapeHtml(cur.examType)}</div>
              <h3 id="pdfReviewTitle">Okunan Netleri Onayla</h3>
            </div>
            <button type="button" class="drawer-close-circle" id="prCloseBtn" aria-label="Kapat">
              <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>

          ${tabsHtml}

          <div class="pr-body">
            <div class="pr-summary-hero tabular">
              <div>
                <span>Toplam ${escapeHtml(cur.examType)} Net</span>
                <strong id="prLiveTotalVal">${formatNet(liveTotal)} net</strong>
              </div>
              <span class="pr-ok-pill">${SF_SYM.checkCircle} ${filledCount} ders okundu</span>
            </div>

            ${warnHtml}
            ${failHtml}

            <div class="pr-meta-grid">
              <div class="pr-meta-wide">
                <label class="field-label" for="prExamName">Deneme Adı</label>
                <input id="prExamName" class="input" type="text" value="${escapeHtml(cur.examName || '')}" />
              </div>
              <div>
                <label class="field-label" for="prExamDate">Tarih</label>
                <input id="prExamDate" class="input tabular" type="text" value="${escapeHtml(cur.examDate || '')}" placeholder="17.12.2026" />
              </div>
              <div class="pr-rank-pair">
                <div>
                  <label class="field-label" for="prInstRank">Kurum Sıra</label>
                  <input id="prInstRank" class="input tabular" type="number" inputmode="numeric" min="1" value="${cur.institutionRank ?? ''}" placeholder="—" />
                </div>
                <div>
                  <label class="field-label" for="prTotalPart">Katılımcı</label>
                  <input id="prTotalPart" class="input tabular" type="number" inputmode="numeric" min="1" value="${cur.totalParticipants ?? ''}" placeholder="—" />
                </div>
              </div>
            </div>

            <div class="pr-fields-head">
              <span>Ders Netleri (Gerekirse dokunup düzelt)</span>
            </div>

            <div class="pr-fields-grid">
              ${fields
                .map((f) => {
                  const val = map[f.key];
                  return `<label class="pr-field-box">
                    <span>${escapeHtml(f.label)} <small>/${f.max}</small></span>
                    <input
                      class="input tabular"
                      type="number"
                      inputmode="decimal"
                      step="0.25"
                      min="-10"
                      max="${f.max}"
                      data-pr-field="${f.key}"
                      value="${val !== null && val !== undefined ? val : ''}"
                      placeholder="—"
                    />
                  </label>`;
                })
                .join('')}
            </div>

            ${cur.matchedLine
              ? `<details class="pr-raw-details">
                  <summary>PDF’de eşleşen ham satırı göster</summary>
                  <code class="mono">${escapeHtml(cur.matchedLine)}</code>
                </details>`
              : ''}
          </div>

          <div class="pr-foot">
            <button type="button" class="btn btn-soft" id="prCancelBtn">Vazgeç</button>
            <button type="button" class="btn btn-primary pr-confirm-btn" id="prConfirmBtn">
              ${SF_SYM.checkCircle} ${items.length > 1 ? `Tümünü Onayla & Kaydet (${items.length})` : 'Onayla & Kaydet'}
            </button>
          </div>
        </div>
      `;

      overlay.querySelector('#prCloseBtn')?.addEventListener('click', () => finish(null));
      overlay.querySelector('#prCancelBtn')?.addEventListener('click', () => finish(null));

      overlay.querySelectorAll('[data-pr-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          readFormIntoActive();
          activeIdx = Number(btn.dataset.prTab) || 0;
          playHapticFn?.('tick');
          renderModal();
        });
      });

      overlay.querySelectorAll('[data-pr-field]').forEach((inp) => {
        inp.addEventListener('input', () => {
          readFormIntoActive();
          const totEl = overlay.querySelector('#prLiveTotalVal');
          if (totEl) totEl.textContent = `${formatNet(items[activeIdx].total)} net`;
        });
      });

      overlay.querySelector('#prConfirmBtn')?.addEventListener('click', () => {
        readFormIntoActive();
        playHapticFn?.('commit');
        finish(items);
      });
    };

    overlay.onclick = (e) => {
      if (e.target === overlay) finish(null);
    };

    renderModal();
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.addEventListener('keydown', onKeyDown);
  });
}
