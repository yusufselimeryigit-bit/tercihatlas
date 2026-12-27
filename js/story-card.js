/**
 * TercihAtlas — “Hedefim 2027” Instagram Story & WhatsApp 9:16 Poster Generator (v182)
 * Generates a crisp 1080×1920 retina PNG card with:
 *  - YKS 2027 live countdown & season progress
 *  - Selected #1 target university & department + 2026 rank
 *  - Apple Fitness-style 3 concentric weekly activity rings (TYT, AYT, Topics)
 *  - Selectable OLED Dark / Apple Editorial Light themes
 */

import { escapeHtml, formatRank } from './utils.js?v=198';
import { SF_SYM } from './sf-symbols.js?v=181';
import { computeWeeklyYksActivity } from './fitness-rings.js?v=181';
import { computeTopicStats } from './study-topics-interview.js?v=198';

const RISK_LABELS = {
  hayal: 'Sürpriz Hedef',
  hedef: 'Ana Hedef',
  guvenli: 'Garanti Tercih',
};

function getYks2027Countdown() {
  const now = new Date();
  const seasonStart = new Date(2026, 8, 1, 0, 0, 0); // 1 Sep 2026
  const tytDate = new Date(2027, 5, 19, 10, 15, 0); // 19 Jun 2027
  const msDay = 24 * 60 * 60 * 1000;
  const daysLeft = Math.max(0, Math.ceil((tytDate.getTime() - now.getTime()) / msDay));
  const progress = Math.max(0.04, Math.min(1, (now.getTime() - seasonStart.getTime()) / Math.max(1, tytDate.getTime() - seasonStart.getTime())));
  return { daysLeft, progress };
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const lines = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      lines.push(line);
      line = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [line, ...words.slice(i + 1)].join(' ');
        let trimmed = rest;
        while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
          trimmed = trimmed.slice(0, -1).trim();
        }
        lines.push(trimmed === rest ? rest : `${trimmed}…`);
        return lines;
      }
    }
  }
  lines.push(line);
  return lines.slice(0, maxLines);
}

/**
 * Draws the 1080×1920 9:16 Apple-style "Hedefim 2027" poster onto the given Canvas.
 */
