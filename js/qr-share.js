/**
 * TercihAtlas — 100% Offline Pure-JS QR Code Encoder & Preference List QR Share Modal (v195)
 * Implements standard ISO/IEC 18004 QR Code Byte Mode (Versions 1–14, ECC Level L) with zero dependencies.
 */

import { escapeHtml } from './utils.js?v=198';
import { SF_SYM } from './sf-symbols.js?v=186';

// ---- Pure-JS GF(256) + Reed-Solomon + QR Matrix Encoder (ISO/IEC 18004, ECC-L, Versions 1..14) ----
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    for (let i = 0; i < ecLen - 1; i++) rem[i] = rem[i + 1];
    rem[ecLen - 1] = 0;
    for (let i = 0; i < ecLen; i++) rem[i] ^= gfMul(gen[i + 1], factor);
  }
  return rem;
}

// Version specs for ECC Level L: [version, totalCodewords, ecPerBlock, [[blockCount, dataCodewords], ...]]
const QR_VER_L = [
  null,
  [1, 26, 7, [[1, 19]]],
  [2, 44, 10, [[1, 34]]],
  [3, 70, 15, [[1, 55]]],
  [4, 100, 20, [[1, 80]]],
  [5, 134, 26, [[1, 108]]],
  [6, 172, 18, [[2, 68]]],
  [7, 196, 20, [[2, 78]]],
  [8, 242, 24, [[2, 97]]],
  [9, 292, 30, [[2, 116]]],
  [10, 346, 18, [[2, 68], [2, 69]]],
  [11, 404, 20, [[4, 81]]],
  [12, 466, 24, [[2, 92], [2, 93]]],
  [13, 532, 26, [[4, 107]]],
  [14, 581, 30, [[3, 115], [1, 116]]],
];

const ALIGN_CENTERS = [
  [], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
  [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
  [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66],
];

// Precomputed 15-bit format info for ECC-L (01) and masks 0..7
const FORMAT_BITS_L = [0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976];

// Precomputed 18-bit version info for versions 7..14
const VERSION_BITS = {
  7: 0x07c94, 8: 0x085bc, 9: 0x09a99, 10: 0x0a4d3,
  11: 0x0bbf6, 12: 0x0c762, 13: 0x0d847, 14: 0x0e60d,
};

export function encodeQrMatrix(text) {
  const bytes = new TextEncoder().encode(String(text || ''));
  let ver = 1;
  for (; ver < QR_VER_L.length; ver++) {
    const spec = QR_VER_L[ver];
    const dataCap = spec[3].reduce((acc, [cnt, dc]) => acc + cnt * dc, 0);
    const overheadBits = 4 + (ver <= 9 ? 8 : 16);
    if (overheadBits + bytes.length * 8 <= dataCap * 8) break;
  }
  if (ver >= QR_VER_L.length) throw new Error('QR içeriği çok uzun');

  const [, , ecPerBlock, groups] = QR_VER_L[ver];
  const totalDataCodewords = groups.reduce((acc, [cnt, dc]) => acc + cnt * dc, 0);

  // Build bit stream: Mode 0100 (Byte) + count + payload + terminator + padding
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, ver <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);
  const maxBits = totalDataCodewords * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCw = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    dataCw.push(v);
  }
  const padBytes = [0xec, 0x11];
  for (let i = 0; dataCw.length < totalDataCodewords; i++) dataCw.push(padBytes[i % 2]);

  // Split into RS blocks & interleave
  const blocks = [];
  let offset = 0;
  for (const [cnt, dc] of groups) {
    for (let b = 0; b < cnt; b++) {
      const slice = dataCw.slice(offset, offset + dc);
      offset += dc;
      blocks.push({ data: slice, ec: rsRemainder(slice, ecPerBlock) });
    }
  }

  const finalCw = [];
  const maxDc = Math.max(...blocks.map((b) => b.data.length));
  for (let i = 0; i < maxDc; i++) {
    for (const blk of blocks) if (i < blk.data.length) finalCw.push(blk.data[i]);
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const blk of blocks) finalCw.push(blk.ec[i]);
  }

  const size = ver * 4 + 17;
  const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));

  const setFixed = (r, c, val) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      mat[r][c] = val ? 1 : 0;
      reserved[r][c] = 1;
    }
  };

  // Finder patterns + separators
  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const on =
          dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFixed(r, c, on);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment patterns
  const centers = ALIGN_CENTERS[ver];
  for (const cr of centers) {
    for (const cc of centers) {
      if (reserved[cr][cc]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setFixed(cr + dr, cc + dc, on);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    if (!reserved[6][i]) setFixed(6, i, i % 2 === 0);
    if (!reserved[i][6]) setFixed(i, 6, i % 2 === 0);
  }

  // Dark module & reserve format info strips
  setFixed(size - 8, 8, true);
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) reserved[8][i] = 1;
    if (!reserved[i][8]) reserved[i][8] = 1;
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][size - 1 - i] = 1;
    reserved[size - 1 - i][8] = 1;
  }

  // Version info for versions >= 7
  if (ver >= 7 && VERSION_BITS[ver]) {
    const vb = VERSION_BITS[ver];
    for (let i = 0; i < 18; i++) {
      const bit = (vb >>> i) & 1;
      const r = Math.floor(i / 3);
      const c = size - 11 + (i % 3);
      setFixed(r, c, bit);
      setFixed(c, r, bit);
    }
  }

  // Place data bits in zigzag columns right-to-left
  const stream = [];
  for (const cw of finalCw) {
    for (let b = 7; b >= 0; b--) stream.push((cw >>> b) & 1);
  }
  let bitIdx = 0;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (const dc of [0, -1]) {
        const c = col + dc;
        if (!reserved[r][c]) {
          mat[r][c] = bitIdx < stream.length ? stream[bitIdx++] : 0;
        }
      }
    }
    upward = !upward;
  }

  // Choose mask 0 ((r+c)%2===0) vs mask 1,2,3 by lowest penalty
  const maskFns = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
  ];
  let bestGrid = null;
  let bestScore = Infinity;

  for (let m = 0; m < maskFns.length; m++) {
    const grid = mat.map((row) => new Uint8Array(row));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!reserved[r][c] && maskFns[m](r, c)) grid[r][c] ^= 1;
      }
    }
    // Write format info
    const fmt = FORMAT_BITS_L[m];
    const fmtCoordsA = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    ];
    const fmtCoordsB = [
      [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8],
      [size - 5, 8], [size - 6, 8], [size - 7, 8], [8, size - 8],
      [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4],
      [8, size - 3], [8, size - 2], [8, size - 1],
    ];
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >>> (14 - i)) & 1;
      grid[fmtCoordsA[i][0]][fmtCoordsA[i][1]] = bit;
      grid[fmtCoordsB[i][0]][fmtCoordsB[i][1]] = bit;
    }

    // Quick balance + run-length penalty
    let dark = 0;
    let pen = 0;
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 0; c < size; c++) {
        dark += grid[r][c];
        if (c > 0 && grid[r][c] === grid[r][c - 1]) {
          run++;
          if (run === 5) pen += 3;
          else if (run > 5) pen += 1;
        } else run = 1;
      }
    }
    pen += Math.abs(Math.round((dark * 100) / (size * size)) - 50) * 2;
    if (pen < bestScore) {
      bestScore = pen;
      bestGrid = grid;
    }
  }

  return { size, grid: bestGrid, version: ver };
}

