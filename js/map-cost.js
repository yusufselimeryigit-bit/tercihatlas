/**
 * TercihAtlas — Interactive Apple Maps-Style Turkey Campus Map,
 * 4-Year Cost Calculator (TR + DE/IT) & YKS 2027 Timeline (.ics Export)
 */

import { applyTuitionVerification, getVerifiedAnnualTry, getKnownAdditionalFee, isJointDegree, formatAuditTuition, tuitionStatus } from './tuition-2026.js?v=35';
import { escapeHtml, formatRank, formatCurrency } from './utils.js?v=198';

// Normalized coordinates on viewBox="0 0 1000 440" covering Turkey (lon 25.8..44.8, lat 35.8..42.2)
const CITY_COORDS = {
  EDİRNE: [54, 48],
  KIRKLARELİ: [86, 40],
  TEKİRDAĞ: [90, 74],
  İSTANBUL: [152, 74],
  ÇANAKKALE: [58, 128],
  KOCAELİ: [195, 92],
  YALOVA: [168, 108],
  SAKARYA: [224, 96],
  BURSA: [162, 134],
  BALIKESİR: [108, 152],
  BİLECİK: [206, 136],
  DÜZCE: [256, 90],
  BOLU: [282, 100],
  ZONGULDAK: [272, 62],
  BARTIN: [298, 52],
  KARABÜK: [314, 76],
  KASTAMONU: [364, 58],
  SİNOP: [428, 38],
  ÇANKIRI: [358, 114],
  ANKARA: [338, 154],
  ESKİŞEHİR: [238, 166],
  KÜTAHYA: [184, 184],
  MANİSA: [98, 214],
  İZMİR: [78, 234],
  UŞAK: [164, 224],
  AFYONKARAHİSAR: [226, 226],
  AYDIN: [110, 274],
  DENİZLİ: [162, 272],
  MUĞLA: [130, 314],
  BURDUR: [216, 286],
  ISPARTA: [240, 272],
  ANTALYA: [244, 332],
  KONYA: [322, 268],
  KARAMAN: [356, 318],
  AKSARAY: [388, 232],
  KIRIKKALE: [374, 154],
  KIRŞEHİR: [396, 188],
  NEVŞEHİR: [420, 214],
  NİĞDE: [426, 260],
  MERSİN: [406, 336],
  ADANA: [466, 312],
  OSMANİYE: [506, 308],
  HATAY: [502, 374],
  GAZİANTEP: [560, 326],
  KİLİS: [550, 356],
  KAHRAMANMARAŞ: [540, 274],
  KAYSERİ: [472, 218],
  YOZGAT: [436, 154],
  ÇORUM: [424, 108],
  AMASYA: [468, 96],
  SAMSUN: [496, 62],
  TOKAT: [506, 118],
  ORDU: [560, 74],
  GİRESUN: [596, 82],
  SİVAS: [544, 162],
  TRABZON: [648, 78],
  GÜMÜŞHANE: [634, 114],
  BAYBURT: [676, 118],
  RİZE: [692, 74],
  ARTVİN: [744, 66],
  ERZİNCAN: [634, 160],
  TUNCELİ: [636, 198],
  MALATYA: [586, 232],
  ELAZIĞ: [636, 224],
  ADIYAMAN: [596, 278],
  ŞANLIURFA: [626, 324],
  DİYARBAKIR: [686, 268],
  BİNGÖL: [694, 210],
  ERZURUM: [734, 146],
  ARDAHAN: [792, 72],
  KARS: [816, 108],
  IĞDIR: [866, 146],
  AĞRI: [818, 164],
  MUŞ: [744, 214],
  BİTLİS: [774, 236],
  BATMAN: [730, 268],
  MARDİN: [718, 314],
  SİİRT: [766, 268],
  ŞIRNAK: [786, 298],
  VAN: [834, 240],
  HAKKARİ: [868, 298],
  LEFKOŞA: [368, 412],
  GAZİMAĞUSA: [398, 410],
  GİRNE: [366, 396],
};

function normalizeCityKey(city) {
  return String(city || '')
    .trim()
    .toLocaleUpperCase('tr');
}

// Clean stylized Turkey landmass silhouette (Apple Maps minimal vector style)
const TURKEY_SILHOUETTE_PATH =
  'M 42 52 L 96 34 L 146 64 L 222 80 L 298 44 L 424 30 L 538 66 L 680 68 L 764 56 L 828 96 L 882 146 L 870 218 L 892 294 L 842 326 L 758 312 L 664 338 L 570 348 L 516 382 L 484 358 L 456 324 L 388 358 L 314 348 L 242 346 L 170 330 L 106 322 L 70 264 L 58 206 L 44 134 L 78 110 L 66 78 Z';

