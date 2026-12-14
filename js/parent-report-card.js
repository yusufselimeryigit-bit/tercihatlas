/**
 * TercihAtlas — One-Tap Parent & Guidance Counselor Report Card (v163)
 * Renders a crisp Apple-editorial Retina PNG summary card completely offline
 * and shares via native iOS Share Sheet / WhatsApp / Download / PDF Print.
 */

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
  const s = String(text || '');
  if (ctx.measureText(s).width <= maxWidth) return s;
  let out = s;
  while (out.length > 3 && ctx.measureText(out + '…').width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out + '…';
}

function fmtRank(n) {
  const v = Number(n);
  if (!Number.isFinite(v) || v <= 0) return '—';
  return v.toLocaleString('tr-TR');
}

export function buildParentReportTextSummary(state) {
  const list = (state.programs || []).slice(0, 24);
  const hayal = list.filter((p) => p.risk === 'hayal').length;
  const hedef = list.filter((p) => (p.risk || 'hedef') === 'hedef').length;
  const guvenli = list.filter((p) => p.risk === 'guvenli').length;
  const header = [
    `📋 TercihAtlas — YKS 2027 Tercih & Rehberlik Özeti`,
    `Öğrenci: ${state.studentName || 'Öğrenci'} · Puan Türü: ${state.preferredScoreType || 'EA'}${state.targetRank ? ` · Hedef: #${fmtRank(state.targetRank)}` : ''}`,
    `Toplam: ${list.length}/24 Tercih (${hayal} Sürpriz · ${hedef} Hedef · ${guvenli} Garanti)`,
    '',
  ];
  const rows = list.map((p, idx) => {
    const no = String(idx + 1).padStart(2, '0');
    const rk = p.risk === 'hayal' ? 'Sürpriz' : p.risk === 'guvenli' ? 'Garanti' : 'Hedef';
    return `${no}. ${p.university} — ${p.department} (${p.city || ''}) · #${fmtRank(p.latestRank)} [${rk}]`;
  });
  return [...header, ...rows, '', 'TercihAtlas ile oluşturuldu.'].join('\n');
}

