/**
 * TercihAtlas — One-Tap Parent & Guidance Counselor Report Card (v165)
 * Renders a crisp Apple-editorial Retina PNG summary card with the official TercihAtlas logo,
 * strict non-overlapping column lanes, and native iOS Share Sheet / WhatsApp / PNG / PDF support.
 */

let cachedLogoPromise = null;

function loadBrandLogo() {
  if (!cachedLogoPromise) {
    cachedLogoPromise = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = './icon-192.png';
    });
  }
  return cachedLogoPromise;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fitText(ctx, text, maxWidth) {
  const s = String(text || '').trim();
  if (!s) return '';
  if (ctx.measureText(s).width <= maxWidth) return s;
  let out = s;
  while (out.length > 2 && ctx.measureText(out + '…').width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out.trimEnd() + '…';
}

function fmtRank(n) {
  const v = Number(n);
  if (!Number.isFinite(v) || v <= 0) return '—';
  return v.toLocaleString('tr-TR');
}

function formatCityCase(city) {
  return String(city || '')
    .toLocaleLowerCase('tr')
    .replace(/(^|\s|[-/])(\S)/g, (_, p1, p2) => p1 + p2.toLocaleUpperCase('tr'));
}

export function buildParentReportTextSummary(state) {
  const list = (state.programs || []).slice(0, 24);
  const hayal = list.filter((p) => p.risk === 'hayal').length;
  const hedef = list.filter((p) => (p.risk || 'hedef') === 'hedef').length;
  const guvenli = list.filter((p) => p.risk === 'guvenli').length;
  const header = [
    `TercihAtlas — YKS 2027 Tercih & Rehberlik Özeti`,
    `Öğrenci: ${state.studentName || 'Öğrenci'} · Puan Türü: ${state.preferredScoreType || 'EA'}${state.targetRank ? ` · Hedef: #${fmtRank(state.targetRank)}` : ''}`,
    `Toplam: ${list.length}/24 Tercih (${hayal} Sürpriz · ${hedef} Hedef · ${guvenli} Garanti)`,
    '',
  ];
  const rows = list.map((p, idx) => {
    const no = String(idx + 1).padStart(2, '0');
    const rk = p.risk === 'hayal' ? 'Sürpriz' : p.risk === 'guvenli' ? 'Garanti' : 'Hedef';
    return `${no}. ${p.university} — ${p.department} (${formatCityCase(p.city)}) · #${fmtRank(p.latestRank)} [${rk}]`;
  });
  return [...header, ...rows, '', 'TercihAtlas ile oluşturuldu.'].join('\n');
}

export async function generateParentReportCanvas(state) {
  const logoImg = await loadBrandLogo();
  const programs = (state.programs || []).slice(0, 24);
  const W = 1200;
  const pad = 56;
  const cardLeft = pad;
  const cardRight = W - pad; // 1144
  const cardW = cardRight - cardLeft; // 1088

  const rowH = 74;
  const tableHeaderH = 48;
  const tableTopY = 496;
  const footerH = 104;
  const listAreaH = Math.max(220, tableHeaderH + Math.max(programs.length, 1) * rowH + 22);
  const H = Math.max(920, tableTopY + listAreaH + footerH);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#F4F7FC');
  bgGrad.addColorStop(1, '#EDF2FA');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Top accent bar
  const topGrad = ctx.createLinearGradient(0, 0, W, 0);
  topGrad.addColorStop(0, '#007AFF');
  topGrad.addColorStop(1, '#5856D6');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 12);

  const font = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif';

  // Official TercihAtlas App Logo (rounded squircle)
  const logoX = pad;
  const logoY = 48;
  const logoSize = 70;
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  roundRectPath(ctx, logoX, logoY, logoSize, logoSize, 17);
  ctx.fillStyle = '#F5F2EA';
  ctx.fill();
  ctx.restore();

  if (logoImg) {
    ctx.save();
    roundRectPath(ctx, logoX, logoY, logoSize, logoSize, 17);
    ctx.clip();
    ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
    ctx.restore();
  } else {
    roundRectPath(ctx, logoX, logoY, logoSize, logoSize, 17);
    ctx.fillStyle = '#0F1F4B';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 28px ${font}`;
    ctx.textAlign = 'center';
    ctx.fillText('TA', logoX + logoSize / 2, logoY + 45);
    ctx.textAlign = 'left';
  }
  roundRectPath(ctx, logoX, logoY, logoSize, logoSize, 17);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Brand Title & Eyebrow
  ctx.fillStyle = '#0F172A';
  ctx.font = `800 34px ${font}`;
  ctx.fillText('TercihAtlas', logoX + logoSize + 20, 81);

  ctx.fillStyle = '#64748B';
  ctx.font = `650 17px ${font}`;
  ctx.fillText('YKS 2027 VELİ & REHBERLİK ÖZET KARNESİ', logoX + logoSize + 20, 109);

  // Date pill right
  const dateStr = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  ctx.font = `600 17px ${font}`;
  const dw = ctx.measureText(dateStr).width + 36;
  roundRectPath(ctx, cardRight - dw, 62, dw, 42, 21);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#334155';
  ctx.textAlign = 'center';
  ctx.fillText(dateStr, cardRight - dw / 2, 89);
  ctx.textAlign = 'left';

  // Student Banner Card
  const bannerY = 148;
  roundRectPath(ctx, cardLeft, bannerY, cardW, 134, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.stroke();

  const hayalCnt = programs.filter((p) => p.risk === 'hayal').length;
  const hedefCnt = programs.filter((p) => (p.risk || 'hedef') === 'hedef').length;
  const guvCnt = programs.filter((p) => p.risk === 'guvenli').length;
  const devletCnt = programs.filter((p) => !/vakıf|vakif/i.test(String(p.universityType || ''))).length;
  const vakifCnt = programs.length - devletCnt;
  const ranks = programs.map((p) => Number(p.latestRank)).filter((r) => Number.isFinite(r) && r > 0);
  const minRank = ranks.length ? Math.min(...ranks) : null;
  const maxRank = ranks.length ? Math.max(...ranks) : null;

  const safetyLabel = guvCnt >= 3 ? 'Güçlü Emniyet Ağı' : guvCnt >= 1 ? 'Orta Emniyet Ağı' : 'Garanti Tercih Eksik';
  const safetyBg = guvCnt >= 3 ? '#E8F9EE' : guvCnt >= 1 ? '#FFF4E5' : '#FFECEB';
  const safetyFg = guvCnt >= 3 ? '#15803D' : guvCnt >= 1 ? '#C2410C' : '#DC2626';
  ctx.font = `700 17px ${font}`;
  const sw = ctx.measureText(safetyLabel).width + 36;
  const badgeX = cardRight - 28 - sw;
  roundRectPath(ctx, badgeX, bannerY + 46, sw, 42, 21);
  ctx.fillStyle = safetyBg;
  ctx.fill();
  ctx.fillStyle = safetyFg;
  ctx.textAlign = 'center';
  ctx.fillText(safetyLabel, badgeX + sw / 2, bannerY + 73);
  ctx.textAlign = 'left';

  const studentMaxW = Math.max(360, badgeX - (cardLeft + 28) - 24);
  const studentName = state.studentName || 'YKS 2027 Adayı';
  const pt = state.preferredScoreType || 'EA';
  const homeCity = state.homeCity || 'İstanbul';
  const targetStr = state.targetRank ? `#${fmtRank(state.targetRank)}` : 'Belirlenmedi';

  ctx.fillStyle = '#64748B';
  ctx.font = `700 14px ${font}`;
  ctx.fillText('ÖĞRENCİ PROFİLİ', cardLeft + 28, bannerY + 37);

  ctx.fillStyle = '#0F172A';
  ctx.font = `800 32px ${font}`;
  ctx.fillText(fitText(ctx, studentName, studentMaxW), cardLeft + 28, bannerY + 78);

  ctx.fillStyle = '#475569';
  ctx.font = `500 18px ${font}`;
  ctx.fillText(
    fitText(ctx, `Puan Türü: ${pt}  ·  Ev Şehri: ${homeCity}  ·  Hedef: ${targetStr}`, studentMaxW),
    cardLeft + 28,
    bannerY + 111,
  );

  // 4 KPI Cards
  const kpiY = 304;
  const kpiGap = 18;
  const kpiW = (cardW - kpiGap * 3) / 4;
  const kpiH = 128;
  const kpis = [
    { label: 'TERCİH SAYISI', value: `${programs.length} / 24`, sub: `${24 - programs.length} boş slot`, accent: '#007AFF' },
    { label: 'RİSK DAĞILIMI', value: `${hayalCnt} · ${hedefCnt} · ${guvCnt}`, sub: 'Sürpriz · Hedef · Garanti', accent: '#5856D6' },
    { label: 'SIRALAMA BANDI', value: minRank ? `#${fmtRank(minRank)}` : '—', sub: maxRank ? `En geniş: #${fmtRank(maxRank)}` : 'Liste boş', accent: '#0F172A' },
    { label: 'ÜNİVERSİTE TÜRÜ', value: `${devletCnt} Devlet`, sub: `${vakifCnt} Vakıf / Özel`, accent: '#16A34A' },
  ];

  kpis.forEach((k, i) => {
    const x = cardLeft + i * (kpiW + kpiGap);
    roundRectPath(ctx, x, kpiY, kpiW, kpiH, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = `700 13.5px ${font}`;
    ctx.fillText(fitText(ctx, k.label, kpiW - 40), x + 20, kpiY + 33);

    ctx.fillStyle = k.accent;
    ctx.font = `800 28px ${font}`;
    ctx.fillText(fitText(ctx, k.value, kpiW - 40), x + 20, kpiY + 75);

    ctx.fillStyle = '#64748B';
    ctx.font = `500 14.5px ${font}`;
    ctx.fillText(fitText(ctx, k.sub, kpiW - 40), x + 20, kpiY + 105);
  });

  // Risk Proportion Bar
  const barY = 454;
  roundRectPath(ctx, cardLeft, barY, cardW, 14, 7);
  ctx.fillStyle = '#E2E8F0';
  ctx.fill();
  if (programs.length > 0) {
    const wH = (hayalCnt / programs.length) * cardW;
    const wT = (hedefCnt / programs.length) * cardW;
    const wG = (guvCnt / programs.length) * cardW;
    ctx.save();
    roundRectPath(ctx, cardLeft, barY, cardW, 14, 7);
    ctx.clip();
    if (wH > 0) { ctx.fillStyle = '#FF3B30'; ctx.fillRect(cardLeft, barY, wH, 14); }
    if (wT > 0) { ctx.fillStyle = '#007AFF'; ctx.fillRect(cardLeft + wH, barY, wT, 14); }
    if (wG > 0) { ctx.fillStyle = '#34C759'; ctx.fillRect(cardLeft + wH + wT, barY, wG, 14); }
    ctx.restore();
  }

  // Preference Table Card — Strict Non-Overlapping Column Coordinates (cardLeft=56 .. cardRight=1144)
  // Lane 1 (SIRA):        76..124   (48px)
  // Lane 2 (ÜNİ & BÖLÜM): 148..634  (486px)
  // Lane 3 (ŞEHİR/BURS):  658..838  (180px)
  // Lane 4 (2026 SIRA):   862..996  (134px, right-aligned at 996)
  // Lane 5 (DURUM):       1020..1122 (102px, centered at 1071)
  const COL = {
    slotX: cardLeft + 20,         // 76
    slotW: 48,
    deptX: cardLeft + 92,         // 148
    deptMaxW: 486,
    cityX: cardLeft + 602,        // 658
    cityMaxW: 180,
    rankRightX: cardRight - 148,  // 996
    rankMaxW: 134,
    pillX: cardRight - 124,       // 1020
    pillW: 102,
  };

  roundRectPath(ctx, cardLeft, tableTopY, cardW, listAreaH, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.stroke();

  // Table header strip
  ctx.save();
  roundRectPath(ctx, cardLeft, tableTopY, cardW, listAreaH, 24);
  ctx.clip();
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(cardLeft, tableTopY, cardW, tableHeaderH);
  ctx.restore();

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardLeft, tableTopY + tableHeaderH);
  ctx.lineTo(cardRight, tableTopY + tableHeaderH);
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = `700 13.5px ${font}`;
  ctx.textAlign = 'center';
  ctx.fillText('SIRA', COL.slotX + COL.slotW / 2, tableTopY + 30);
  ctx.textAlign = 'left';
  ctx.fillText('ÜNİVERSİTE VE BÖLÜM', COL.deptX, tableTopY + 30);
  ctx.fillText('ŞEHİR / BURS', COL.cityX, tableTopY + 30);
  ctx.textAlign = 'right';
  ctx.fillText('2026 SIRA', COL.rankRightX, tableTopY + 30);
  ctx.textAlign = 'center';
  ctx.fillText('DURUM', COL.pillX + COL.pillW / 2, tableTopY + 30);
  ctx.textAlign = 'left';

  if (programs.length === 0) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = `600 22px ${font}`;
    ctx.textAlign = 'center';
    ctx.fillText('Tercih listende henüz bölüm bulunmuyor.', W / 2, tableTopY + 145);
    ctx.textAlign = 'left';
  } else {
    programs.forEach((p, idx) => {
      const ry = tableTopY + tableHeaderH + idx * rowH;
      if (idx > 0) {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cardLeft + 20, ry);
        ctx.lineTo(cardRight - 20, ry);
        ctx.stroke();
      }

      // 1. Slot Number Pill
      roundRectPath(ctx, COL.slotX, ry + 20, COL.slotW, 34, 10);
      ctx.fillStyle = '#F1F5F9';
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.font = `700 16px ${font}`;
      ctx.textAlign = 'center';
      ctx.fillText(String(idx + 1).padStart(2, '0'), COL.slotX + COL.slotW / 2, ry + 43);
      ctx.textAlign = 'left';

      // 2. Department + University (2 stacked lines)
      ctx.fillStyle = '#0F172A';
      ctx.font = `700 17.5px ${font}`;
      ctx.fillText(fitText(ctx, p.department || '', COL.deptMaxW), COL.deptX, ry + 32);

      ctx.fillStyle = '#64748B';
      ctx.font = `500 14.5px ${font}`;
      ctx.fillText(fitText(ctx, `${p.university || ''} · ${p.scoreType || pt}`, COL.deptMaxW), COL.deptX, ry + 56);

      // 3. City + Scholarship (2 clean stacked lines, zero collision with rank!)
      const cityLbl = formatCityCase(p.city || '—');
      const scholLbl = p.scholarship || (/vakıf|vakif/i.test(String(p.universityType || '')) ? 'Vakıf' : 'Devlet');
      ctx.fillStyle = '#1E293B';
      ctx.font = `600 15.5px ${font}`;
      ctx.fillText(fitText(ctx, cityLbl, COL.cityMaxW), COL.cityX, ry + 32);

      ctx.fillStyle = '#64748B';
      ctx.font = `500 14px ${font}`;
      ctx.fillText(fitText(ctx, scholLbl, COL.cityMaxW), COL.cityX, ry + 55);

      // 4. 2026 Rank (right-aligned inside dedicated 134px lane)
      ctx.textAlign = 'right';
      ctx.fillStyle = '#0F172A';
      ctx.font = `800 19px ${font}`;
      ctx.fillText(fitText(ctx, fmtRank(p.latestRank), COL.rankMaxW), COL.rankRightX, ry + 44);

      // 5. Risk Status Pill
      const rk = p.risk === 'hayal'
        ? { label: 'Sürpriz', bg: '#FFECEB', fg: '#DC2626' }
        : p.risk === 'guvenli'
          ? { label: 'Garanti', bg: '#E8F9EE', fg: '#15803D' }
          : { label: 'Hedef', bg: '#EBF5FF', fg: '#007AFF' };
      roundRectPath(ctx, COL.pillX, ry + 20, COL.pillW, 34, 17);
      ctx.fillStyle = rk.bg;
      ctx.fill();
      ctx.fillStyle = rk.fg;
      ctx.font = `700 15px ${font}`;
      ctx.textAlign = 'center';
      ctx.fillText(rk.label, COL.pillX + COL.pillW / 2, ry + 42);
      ctx.textAlign = 'left';
    });
  }

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = `600 15.5px ${font}`;
  ctx.fillText('TercihAtlas · Resmi 2026 YÖK Atlas verileriyle oluşturulan bağımsız tercih & rehberlik özetidir.', cardLeft, H - 42);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#007AFF';
  ctx.font = `700 15.5px ${font}`;
  ctx.fillText('tercihatlas.app', cardRight, H - 42);
  ctx.textAlign = 'left';

  return canvas;
}