export function renderTurkeyCampusMap(programs, selectedCity = null) {
  const byCity = new Map();
  for (const p of programs) {
    const key = normalizeCityKey(p.city);
    if (!key) continue;
    if (!byCity.has(key)) byCity.set(key, []);
    byCity.get(key).push(p);
  }

  const pins = [];
  for (const [city, list] of byCity.entries()) {
    const coords = CITY_COORDS[city];
    if (!coords) continue;
    const [x, y] = coords;
    const active = selectedCity === city;
    const r = Math.min(20, 11 + list.length * 1.8);
    pins.push(`
      <g class="map-pin ${active ? 'active' : ''}" data-map-city="${escapeHtml(city)}" style="cursor:pointer;">
        <circle cx="${x}" cy="${y}" r="${r + 7}" fill="var(--accent)" fill-opacity="${active ? '0.26' : '0.12'}"/>
        <circle cx="${x}" cy="${y}" r="${r}" fill="${active ? 'var(--rose)' : 'var(--accent)'}" stroke="var(--surface)" stroke-width="2.5"/>
        <text x="${x}" y="${y + 4}" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="700" font-family="var(--font-sans)">${list.length}</text>
        <text x="${x}" y="${y - r - 6}" text-anchor="middle" class="map-city-label">${escapeHtml(city)}</text>
      </g>
    `);
  }

  const cityPrograms = selectedCity ? byCity.get(selectedCity) || [] : [];

  return `
    <div class="panel panel-full">
      <div class="panel-title">
        <span>Türkiye Kampüs Haritası</span>
        <span style="font-size:12.5px;font-weight:500;color:var(--text-tertiary)">${byCity.size} farklı şehir · Detay için bir şehre dokun</span>
      </div>
      <div class="map-stage">
        <svg viewBox="0 0 940 420" width="940" height="420" class="turkey-svg" role="img" aria-label="Türkiye kampüs haritası">
          <path d="${TURKEY_SILHOUETTE_PATH}" class="turkey-land"/>
          <!-- Cyprus outline -->
          <path d="M 332 406 L 392 396 L 418 408 L 366 420 Z" class="turkey-land"/>
          ${pins.join('')}
        </svg>
      </div>
      ${selectedCity
        ? `<div style="margin-top:16px;padding-top:16px;border-top:0.5px solid var(--separator-subtle);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <strong style="font-size:15px;">${escapeHtml(selectedCity)} (${cityPrograms.length} program)</strong>
              <button class="btn btn-sm btn-ghost" id="clearMapCityBtn">Seçimi Kaldır</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(260px, 1fr));gap:10px;">
              ${cityPrograms
                .map(
                  (p) => `<button class="sample-tile" data-open-code="${escapeHtml(p.code)}" style="background:var(--surface-secondary);">
                    <strong>${escapeHtml(p.department)}</strong>
                    <span>${escapeHtml(p.university)} · Sıra: ${formatRank(p.latestRank)}</span>
                  </button>`,
                )
                .join('')}
            </div>
          </div>`
        : ''}
    </div>
  `;
}