export function renderStoryPosterCanvas(canvas, state, { theme = 'dark', programCode = '' } = {}) {
  const W = 1080;
  const H = 1920;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isDark = theme === 'dark';
  const fontSans = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif';
  const fontRound = '"SF Pro Rounded", ui-rounded, -apple-system, BlinkMacSystemFont, sans-serif';

  const programs = state?.programs || [];
  const chosenProg =
    (programCode && programs.find((p) => String(p.code) === String(programCode))) ||
    programs[0] ||
    null;

  const { daysLeft, progress } = getYks2027Countdown();
  const topicStats = computeTopicStats(state?.topicProgress || {});
  const act = computeWeeklyYksActivity(state?.examHistory || [], topicStats);

  // 1. Background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  if (isDark) {
    bgGrad.addColorStop(0, '#05070D');
    bgGrad.addColorStop(0.5, '#000000');
    bgGrad.addColorStop(1, '#090D16');
  } else {
    bgGrad.addColorStop(0, '#F5F7FC');
    bgGrad.addColorStop(0.55, '#EEF2FA');
    bgGrad.addColorStop(1, '#E6EEF9');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient radial glows
  const glowA = ctx.createRadialGradient(W * 0.85, H * 0.14, 20, W * 0.85, H * 0.14, 520);
  glowA.addColorStop(0, isDark ? 'rgba(10, 132, 255, 0.24)' : 'rgba(0, 122, 255, 0.14)');
  glowA.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, W, H);

  const glowB = ctx.createRadialGradient(W * 0.14, H * 0.78, 20, W * 0.14, H * 0.78, 560);
  glowB.addColorStop(0, isDark ? 'rgba(250, 17, 79, 0.16)' : 'rgba(52, 199, 89, 0.12)');
  glowB.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, W, H);

  const textPrimary = isDark ? '#F5F5F7' : '#1D1D1F';
  const textSecondary = isDark ? '#A1A1A6' : '#515154';
  const textTertiary = isDark ? '#76767D' : '#86868B';
  const cardBg = isDark ? '#141519' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(29, 29, 31, 0.08)';
  const accentBlue = isDark ? '#0A84FF' : '#007AFF';

  const padX = 72;
  const cardW = W - padX * 2;

  // 2. Top Brand Header
  ctx.font = `700 25px ${fontSans}`;
  const brandTxt = 'TERCİHATLAS · HEDEFİM 2027';
  const brandPillW = Math.ceil(ctx.measureText(brandTxt).width) + 56;
  roundRectPath(ctx, padX, 118, brandPillW, 62, 31);
  ctx.fillStyle = isDark ? 'rgba(10, 132, 255, 0.16)' : 'rgba(0, 122, 255, 0.1)';
  ctx.fill();
  ctx.strokeStyle = isDark ? 'rgba(10, 132, 255, 0.35)' : 'rgba(0, 122, 255, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = accentBlue;
  ctx.textBaseline = 'middle';
  ctx.fillText(brandTxt, padX + 28, 149);

  // Student name (optional subtle pill on right)
  const studentLabel = (state?.studentName || '').trim();
  if (studentLabel) {
    ctx.textAlign = 'right';
    ctx.fillStyle = textSecondary;
    ctx.font = `600 28px ${fontSans}`;
    ctx.fillText(studentLabel.slice(0, 22), W - padX, 149);
    ctx.textAlign = 'left';
  }

  // 3. Countdown Hero Block
  const heroY = 236;
  const heroH = 380;
  roundRectPath(ctx, padX, heroY, cardW, heroH, 44);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.strokeStyle = cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = accentBlue;
  ctx.font = `700 26px ${fontSans}`;
  ctx.fillText('YKS 2027 GERİ SAYIM · 19 HAZİRAN', padX + 52, heroY + 68);

  ctx.fillStyle = textPrimary;
  ctx.font = `800 162px ${fontRound}`;
  ctx.fillText(String(daysLeft), padX + 48, heroY + 194);
  const numW = ctx.measureText(String(daysLeft)).width;

  ctx.fillStyle = textSecondary;
  ctx.font = `700 44px ${fontRound}`;
  ctx.fillText('GÜN KALDI', padX + 68 + numW, heroY + 216);

  // Season progress bar
  const barX = padX + 52;
  const barY = heroY + 306;
  const barW = cardW - 104;
  const barH = 18;
  roundRectPath(ctx, barX, barY, barW, barH, 9);
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(29,29,31,0.08)';
  ctx.fill();

  const barFillGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  barFillGrad.addColorStop(0, '#007AFF');
  barFillGrad.addColorStop(1, '#34C759');
  roundRectPath(ctx, barX, barY, Math.max(24, barW * progress), barH, 9);
  ctx.fillStyle = barFillGrad;
  ctx.fill();

  ctx.fillStyle = textTertiary;
  ctx.font = `600 22px ${fontSans}`;
  ctx.fillText(`Sezon ilerlemesi %${Math.round(progress * 100)}`, barX, barY + 42);

  // 4. #1 Target Program Card
  const targetY = heroY + heroH + 38;
  const targetH = 440;
  roundRectPath(ctx, padX, targetY, cardW, targetH, 44);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.strokeStyle = cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Accent vertical rail
  roundRectPath(ctx, padX + 42, targetY + 46, 10, 74, 5);
  ctx.fillStyle = accentBlue;
  ctx.fill();

  ctx.fillStyle = textTertiary;
  ctx.font = `700 24px ${fontSans}`;
  ctx.fillText(chosenProg ? '1 NUMARALI HEDEF BÖLÜMÜM' : 'YKS 2027 HEDEF ROTAM', padX + 74, targetY + 66);

  const riskKey = chosenProg?.risk || 'hedef';
  const riskText = chosenProg ? (RISK_LABELS[riskKey] || 'Ana Hedef') : `${state?.preferredScoreType || 'YKS'} Hazırlık`;
  ctx.fillStyle = accentBlue;
  ctx.font = `700 26px ${fontSans}`;
  ctx.fillText(riskText, padX + 74, targetY + 104);

  if (chosenProg) {
    ctx.fillStyle = textPrimary;
    ctx.font = `800 54px ${fontSans}`;
    const deptLines = wrapTextLines(ctx, chosenProg.department, cardW - 104, 2);
    deptLines.forEach((ln, idx) => {
      ctx.fillText(ln, padX + 52, targetY + 188 + idx * 66);
    });

    const uniY = targetY + 188 + deptLines.length * 66 + 14;
    ctx.fillStyle = textSecondary;
    ctx.font = `650 32px ${fontSans}`;
    const uniLines = wrapTextLines(ctx, chosenProg.university, cardW - 104, 1);
    ctx.fillText(uniLines[0], padX + 52, uniY);

    const metaParts = [chosenProg.city, chosenProg.scoreType, chosenProg.language, chosenProg.scholarship].filter(Boolean);
    ctx.fillStyle = textTertiary;
    ctx.font = `500 25px ${fontSans}`;
    ctx.fillText(metaParts.join(' · ').slice(0, 56), padX + 52, uniY + 46);

    // Bottom rank chip
    const chipY = targetY + targetH - 86;
    roundRectPath(ctx, padX + 52, chipY, cardW - 104, 54, 18);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(29,29,31,0.045)';
    ctx.fill();

    ctx.fillStyle = textSecondary;
    ctx.font = `600 24px ${fontSans}`;
    ctx.fillText('2026 Taban Sıralama', padX + 78, chipY + 28);

    ctx.textAlign = 'right';
    ctx.fillStyle = textPrimary;
    ctx.font = `800 30px ${fontRound}`;
    ctx.fillText(chosenProg.latestRank ? `#${formatRank(chosenProg.latestRank)}` : 'Yeni Bölüm', padX + cardW - 78, chipY + 28);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = textPrimary;
    ctx.font = `800 52px ${fontSans}`;
    const rankStr = state?.targetRank ? `Hedef İlk ${formatRank(state.targetRank)}` : 'YKS 2027 Zirve Yolculuğu';
    ctx.fillText(rankStr, padX + 52, targetY + 210);

    ctx.fillStyle = textSecondary;
    ctx.font = `500 30px ${fontSans}`;
    ctx.fillText('Her gün bir adım daha yakın.', padX + 52, targetY + 278);
  }

  // 5. Apple Fitness Weekly Activity Rings Card
  const ringCardY = targetY + targetH + 38;
  const ringCardH = 490;
  roundRectPath(ctx, padX, ringCardY, cardW, ringCardH, 44);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.strokeStyle = cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = textTertiary;
  ctx.font = `700 24px ${fontSans}`;
  ctx.fillText('HAFTALIK ÇALIŞMA HALKALARI', padX + 52, ringCardY + 64);

  // Draw 3 concentric rings on left side of card
  const cx = padX + 215;
  const cy = ringCardY + 282;
  const rings = [
    { r: 142, ratio: act.tytRatio, color: '#FA114F', track: isDark ? 'rgba(250,17,79,0.22)' : 'rgba(250,17,79,0.14)' },
    { r: 106, ratio: act.aytRatio, color: isDark ? '#92E82A' : '#34C759', track: isDark ? 'rgba(146,232,42,0.2)' : 'rgba(52,199,89,0.15)' },
    { r: 70, ratio: act.topicRatio, color: isDark ? '#00D4FF' : '#007AFF', track: isDark ? 'rgba(0,212,255,0.2)' : 'rgba(0,122,255,0.14)' },
  ];

  for (const rg of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, rg.r, 0, Math.PI * 2);
    ctx.strokeStyle = rg.track;
    ctx.lineWidth = 26;
    ctx.stroke();

    if (rg.ratio > 0) {
      const eff = Math.max(0.04, Math.min(1, rg.ratio));
      ctx.beginPath();
      ctx.arc(cx, cy, rg.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * eff);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = textPrimary;
  ctx.font = `800 46px ${fontRound}`;
  ctx.fillText(String(act.weeklyTotal), cx, cy - 8);
  ctx.fillStyle = textTertiary;
  ctx.font = `700 18px ${fontSans}`;
  ctx.fillText('DENEME', cx, cy + 26);
  ctx.textAlign = 'left';

  // Metrics column on right side of rings
  const mx = padX + 410;
  const mw = cardW - 462;
  const metrics = [
    { label: 'TYT Denemesi', val: `${act.weeklyTyt}/${act.goals.tyt}`, sub: 'Son 7 gün', color: '#FA114F' },
    { label: 'AYT Denemesi', val: `${act.weeklyAyt}/${act.goals.ayt}`, sub: 'Son 7 gün', color: isDark ? '#92E82A' : '#248A3D' },
    { label: 'Konu İlerlemesi', val: `%${act.topicPct}`, sub: `${act.topicDone}/${act.topicTotal} konu`, color: isDark ? '#00D4FF' : '#007AFF' },
  ];

  metrics.forEach((m, idx) => {
    const ry = ringCardY + 126 + idx * 112;
    roundRectPath(ctx, mx, ry, mw, 94, 24);
    ctx.fillStyle = isDark ? '#202126' : '#F4F5F8';
    ctx.fill();

    roundRectPath(ctx, mx + 20, ry + 20, 8, 54, 4);
    ctx.fillStyle = m.color;
    ctx.fill();

    ctx.fillStyle = textPrimary;
    ctx.font = `700 28px ${fontSans}`;
    ctx.fillText(m.label, mx + 44, ry + 36);

    ctx.fillStyle = textTertiary;
    ctx.font = `500 22px ${fontSans}`;
    ctx.fillText(m.sub, mx + 44, ry + 68);

    ctx.textAlign = 'right';
    ctx.fillStyle = m.color;
    ctx.font = `800 38px ${fontRound}`;
    ctx.fillText(m.val, mx + mw - 26, ry + 48);
    ctx.textAlign = 'left';
  });

  // 6. Clean Footer (Zero personal username)
  ctx.textAlign = 'center';
  ctx.fillStyle = textSecondary;
  ctx.font = `700 28px ${fontSans}`;
  ctx.fillText('TercihAtlas · YKS 2027 Tercih & Çalışma Rehberi', W / 2, H - 118);

  ctx.fillStyle = textTertiary;
  ctx.font = `500 23px ${fontSans}`;
  ctx.fillText('21.493 YÖK Atlas Programı · Çevrimdışı iOS Uygulaması', W / 2, H - 76);
  ctx.textAlign = 'left';
}