export async function shareParentReportCard(state, { nativeShareFn, showToast, openPrintFn } = {}) {
  const canvas = await generateParentReportCanvas(state);
  const textSummary = buildParentReportTextSummary(state);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1));
  const fileName = `TercihAtlas-Veli-Karnesi-${new Date().toISOString().slice(0, 10)}.png`;

  // 1. Native OS file share (iOS Safari / WKWebView Web Share Level 2 -> WhatsApp, AirDrop, Mail, Files)
  if (blob && typeof navigator !== 'undefined' && typeof File !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([blob], fileName, { type: 'image/png' });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'TercihAtlas — Veli & Rehberlik Karnesi',
          text: `${state.studentName || 'Öğrenci'} · YKS 2027 Tercih Özeti (${(state.programs || []).length}/24 Tercih)`,
          files: [file],
        });
        showToast?.('Veli & Rehberlik karnesi paylaşıldı.', 'success');
        return { method: 'web-share-file', dataUrl: canvas.toDataURL('image/png') };
      }
    } catch (err) {
      if (err?.name === 'AbortError') return { method: 'cancelled' };
    }
  }

  // 2. Capacitor Share fallback
  const dataUrl = canvas.toDataURL('image/png');
  if (typeof nativeShareFn === 'function') {
    try {
      const res = await nativeShareFn({
        title: 'TercihAtlas — Veli & Rehberlik Karnesi',
        text: textSummary,
        dialogTitle: 'Veli & Rehberlik Karnesini Paylaş',
      });
      if (res?.cancelled) return { method: 'cancelled', dataUrl };
      if (res === true || res?.ok === true) {
        showToast?.('Tercih karnesi paylaşım menüsü açıldı.', 'success');
        return { method: 'capacitor-share', dataUrl };
      }
    } catch {
      // fall through
    }
  }

  // 3. Direct PNG download fallback
  try {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast?.('Veli & Rehberlik karnesi (PNG) indirildi.', 'success');
    return { method: 'download', dataUrl };
  } catch {
    openPrintFn?.();
    return { method: 'print', dataUrl };
  }
}