// ============================================================================
// 4-Year Education & Living Cost Calculator (TR Universities & Cities)
// ============================================================================
export function renderCostCalculator(programs, _abroadPrograms, costSettings, { budgetOpen = false } = {}) {
  const cfg = {
    monthlyIstanbul: 22000,
    monthlyMetro: 17000, // Ankara, İzmir
    monthlyOther: 13000,
    monthsPerYear: 9,
    ...(costSettings || {}),
  };
  const monthsPerYear = Math.max(6, Math.min(12, Math.round(Number(cfg.monthsPerYear) || 9)));

  const getMonthlyForCity = (city) => {
    const c = normalizeCityKey(city);
    if (c === 'İSTANBUL') return cfg.monthlyIstanbul;
    if (c === 'ANKARA' || c === 'İZMİR') return cfg.monthlyMetro;
    return cfg.monthlyOther;
  };

  const trRows = programs.map((p) => {
    p=applyTuitionVerification({...p});
    const years = p.durationYears || (p.scoreType==='TYT'?2:4);
    const joint=isJointDegree(p);
    const annualTuition = joint?null:getVerifiedAnnualTry(p,cfg.eurTry);
    const annualLiving = getMonthlyForCity(p.city) * monthsPerYear;
    const additionalFee=getKnownAdditionalFee(p);
    const totalAnnual = annualTuition===null?null:annualTuition+additionalFee+annualLiving;
    const totalDegree = totalAnnual===null?null:totalAnnual*years;
    return { p, years, joint, annualTuition, additionalFee, annualLiving, totalAnnual, totalDegree };
  });

  return `
    <div class="panel panel-full">
      <div class="panel-title">
        <span>Eğitim ve Yaşam Maliyeti</span>
        <span style="font-size:12.5px;font-weight:500;color:var(--text-tertiary)">Vakıf ücretleri + şehir bazlı yurt & yaşam bütçesi</span>
      </div>

      <details class="ta-polish-disclosure ta-analysis-disclosure" data-polish-section="cost-budget" ${budgetOpen ? 'open' : ''}>
        <summary><span class="ta-polish-disclosure-copy"><strong>Bütçe varsayımlarını düzenle</strong><small>Şehir bazlı aylık yaşam gideri · ${monthsPerYear} ay/yıl</small></span><span class="ta-polish-chevron" aria-hidden="true"></span></summary>
        <div class="cost-controls ta-density-inner">
        <div>
          <label class="field-label" for="costIst">İstanbul Aylık (₺)</label>
          <input id="costIst" class="input tabular" type="number" inputmode="numeric" min="0" step="1" value="${cfg.monthlyIstanbul}" />
        </div>
        <div>
          <label class="field-label" for="costMetro">Ankara / İzmir Aylık (₺)</label>
          <input id="costMetro" class="input tabular" type="number" inputmode="numeric" min="0" step="1" value="${cfg.monthlyMetro}" />
        </div>
        <div>
          <label class="field-label" for="costOther">Diğer Şehirler Aylık (₺)</label>
          <input id="costOther" class="input tabular" type="number" inputmode="numeric" min="0" step="1" value="${cfg.monthlyOther}" />
        </div>
        <div>
          <label class="field-label" for="costMonths">Yıllık Eğitim Ayı</label>
          <input id="costMonths" class="input tabular" type="number" min="6" max="12" step="1" value="${monthsPerYear}" />
        </div>
        </div>
      </details>

      ${trRows.length
        ? `<div class="table-wrap ta-cost-table" style="margin-top:16px;box-shadow:none;border:0.5px solid var(--separator-subtle);">
            <table class="prog-table" style="min-width:680px;">
              <thead>
                <tr>
                  <th>Üniversite & Bölüm</th>
                  <th>Şehir / Burs</th>
                  <th>Yıllık Okul Ücreti</th>
                  <th>Yıllık Yaşam (${monthsPerYear} ay)</th>
                  <th>Toplam Eğitim Maliyeti</th>
                </tr>
              </thead>
              <tbody class="tabular">
                ${trRows
                  .map(
                    (r) => `<tr data-open-code="${escapeHtml(r.p.code)}">
                      <td><strong>${escapeHtml(r.p.department)}</strong><div style="font-size:12px;color:var(--text-secondary);">${escapeHtml(r.p.university)}</div></td>
                      <td class="ta-cost-location">${escapeHtml(r.p.city)} · ${escapeHtml(r.p.scholarship)}</td>
                      <td data-cost-label="Yıllık okul ücreti">${r.joint?'Çift diploma · bölüm detayına bak':r.annualTuition===null?escapeHtml(formatAuditTuition(r.p)):r.annualTuition>0?formatCurrency(r.annualTuition):'<span style="color:var(--green);font-weight:600;">0 ₺</span>'}<small class="ta-cost-years">${r.joint?'':escapeHtml(tuitionStatus(r.p))}${r.additionalFee>0?' · Materyal '+formatCurrency(r.additionalFee)+'/yıl':''}</small></td>
                      <td data-cost-label="Yıllık yaşam (${monthsPerYear} ay)">${formatCurrency(r.annualLiving)}</td>
                      <td data-cost-label="Toplam (${r.years} yıl)" style="font-weight:700;">${r.totalDegree===null?'Hesaplanmadı':formatCurrency(r.totalDegree)} <small class="ta-cost-years">(${r.years} yıl)</small></td>
                    </tr>`,
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`
        : `<div class="chart-empty" style="margin-top:14px;">Tercih listene program eklediğinde yıllık ve 4 yıllık toplam maliyet tablosu burada otomatik hesaplanır.</div>`}
    </div>
  `;
}

// ============================================================================
// YKS 2027 Application & Registration Timeline + Apple Calendar (.ics) Export
// ============================================================================
export function buildTimelineEvents() {
  const baseEvents = [
    {
      id: 'yks-basvuru',
      date: '2027-02-12',
      title: 'YKS 2027 Başvuru Dönemi (Tahmini)',
      category: 'TR · ÖSYM',
      tone: 'accent',
      desc: 'ÖSYM AİS üzerinden TYT / AYT / YDT başvurularının yapılması.',
    },
    {
      id: 'yks-sinav',
      date: '2027-06-19',
      title: 'YKS 2027 Sınav Hafta Sonu (TYT & AYT)',
      category: 'TR · ÖSYM',
      tone: 'rose',
      desc: 'Cumartesi TYT, Pazar AYT & YDT oturumları (tahmini Haziran 3. hafta sonu).',
    },
    {
      id: 'yks-sonuc',
      date: '2027-07-20',
      title: 'YKS 2027 Sonuçlarının Açıklanması (Tahmini)',
      category: 'TR · ÖSYM',
      tone: 'amber',
      desc: 'Sıralamaların kesinleşmesi ve TercihAtlas senaryolarının final haline getirilmesi.',
    },
    {
      id: 'yks-tercih',
      date: '2027-07-29',
      title: 'ÖSYM Tercih Dönemi Başlangıcı (Tahmini)',
      category: 'TR · ÖSYM',
      tone: 'green',
      desc: 'TercihAtlas ÖSYM AİS Kopyalama Asistanı ile 24 tercihin girilmesi.',
    },
    {
      id: 'yks-kayit',
      date: '2027-08-23',
      title: 'Üniversite E-Devlet Kayıt Haftası (Tahmini)',
      category: 'E-Devlet · Kayıt',
      tone: 'accent',
      desc: 'Yerleştirme sonuçları sonrası e-Devlet elektronik kayıt ve hazırlık muafiyet başvuruları.',
    },
    {
      id: 'kyk-yurt',
      date: '2027-09-02',
      title: 'KYK Yurt & Burs Başvuruları (Tahmini)',
      category: 'GSB · KYK',
      tone: 'green',
      desc: 'Gençlik ve Spor Bakanlığı KYK yurt yerleştirme ve burs/kredi başvurularının açılması.',
    },
    {
      id: 'yks-ek-tercih',
      date: '2027-09-09',
      title: 'YKS 2027 Ek Yerleştirme Tercihleri (Tahmini)',
      category: 'TR · ÖSYM',
      tone: 'amber',
      desc: 'Boş kontenjanlar için ikinci şans olan ÖSYM ek yerleştirme kılavuzu ve tercih başvuruları.',
    },
  ];

  return baseEvents.sort((a, b) => a.date.localeCompare(b.date));
}

export function renderTimelineView(reminderMap = {}, { datesOpen = false } = {}) {
  const events = buildTimelineEvents();
  const nowMs = Date.now();

  const daysDiff = (iso) => Math.ceil((new Date(`${iso}T10:00:00+03:00`).getTime() - nowMs) / (1000 * 60 * 60 * 24));
  const daysUntil = (diff) => {
    if (diff < 0) return 'Tamamlandı';
    if (diff === 0) return 'Bugün';
    return `${diff} gün kaldı`;
  };

  const enriched = events.map((ev, idx) => ({
    ...ev,
    stepNum: idx + 1,
    diff: daysDiff(ev.date),
  }));
  const nextEvent = enriched.find((ev) => ev.diff >= 0) || enriched[enriched.length - 1];
  const nextDateLabel=nextEvent?new Date(`${nextEvent.date}T12:00:00`).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'}):'';
  const passedCount = enriched.filter((ev) => ev.diff < 0).length;
  const activeRemindersCount = enriched.filter((ev) => ev.diff >= 0 && reminderMap?.[ev.id]).length;
  const upcomingCount = enriched.filter((ev) => ev.diff >= 0).length;
  const progressPct = Math.max(8, Math.min(100, Math.round(((passedCount + 0.5) / enriched.length) * 100)));

  const bellSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`;
  const bellFilledSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" fill="none"/></svg>`;

  return `
    <div class="panel panel-full tl-panel-shell">
      <div class="tl-hero-card">
        <div class="tl-hero-top">
          <div>
            <span class="tl-hero-eyebrow">YKS 2027 Takvimi · ${enriched.length} Aşama</span>
            <h3 class="tl-hero-title">Sıradaki: ${escapeHtml(nextEvent?.title || 'YKS 2027')}</h3>
            <p class="tl-hero-date tabular">${escapeHtml(nextDateLabel)}</p>
            <p class="tl-hero-sub">Her aşamanın yanındaki zil ikonuna dokunarak 1 gün öncesi için anında iPhone bildirimi kurabilirsin.</p>
          </div>
          <div class="tl-hero-actions">
            <span class="tl-hero-days-pill tabular">${escapeHtml(daysUntil(nextEvent?.diff ?? 0))}</span>
            <button class="btn btn-soft btn-sm" type="button" id="timelineRemindAllBtn">
              ${bellFilledSvg} ${activeRemindersCount >= upcomingCount && upcomingCount > 0 ? 'Tümü Kuruldu ✓' : 'Tümünü Hatırlat'}
            </button>
            <button class="btn btn-primary btn-sm" type="button" id="exportIcsBtn">Apple Takvim (.ics)</button>
          </div>
        </div>
        <div class="tl-progress-bar" aria-label="YKS 2027 ilerleme çubuğu">
          <i style="width:${progressPct}%;"></i>
        </div>
      </div>

      <details class="ta-calendar-dates" data-calendar-group="dates"${datesOpen?' open':''}><summary class="ta-polish-disclosure"><span class="ta-polish-disclosure-copy"><strong>Tüm önemli tarihler</strong><small>${enriched.length} aşama · tarih ve hatırlatıcılar</small></span><span class="ta-polish-disclosure-chevron" aria-hidden="true"></span></summary>
      <div class="timeline-list tl-vertical-list">
        ${enriched
          .map((ev) => {
            const isPast = ev.diff < 0;
            const isNext = nextEvent && ev.id === nextEvent.id;
            const isOn = Boolean(reminderMap?.[ev.id]);
            const dStr = new Date(`${ev.date}T12:00:00`).toLocaleDateString('tr-TR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            });
            return `<div class="timeline-item ${isNext ? 'is-next' : ''} ${isPast ? 'is-past' : ''}">
              <div class="timeline-dot ${isNext ? 'tl-dot-next' : ''}" style="background:var(--${ev.tone})"></div>
              <div class="timeline-card tl-milestone-card">
                <div class="tl-card-head">
                  <div class="tl-card-title-row">
                    <span class="tl-step-badge tabular">${ev.stepNum}/${enriched.length}</span>
                    <span class="pill" style="background:var(--${ev.tone}-soft);color:var(--${ev.tone});">${escapeHtml(ev.category)}</span>
                    ${isNext ? `<span class="tl-next-chip">Sıradaki</span>` : ''}
                    <strong class="tl-card-title">${escapeHtml(ev.title)}</strong>
                  </div>
                  <div class="tl-card-right">
                    <span class="pill tabular tl-date-pill">${escapeHtml(dStr)} · <strong>${escapeHtml(daysUntil(ev.diff))}</strong></span>
                    ${!isPast
                      ? `<button type="button" class="tl-remind-btn ${isOn ? 'is-on' : ''}" data-tl-remind="${escapeHtml(ev.id)}" aria-pressed="${isOn ? 'true' : 'false'}" title="${isOn ? 'Hatırlatıcıyı kapat' : '1 gün önce bildirim gönder'}">
                          ${isOn ? bellFilledSvg : bellSvg}
                          <span>${isOn ? 'Hatırlatıcı Açık' : 'Hatırlat'}</span>
                        </button>`
                      : `<span class="tl-done-chip">Geçti</span>`}
                  </div>
                </div>
                ${ev.desc ? `<div class="tl-card-desc">${escapeHtml(ev.desc)}</div>` : ''}
              </div>
            </div>`;
          })
          .join('')}
      </div>
      </details>
    </div>
  `;
}

export function downloadTimelineIcs(abroadPrograms = []) {
  const events = buildTimelineEvents(abroadPrograms);
  const esc = (s) => String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TercihAtlas//YKS 2027 Takvim//TR',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:TercihAtlas YKS 2027',
  ];

  for (const ev of events) {
    const dt = ev.date.replace(/-/g, '');
    const nextDayDate = new Date(`${ev.date}T12:00:00Z`);
    nextDayDate.setUTCDate(nextDayDate.getUTCDate() + 1);
    const dtEnd = nextDayDate.toISOString().slice(0, 10).replace(/-/g, '');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@tercihatlas`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dt}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `SUMMARY:${esc(ev.title)}`,
      `DESCRIPTION:${esc(`${ev.category} — ${ev.desc}`)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(ev.title)} — 7 gün kaldı`,
      'TRIGGER:-P7D',
      'END:VALARM',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(ev.title)} — Yarın!`,
      'TRIGGER:-P1D',
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'TercihAtlas_YKS2027_Takvim.ics';
  a.click();
  URL.revokeObjectURL(url);
}