export function generateParentReportCanvas(state) {
  const programs = (state.programs || []).slice(0, 24);
  const W = 1200;
  const rowH = 68;
  const tableHeaderH = 44;
  const baseTopH = 540;
  const footerH = 110;
  const listAreaH = Math.max(220, tableHeaderH + Math.max(programs.length, 1) * rowH + 24);
  const H = Math.max(1500, baseTopH + listAreaH + footerH);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#F4F7FC');
  bgGrad.addColorStop(1, '#EEF2F8');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle top accent bar
  const topGrad = ctx.createLinearGradient(0, 0, W, 0);
  topGrad.addColorStop(0, '#007AFF');
  topGrad.addColorStop(1, '#5856D6');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 12);

  const pad = 56;
  const font = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif';

  // Brand mark + Header
  roundRectPath(ctx, pad, 52, 64, 64, 16);
  ctx.fillStyle = '#0F1F4B';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 30px ${font}`;
  ctx.textAlign = 'center';
  ctx.fillText('TA', pad + 32, 95);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#0F172A';
  ctx.font = `800 34px ${font}`;
  ctx.fillText('TercihAtlas', pad + 82, 82);

  ctx.fillStyle = '#64748B';
  ctx.font = `600 18px ${font}`;
  ctx.fillText('YKS 2027 VELİ & REHBERLİK ÖZET KARNESİ', pad + 82, 110);

  // Date pill right
  const dateStr = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  ctx.font = `600 18px ${font}`;
  const dw = ctx.measureText(dateStr).width + 36;
  roundRectPath(ctx, W - pad - dw, 62, dw, 42, 21);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#334155';
  ctx.textAlign = 'center';
  ctx.fillText(dateStr, W - pad - dw / 2, 89);
  ctx.textAlign = 'left';

  // Student Banner Card
  const bannerY = 148;
  roundRectPath(ctx, pad, bannerY, W - pad * 2, 134, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.stroke();

  const studentName = state.studentName || 'YKS 2027 Adayı';
  const pt = state.preferredScoreType || 'EA';
  const homeCity = state.homeCity || 'İstanbul';
  const targetStr = state.targetRank ? `#${fmtRank(state.targetRank)}` : 'Belirlenmedi';

  ctx.fillStyle = '#64748B';
  ctx.font = `600 16px ${font}`;
  ctx.fillText('ÖĞRENCİ PROFİLİ', pad + 28, bannerY + 38);

  ctx.fillStyle = '#0F172A';
  ctx.font = `800 34px ${font}`;
  ctx.fillText(fitText(ctx, studentName, 540), pad + 28, bannerY + 80);

  ctx.fillStyle = '#475569';
  ctx.font = `500 19px ${font}`;
  ctx.fillText(`Puan Türü: ${pt}   ·   Ev Şehri: ${homeCity}   ·   Hedef Sıralama: ${targetStr}`, pad + 28, bannerY + 112);

  // Risk summary pill on right of banner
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
  ctx.font = `700 18px ${font}`;
  const sw = ctx.measureText(safetyLabel).width + 36;
  roundRectPath(ctx, W - pad - 28 - sw, bannerY + 46, sw, 42, 21);
  ctx.fillStyle = safetyBg;
  ctx.fill();
  ctx.fillStyle = safetyFg;
  ctx.textAlign = 'center';
  ctx.fillText(safetyLabel, W - pad - 28 - sw / 2, bannerY + 73);
  ctx.textAlign = 'left';

  // 4 KPI Cards
  const kpiY = 304;
  const kpiGap = 18;
  const kpiW = (W - pad * 2 - kpiGap * 3) / 4;
  const kpiH = 128;
  const kpis = [
    { label: 'TERCİH SAYISI', value: `${programs.length} / 24`, sub: `${24 - programs.length} boş slot`, accent: '#007AFF' },
    { label: 'RİSK DAĞILIMI', value: `${hayalCnt} · ${hedefCnt} · ${guvCnt}`, sub: 'Sürpriz · Hedef · Garanti', accent: '#5856D6' },
    { label: 'SIRALAMA BANDI', value: minRank ? `#${fmtRank(minRank)}` : '—', sub: maxRank ? `En geniş: #${fmtRank(maxRank)}` : 'Liste boş', accent: '#0F172A' },
    { label: 'ÜNİVERSİTE TÜRÜ', value: `${devletCnt} Devlet`, sub: `${vakifCnt} Vakıf / Özel`, accent: '#16A34A' },
  ];

  kpis.forEach((k, i) => {
    const x = pad + i * (kpiW + kpiGap);
    roundRectPath(ctx, x, kpiY, kpiW, kpiH, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = `700 14px ${font}`;
    ctx.fillText(k.label, x + 22, kpiY + 34);

    ctx.fillStyle = k.accent;
    ctx.font = `800 30px ${font}`;
    ctx.fillText(fitText(ctx, k.value, kpiW - 44), x + 22, kpiY + 76);

    ctx.fillStyle = '#64748B';
    ctx.font = `500 15px ${font}`;
    ctx.fillText(fitText(ctx, k.sub, kpiW - 44), x + 22, kpiY + 106);
  });

  // Risk Proportion Bar
  const barY = 454;
  const barW = W - pad * 2;
  roundRectPath(ctx, pad, barY, barW, 14, 7);
  ctx.fillStyle = '#E2E8F0';
  ctx.fill();
  if (programs.length > 0) {
    const wH = (hayalCnt / programs.length) * barW;
    const wT = (hedefCnt / programs.length) * barW;
    const wG = (guvCnt / programs.length) * barW;
    ctx.save();
    roundRectPath(ctx, pad, barY, barW, 14, 7);
    ctx.clip();
    if (wH > 0) { ctx.fillStyle = '#FF3B30'; ctx.fillRect(pad, barY, wH, 14); }
    if (wT > 0) { ctx.fillStyle = '#007AFF'; ctx.fillRect(pad + wH, barY, wT, 14); }
    if (wG > 0) { ctx.fillStyle = '#34C759'; ctx.fillRect(pad + wH + wT, barY, wG, 14); }
    ctx.restore();
  }

  // Preference List Table Card
  const cardY = 496;
  const cardH = listAreaH;
  roundRectPath(ctx, pad, cardY, W - pad * 2, cardH, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.stroke();

  // Table header strip
  ctx.fillStyle = '#F8FAFC';
  ctx.save();
  roundRectPath(ctx, pad, cardY, W - pad * 2, tableHeaderH, 24);
  ctx.clip();
  ctx.fillRect(pad, cardY, W - pad * 2, tableHeaderH);
  ctx.restore();

  ctx.fillStyle = '#64748B';
  ctx.font = `700 14px ${font}`;
  ctx.fillText('SIRA', pad + 24, cardY + 28);
  ctx.fillText('ÜNİVERSİTE VE BÖLÜM', pad + 96, cardY + 28);
  ctx.fillText('ŞEHİR / BURS', pad + 690, cardY + 28);
  ctx.textAlign = 'right';
  ctx.fillText('2026 SIRA', W - pad - 150, cardY + 28);
  ctx.fillText('DURUM', W - pad - 24, cardY + 28);
  ctx.textAlign = 'left';

  if (programs.length === 0) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = `600 22px ${font}`;
    ctx.textAlign = 'center';
    ctx.fillText('Tercih listende henüz bölüm bulunmuyor.', W / 2, cardY + 130);
    ctx.textAlign = 'left';
  } else {
    programs.forEach((p, idx) => {
      const ry = cardY + tableHeaderH + idx * rowH;
      if (idx > 0) {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad + 20, ry);
        ctx.lineTo(W - pad - 20, ry);
        ctx.stroke();
      }

      // Slot number pill
      roundRectPath(ctx, pad + 20, ry + 18, 48, 32, 10);
      ctx.fillStyle = '#F1F5F9';
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.font = `700 16px ${font}`;
      ctx.textAlign = 'center';
      ctx.fillText(String(idx + 1).padStart(2, '0'), pad + 44, ry + 40);
      ctx.textAlign = 'left';

      // Department & University
      ctx.fillStyle = '#0F172A';
      ctx.font = `700 18px ${font}`;
      ctx.fillText(fitText(ctx, p.department || '', 560), pad + 96, ry + 31);

      ctx.fillStyle = '#64748B';
      ctx.font = `500 15px ${font}`;
      ctx.fillText(fitText(ctx, `${p.university || ''} · ${p.scoreType || pt}`, 560), pad + 96, ry + 54);

      // City / Scholarship
      const meta = [p.city || '', p.scholarship || (p.universityType === 'Devlet' ? 'Devlet' : '')].filter(Boolean).join(' · ');
      ctx.fillStyle = '#475569';
      ctx.font = `500 15px ${font}`;
      ctx.fillText(fitText(ctx, meta, 210), pad + 690, ry + 42);

      // 2026 Rank
      ctx.textAlign = 'right';
      ctx.fillStyle = '#0F172A';
      ctx.font = `800 19px ${font}`;
      ctx.fillText(fmtRank(p.latestRank), W - pad - 150, ry + 42);

      // Risk badge
      const rk = p.risk === 'hayal' ? { label: 'Sürpriz', bg: '#FFECEB', fg: '#DC2626' }
        : p.risk === 'guvenli' ? { label: 'Garanti', bg: '#E8F9EE', fg: '#15803D' }
        : { label: 'Hedef', bg: '#EBF5FF', fg: '#007AFF' };
      roundRectPath(ctx, W - pad - 122, ry + 18, 98, 32, 16);
      ctx.fillStyle = rk.bg;
      ctx.fill();
      ctx.fillStyle = rk.fg;
      ctx.font = `700 15px ${font}`;
      ctx.textAlign = 'center';
      ctx.fillText(rk.label, W - pad - 73, ry + 40);
      ctx.textAlign = 'left';
    });
  }

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = `600 16px ${font}`;
  ctx.fillText('TercihAtlas · Resmi 2026 YÖK Atlas verileriyle oluşturulan bağımsız tercih & rehberlik özetidir.', pad, H - 46);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#007AFF';
  ctx.font = `700 16px ${font}`;
  ctx.fillText('tercihatlas.app', W - pad, H - 46);
  ctx.textAlign = 'left';

  return canvas;
}

export async function shareParentReportCard(state, { nativeShareFn, showToast, openPrintFn } = {}) {
  const canvas = generateParentReportCanvas(state);
  const textSummary = buildParentReportTextSummary(state);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1));
  const fileName = `TercihAtlas-Veli-Karnesi-${new Date().toISOString().slice(0, 10)}.png`;

  // 1. Try native OS file share (iOS Safari / WKWebView Web Share Level 2 -> WhatsApp, AirDrop, Mail, Files!)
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

  // 2. Fallback: Download PNG on desktop or trigger native Capacitor text share + preview modal
  const dataUrl = canvas.toDataURL('image/png');
  if (typeof nativeShareFn === 'function') {
    try {
      const ok = await nativeShareFn({
        title: 'TercihAtlas — Veli & Rehberlik Karnesi',
        text: textSummary,
        dialogTitle: 'Veli & Rehberlik Karnesini Paylaş',
      });
      if (ok) {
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