/**
 * Opens the "Hedefim 2027" Story & WhatsApp Card Generator modal on document.body.
 */
export function openStoryCardModal(state, { playHapticFn, showToastFn } = {}) {
  let theme = 'dark';
  const programs = (state?.programs || []).slice(0, 24);
  let selectedCode = programs[0]?.code ? String(programs[0].code) : '';

  let overlay = document.getElementById('storyCardOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'storyCardOverlay';
    overlay.className = 'modal-overlay story-card-overlay';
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

  const getPngBlob = async () => {
    const canvas = overlay.querySelector('#storyPosterCanvas');
    if (!canvas) return null;
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1));
  };

  const downloadBlob = (blob) => {
    const stamp = new Date().toISOString().slice(0, 10);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TercihAtlas-Hedefim2027-${stamp}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const renderCanvasNow = () => {
    const canvas = overlay.querySelector('#storyPosterCanvas');
    if (canvas) {
      renderStoryPosterCanvas(canvas, state, { theme, programCode: selectedCode });
    }
  };

  const renderModal = () => {
    overlay.innerHTML = `
      <div class="modal story-card-modal" role="dialog" aria-modal="true" aria-labelledby="storyCardTitle">
        <div class="story-card-head">
          <div>
            <div class="ais-wizard-eyebrow">9:16 HİKAYE &amp; WHATSAPP KARTI</div>
            <h3 id="storyCardTitle">Hedefim 2027 Poster</h3>
          </div>
          <button type="button" class="drawer-close-circle" id="storyCardCloseBtn" aria-label="Kapat">
            <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="story-card-controls">
          <div class="segmented" role="tablist" aria-label="Kart teması">
            <button type="button" class="seg-btn seg-btn-sm ${theme === 'dark' ? 'active' : ''}" data-story-theme="dark">OLED Gece</button>
            <button type="button" class="seg-btn seg-btn-sm ${theme === 'light' ? 'active' : ''}" data-story-theme="light">Apple Açık</button>
          </div>
          ${programs.length > 1
            ? `<select class="select story-prog-select" id="storyProgSelect" aria-label="Öne çıkarılacak hedef bölüm">
                ${programs
                  .map(
                    (p, i) => `<option value="${escapeHtml(p.code)}" ${String(p.code) === selectedCode ? 'selected' : ''}>#${String(i + 1).padStart(2, '0')} · ${escapeHtml(p.university)} — ${escapeHtml(p.department)}</option>`,
                  )
                  .join('')}
              </select>`
            : ''}
        </div>

        <div class="story-preview-stage">
          <canvas id="storyPosterCanvas" class="story-poster-canvas" aria-label="Hedefim 2027 kart önizlemesi"></canvas>
        </div>

        <div class="story-card-actions">
          <button type="button" class="btn btn-primary story-share-btn" id="storyShareBtn">
            ${SF_SYM.upload} Hikaye / WhatsApp Paylaş
          </button>
          <button type="button" class="btn btn-soft" id="storyDownloadBtn">
            ${SF_SYM.download} İndir
          </button>
        </div>
      </div>
    `;

    renderCanvasNow();

    overlay.querySelector('#storyCardCloseBtn')?.addEventListener('click', closeModal);

    overlay.querySelectorAll('[data-story-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        theme = btn.dataset.storyTheme === 'light' ? 'light' : 'dark';
        playHapticFn?.('step');
        renderModal();
      });
    });

    overlay.querySelector('#storyProgSelect')?.addEventListener('change', (e) => {
      selectedCode = e.target.value || '';
      playHapticFn?.('tick');
      renderCanvasNow();
    });

    overlay.querySelector('#storyShareBtn')?.addEventListener('click', async () => {
      playHapticFn?.('commit');
      const blob = await getPngBlob();
      if (!blob) return;
      const file = new File([blob], 'TercihAtlas-Hedefim2027.png', { type: 'image/png' });
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'Hedefim 2027 — TercihAtlas',
          });
          return;
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
      downloadBlob(blob);
      showToastFn?.('9:16 Hedefim 2027 görseli kaydedildi — Instagram/WhatsApp’ta paylaşabilirsin!', 'success');
    });

    overlay.querySelector('#storyDownloadBtn')?.addEventListener('click', async () => {
      playHapticFn?.('commit');
      const blob = await getPngBlob();
      if (!blob) return;
      // On iOS WKWebView, <a download> is ignored — use native Share Sheet ("Görüntüyü Kaydet")
      const isNativeIos = Boolean(window.Capacitor?.isNativePlatform?.() && window.Capacitor?.getPlatform?.() === 'ios');
      if (isNativeIos && typeof File !== 'undefined' && typeof navigator.share === 'function') {
        const file = new File([blob], 'TercihAtlas-Hedefim2027.png', { type: 'image/png' });
        try {
          if (!navigator.canShare || navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: 'Hedefim 2027 — TercihAtlas',
            });
            return;
          }
        } catch (err) {
          if (err?.name === 'AbortError') return;
        }
      }
      downloadBlob(blob);
      showToastFn?.('9:16 Hedefim 2027 kartı PNG olarak indirildi.', 'success');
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