export function renderQrToCanvas(canvas, text, { pixelSize = 520, quietModules = 4 } = {}) {
  const { size, grid } = encodeQrMatrix(text);
  const totalModules = size + quietModules * 2;
  const modPx = Math.floor(pixelSize / totalModules);
  const finalPx = modPx * totalModules;
  canvas.width = finalPx;
  canvas.height = finalPx;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, finalPx, finalPx);
  ctx.fillStyle = '#0F172A';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c]) {
        ctx.fillRect((c + quietModules) * modPx, (r + quietModules) * modPx, modPx, modPx);
      }
    }
  }
  return finalPx;
}

export function openPreferenceQrShareModal({
  shareUrl,
  programCount = 0,
  studentName = '',
  playHapticFn,
  showToastFn,
} = {}) {
  if (!shareUrl) {
    showToastFn?.('QR kod oluşturmak için listende en az 1 bölüm olmalı.', 'error');
    return;
  }

  let overlay = document.getElementById('qrShareOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'qrShareOverlay';
    overlay.className = 'modal-overlay qr-share-overlay';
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

  overlay.innerHTML = `
    <div class="modal qr-share-modal" role="dialog" aria-modal="true" aria-labelledby="qrShareTitle">
      <div class="qr-head">
        <div>
          <div class="ais-wizard-eyebrow">TERCİH LİSTESİ QR PAYLAŞIMI</div>
          <h3 id="qrShareTitle">QR Kod ile Paylaş</h3>
        </div>
        <button type="button" class="drawer-close-circle" id="qrCloseBtn" aria-label="Kapat">
          <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="qr-card-stage">
        <div class="qr-white-frame">
          <canvas id="qrShareCanvas" class="qr-canvas" aria-label="Tercih listesi QR kodu"></canvas>
        </div>
        <div class="qr-caption">
          <strong>${escapeHtml(studentName || 'YKS 2027 Tercih Listem')}</strong>
          <span>${programCount} tercih · Telefon kamerasıyla okutunca liste anında açılır</span>
        </div>
      </div>

      <div class="qr-actions">
        <button type="button" class="btn btn-primary" id="qrShareImageBtn">${SF_SYM.upload} QR Görselini Paylaş</button>
        <button type="button" class="btn btn-soft" id="qrCopyLinkBtn">${SF_SYM.copy} Linki Kopyala</button>
      </div>
    </div>
  `;

  try {
    const canvas = overlay.querySelector('#qrShareCanvas');
    if (canvas) renderQrToCanvas(canvas, shareUrl, { pixelSize: 520 });
  } catch (err) {
    showToastFn?.(`QR oluşturulamadı: ${err?.message || 'Liste çok uzun'}`, 'error');
    return;
  }

  overlay.querySelector('#qrCloseBtn')?.addEventListener('click', closeModal);
  overlay.querySelector('#qrCopyLinkBtn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard?.writeText(shareUrl);
      playHapticFn?.('commit');
      showToastFn?.('Tercih listesi linki panoya kopyalandı!', 'success');
    } catch {
      showToastFn?.('Link kopyalanamadı.', 'error');
    }
  });
  overlay.querySelector('#qrShareImageBtn')?.addEventListener('click', async () => {
    playHapticFn?.('commit');
    const canvas = overlay.querySelector('#qrShareCanvas');
    if (!canvas) return;
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/png', 1));
    if (!blob) return;
    if (typeof File !== 'undefined' && typeof navigator.share === 'function') {
      const file = new File([blob], 'TercihAtlas-Liste-QR.png', { type: 'image/png' });
      try {
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'TercihAtlas Tercih Listesi QR' });
          return;
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'TercihAtlas-Liste-QR.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToastFn?.('QR kod PNG olarak indirildi.', 'success');
  });

  overlay.onclick = (e) => {
    if (e.target === overlay) closeModal();
  };

  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.addEventListener('keydown', onKeyDown);
}
