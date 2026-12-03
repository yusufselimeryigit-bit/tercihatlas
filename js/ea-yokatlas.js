/**
 * TercihAtlas — Built-In EA YÖK Atlas Engine
 * Complete 9-department live YÖK Atlas dataset (./data/yokatlas-ea3.json):
 * 1,733 programs across İşletme, İktisat, SBUİ, YBS, Hukuk, Ekonomi, Uluslararası İlişkiler,
 * Uluslararası Ticaret ve Finansman, and Psikoloji — with 4-year histories, TYT/AYT nets,
 * academic staff, ÖSYM Bk. conditions, quick presets, trend/opportunity filters & instant compare.
 */

let atlasPromise = null;
let atlasCache = null;

export const EA_ATLAS_DEPTS = [
  { id: 'all', label: 'Tümü' },
  { id: 'İşletme', label: 'İşletme' },
  { id: 'İktisat', label: 'İktisat' },
  { id: 'Siyaset Bilimi ve Uluslararası İlişkiler', label: 'Siyaset Bil. & Uİ' },
  { id: 'Yönetim Bilişim Sistemleri', label: 'YBS' },
  { id: 'Hukuk', label: 'Hukuk' },
  { id: 'Ekonomi', label: 'Ekonomi' },
  { id: 'Uluslararası İlişkiler', label: 'Uluslararası İlişkiler' },
  { id: 'Uluslararası Ticaret ve Finansman', label: 'Ulus. Tic. & Fin.' },
  { id: 'Psikoloji', label: 'Psikoloji' },
];

export const EA_QUICK_PRESETS = [
  {
    id: 'ist-devlet',
    label: 'İstanbul Devlet',
    isActive: (f) => f.city === 'İSTANBUL' && f.uniType === 'DEVLET',
    apply: (f) => ({ ...f, city: 'İSTANBUL', uniType: 'DEVLET', university: '' }),
    clear: (f) => ({ ...f, city: '', uniType: '', university: '' }),
  },
  {
    id: 'ank-devlet',
    label: 'Ankara Devlet',
    isActive: (f) => f.city === 'ANKARA' && f.uniType === 'DEVLET',
    apply: (f) => ({ ...f, city: 'ANKARA', uniType: 'DEVLET', university: '' }),
    clear: (f) => ({ ...f, city: '', uniType: '', university: '' }),
  },
  {
    id: 'ing-100',
    label: '%100 İngilizce',
    isActive: (f) => f.language === 'İngilizce',
    apply: (f) => ({ ...f, language: 'İngilizce' }),
    clear: (f) => ({ ...f, language: '' }),
  },
  {
    id: 'burslu-vakif',
    label: 'Burslu Vakıf',
    isActive: (f) => f.uniType === 'VAKIF' && f.scholarship === 'Burslu',
    apply: (f) => ({ ...f, uniType: 'VAKIF', scholarship: 'Burslu', university: '' }),
    clear: (f) => ({ ...f, uniType: '', scholarship: '', university: '' }),
  },
  {
    id: 'ilk-25k',
    label: 'İlk 25.000',
    isActive: (f) => String(f.maxRank || '') === '25000',
    apply: (f) => ({ ...f, maxRank: '25000' }),
    clear: (f) => ({ ...f, maxRank: '' }),
  },
];

export const EA_OPPORTUNITY_FLAGS = [
  { key: 'onlyQuotaUp', label: 'Kontenjanı Artan' },
  { key: 'onlyRankDropped', label: 'Sırası Düşen (Fırsat)' },
  { key: 'onlyNew', label: 'Yeni Açılan' },
  { key: 'onlyAccredited', label: 'Akredite' },
];

const PRIORITY_CITIES = ['İSTANBUL', 'ANKARA', 'İZMİR', 'BURSA', 'ANTALYA', 'ESKİŞEHİR', 'KOCAELİ', 'ADANA', 'KONYA'];

const UNI_ALIASES = {
  itu: 'istanbul teknik',
  odtu: 'orta dogu teknik',
  metu: 'orta dogu teknik',
  boun: 'bogazici',
  ytu: 'yildiz teknik',
  iu: 'istanbul universitesi',
  gsu: 'galatasaray',
  koc: 'koc universitesi',
  sabanci: 'sabanci universitesi',
  bilkent: 'ihsan dogramaci bilkent',
  tobb: 'tobb ekonomi ve teknoloji',
  bau: 'bahcesehir',
  tau: 'turk alman',
  deu: 'dokuz eylul',
  ege: 'ege universitesi',
  marmara: 'marmara universitesi',
  hacettepe: 'hacettepe universitesi',
  ankara: 'ankara universitesi',
  gazi: 'gazi universitesi',
  asbu: 'ankara sosyal bilimler',
  aybu: 'ankara yildirim beyazit',
  ozu: 'ozyegin',
  yeditepe: 'yeditepe',
  bilgi: 'istanbul bilgi',
  khas: 'kadir has',
  medipol: 'medipol',
  sbui: 'siyaset bilimi ve uluslararasi iliskiler',
  ybs: 'yonetim bilisim sistemleri',
  mis: 'yonetim bilisim sistemleri',
  utf: 'uluslararasi ticaret ve finansman',
  ui: 'uluslararasi iliskiler',
  psk: 'psikoloji',
};

export function foldTrText(str) {
  return String(str || '')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .toLowerCase()
    .replace(/[-/(),.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function createDefaultEaAtlasFilters() {
  return {
    dept: 'all',
    university: '',
    q: '',
    city: '',
    uniType: '',
    scholarship: '',
    language: '',
    educationType: '',
    minRank: '',
    maxRank: '',
    onlyQuotaUp: false,
    onlyRankDropped: false,
    onlyNew: false,
    onlyAccredited: false,
    sort: 'rank-asc',
    viewMode: 'auto', // 'auto' | 'table' | 'cards'
    visibleLimit: 30,
    searched: false,
  };
}

export function getCachedEaAtlas() {
  return atlasCache;
}

export async function loadEaAtlas() {
  if (atlasCache) return atlasCache;
  if (!atlasPromise) {
    atlasPromise = fetch('./data/yokatlas-ea3.json?v=89')
      .then((res) => {
        if (!res.ok) throw new Error(`YÖK Atlas veri seti yüklenemedi (${res.status})`);
        return res.json();
      })
      .then((raw) => {
        const conditionsMap = raw.conditions || {};
        const byCode = new Map();
        const deptCounts = { all: 0 };
        const citySet = new Set();
        const uniSet = new Set();

        const programs = (raw.programs || []).map((rawP) => {
          const p = {
            ...rawP,
            district: rawP.district || '',
            scoreType: rawP.scoreType || 'EA',
            language: rawP.language || 'Türkçe',
            educationType: rawP.educationType || 'Örgün Öğretim',
            scholarship: rawP.scholarship || '',
            tuition: rawP.tuition ?? null,
            latestYear: rawP.latestYear || 2026,
            latestRank: rawP.latestRank ?? null,
            latestScore: rawP.latestScore ?? null,
            quota: rawP.quota ?? null,
            quotaSchoolFirst: rawP.quotaSchoolFirst ?? null,
            placed: rawP.placed ?? null,
            placedSchoolFirst: rawP.placedSchoolFirst ?? null,
            rankTrendDelta: rawP.rankTrendDelta ?? null,
            accreditation: rawP.accreditation || null,
            minRankRequirement: rawP.minRankRequirement || null,
            conditionCodes: Array.isArray(rawP.conditionCodes) ? rawP.conditionCodes : [],
            history: Array.isArray(rawP.history)
              ? rawP.history.map((h) => ({
                  year: h.year,
                  quota: h.quota ?? null,
                  quotaSchoolFirst: h.quotaSchoolFirst ?? null,
                  placed: h.placed ?? null,
                  placedSchoolFirst: h.placedSchoolFirst ?? null,
                  minScore: h.minScore ?? null,
                  rank: h.rank ?? null,
                }))
              : [],
            nets: Array.isArray(rawP.nets)
              ? rawP.nets.map((n) => ({
                  year: n.year,
                  puanTuru: n.puanTuru || 'EA',
                  tabanPuan: n.tabanPuan ?? null,
                  obp: n.obp ?? null,
                  katsayi: n.katsayi ?? 0.12,
                  tyt: {
                    turkce: n.tyt?.turkce ?? null,
                    sosyal: n.tyt?.sosyal ?? null,
                    matematik: n.tyt?.matematik ?? null,
                    fen: n.tyt?.fen ?? null,
                  },
                  tytTotal: n.tytTotal ?? null,
                  ayt: {
                    matematik: n.ayt?.matematik ?? null,
                    edebiyat: n.ayt?.edebiyat ?? null,
                    tarih1: n.ayt?.tarih1 ?? null,
                    cografya1: n.ayt?.cografya1 ?? null,
                  },
                  aytTotal: n.aytTotal ?? null,
                }))
              : [],
            yokAtlasUrl: rawP.yokAtlasUrl || `https://yokatlas.yok.gov.tr/detay/${rawP.code}`,
          };

          const latestNet = p.nets.length ? p.nets[0] : null;
          const tytTotal = latestNet?.tytTotal ?? null;
          const aytTotal = latestNet?.aytTotal ?? null;
          const totalNet =
            tytTotal !== null && aytTotal !== null
              ? Number((tytTotal + aytTotal).toFixed(2))
              : tytTotal ?? aytTotal ?? null;

          const hist = p.history;
          const h26 = hist.find((h) => h.year === 2026) || null;
          const h25 = hist.find((h) => h.year === 2025) || null;
          const h24 = hist.find((h) => h.year === 2024) || null;
          const quotaDelta =
            h26?.quota !== null && h26?.quota !== undefined && h25?.quota !== null && h25?.quota !== undefined
              ? h26.quota - h25.quota
              : 0;
          const isNew = Boolean(h26 && !h25?.rank && !h24?.rank);
          const isRankDropped = p.rankTrendDelta !== null && p.rankTrendDelta !== undefined && p.rankTrendDelta < 0;
          const hasAccreditation = Boolean(p.accreditation);

          const enriched = {
            ...p,
            _latestNet: latestNet,
            _tytTotal: tytTotal,
            _aytTotal: aytTotal,
            _totalNet: totalNet,
            _quotaDelta: quotaDelta,
            _isNew: isNew,
            _isRankDropped: isRankDropped,
            _hasAccreditation: hasAccreditation,
            _search: foldTrText(
              `${p.code} ${p.university} ${p.department} ${p.deptGroup} ${p.faculty} ${p.city} ${p.district} ${p.universityType} ${p.language} ${p.scholarship} ${p.educationType}`,
            ),
          };
          byCode.set(enriched.code, enriched);
          deptCounts.all++;
          deptCounts[enriched.deptGroup] = (deptCounts[enriched.deptGroup] || 0) + 1;
          if (enriched.city) citySet.add(enriched.city);
          if (enriched.university) uniSet.add(enriched.university);
          return enriched;
        });

        const sortedCities = [...citySet].sort((a, b) => {
          const ia = PRIORITY_CITIES.indexOf(a);
          const ib = PRIORITY_CITIES.indexOf(b);
          if (ia !== -1 && ib !== -1) return ia - ib;
          if (ia !== -1) return -1;
          if (ib !== -1) return 1;
          return a.localeCompare(b, 'tr');
        });

        const sortedUnis = [...uniSet].sort((a, b) => a.localeCompare(b, 'tr'));

        atlasCache = {
          generatedAt: raw.generatedAt,
          totalPrograms: programs.length,
          withNetsCount: raw.withNetsCount || 0,
          conditions: conditionsMap,
          programs,
          byCode,
          deptCounts,
          cities: sortedCities,
          universities: sortedUnis,
        };
        return atlasCache;
      })
      .catch((err) => {
        atlasPromise = null;
        throw err;
      });
  }
  return atlasPromise;
}

export function eaAtlasProgramToFullProgram(item, conditionsDict = {}) {
  if (!item) return null;
  const conditions = (item.conditionCodes || [])
    .map((code) => ({ code: String(code), text: conditionsDict[code] || '' }))
    .filter((c) => c.text);

  return {
    country: 'TR',
    code: item.code,
    isLisans: true,
    degreeType: 'LISANS',
    universityId: item.universityId || null,
    university: item.university,
    universityType: item.universityType,
    faculty: item.faculty || '',
    department: item.department,
    departmentGroup: item.deptGroup,
    city: item.city || '',
    district: item.district || '',
    scoreType: item.scoreType || 'EA',
    language: item.language || 'Türkçe',
    educationType: item.educationType || 'Örgün Öğretim',
    durationYears: 4,
    scholarship: item.scholarship || '',
    tuition: item.tuition ?? null,
    latestYear: item.latestYear || 2026,
    latestRank: item.latestRank ?? null,
    latestScore: item.latestScore ?? null,
    quota: item.quota ?? null,
    quotaSchoolFirst: item.quotaSchoolFirst ?? null,
    placed: item.placed ?? null,
    placedSchoolFirst: item.placedSchoolFirst ?? null,
    rankTrendDelta: item.rankTrendDelta ?? null,
    history: Array.isArray(item.history) ? item.history.map((h) => ({ ...h })) : [],
    nets: Array.isArray(item.nets)
      ? item.nets.map((n) => ({
          ...n,
          tyt: { ...(n.tyt || {}) },
          ayt: { ...(n.ayt || {}) },
        }))
      : [],
    academicStaff: {
      prof: item.academicStaff?.prof || 0,
      doc: item.academicStaff?.doc || 0,
      drOgr: item.academicStaff?.drOgr || 0,
      arGor: item.academicStaff?.arGor || 0,
    },
    accreditation: item.accreditation || null,
    accreditationDesc: '',
    minRankRequirement: item.minRankRequirement || null,
    conditions,
    yokAtlasUrl: item.yokAtlasUrl || `https://yokatlas.yok.gov.tr/detay/${item.code}`,
    fetchedAt: new Date().toISOString(),
  };
}

export function getEaAtlasUniversities(atlas, { dept = 'all', city = '', uniType = '' } = {}) {
  if (!atlas?.programs) return atlas?.universities || [];
  const set = new Set();
  for (const p of atlas.programs) {
    if (dept && dept !== 'all' && p.deptGroup !== dept) continue;
    if (city && p.city !== city) continue;
    if (uniType && p.universityType !== uniType) continue;
    if (p.university) set.add(p.university);
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'tr'));
}

export function filterEaAtlasPrograms(atlas, filters = {}) {
  if (!atlas?.programs) return [];
  const dept = filters.dept || 'all';
  const university = filters.university || '';
  const city = filters.city || '';
  const uniType = filters.uniType || '';
  const scholarship = filters.scholarship || '';
  const language = filters.language || '';
  const educationType = filters.educationType || '';
  const minR = Number(filters.minRank) > 0 ? Number(filters.minRank) : null;
  const maxR = Number(filters.maxRank) > 0 ? Number(filters.maxRank) : null;

  const rawTokens = foldTrText(filters.q || '').split(' ').filter(Boolean);
  const terms = [];
  for (const tok of rawTokens) {
    const aliased = UNI_ALIASES[tok];
    if (aliased) terms.push(...aliased.split(' '));
    else terms.push(tok);
  }

  const out = [];
  for (const p of atlas.programs) {
    if (dept !== 'all' && p.deptGroup !== dept) continue;
    if (university && p.university !== university) continue;
    if (city && p.city !== city) continue;
    if (uniType && p.universityType !== uniType) continue;
    if (scholarship) {
      if (scholarship === 'Ücretsiz (Devlet)') {
        if (p.scholarship !== 'Ücretsiz (Devlet)' && p.scholarship !== 'Ücretsiz') continue;
      } else if (p.scholarship !== scholarship) {
        continue;
      }
    }
    if (language && p.language !== language) continue;
    if (educationType && p.educationType !== educationType) continue;
    if (minR !== null && (p.latestRank === null || p.latestRank < minR)) continue;
    if (maxR !== null && (p.latestRank === null || p.latestRank > maxR)) continue;
    if (filters.onlyQuotaUp && !(p._quotaDelta > 0)) continue;
    if (filters.onlyRankDropped && !p._isRankDropped) continue;
    if (filters.onlyNew && !p._isNew) continue;
    if (filters.onlyAccredited && !p._hasAccreditation) continue;
    if (terms.length && !terms.every((t) => p._search.includes(t))) continue;
    out.push(p);
  }

  const sort = filters.sort || 'rank-asc';
  out.sort((a, b) => {
    if (sort === 'rank-desc') {
      return (b.latestRank ?? -1) - (a.latestRank ?? -1);
    }
    if (sort === 'score-desc') {
      return (b.latestScore ?? -1) - (a.latestScore ?? -1);
    }
    if (sort === 'quota-desc') {
      return (b.quota ?? -1) - (a.quota ?? -1);
    }
    if (sort === 'quota-delta-desc') {
      return (b._quotaDelta ?? -999) - (a._quotaDelta ?? -999) || (a.latestRank ?? 9e9) - (b.latestRank ?? 9e9);
    }
    if (sort === 'net-desc') {
      return (b._totalNet ?? -1) - (a._totalNet ?? -1);
    }
    if (sort === 'uni-asc') {
      return a.university.localeCompare(b.university, 'tr') || (a.latestRank ?? 9e9) - (b.latestRank ?? 9e9);
    }
    return (a.latestRank ?? 9e9) - (b.latestRank ?? 9e9);
  });

  return out;
}

export function countActiveEaFilters(filters = {}) {
  let n = 0;
  if (filters.dept && filters.dept !== 'all') n++;
  if (filters.university) n++;
  if (String(filters.q || '').trim()) n++;
  if (filters.city) n++;
  if (filters.uniType) n++;
  if (filters.scholarship) n++;
  if (filters.language) n++;
  if (filters.educationType) n++;
  if (Number(filters.minRank) > 0) n++;
  if (Number(filters.maxRank) > 0) n++;
  if (filters.onlyQuotaUp) n++;
  if (filters.onlyRankDropped) n++;
  if (filters.onlyNew) n++;
  if (filters.onlyAccredited) n++;
  return n;
}

function fmtRank(val) {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return 'Dolmadı';
  return Number(val).toLocaleString('tr-TR');
}

function fmtScore(val) {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return '—';
  return Number(val).toFixed(2).replace('.', ',');
}

function fmtNet(val) {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return '—';
  return Number(val).toFixed(1).replace('.', ',');
}

function fmtMoney(val) {
  if (!val || !Number.isFinite(Number(val))) return '';
  return `${Number(val).toLocaleString('tr-TR')} ₺`;
}

function getHistByYear(p, year) {
  return (p.history || []).find((h) => h.year === year) || null;
}

function getUniTypeMeta(uniType) {
  if (uniType === 'DEVLET') return { label: 'Devlet', cls: 'ea-badge-state' };
  if (uniType === 'VAKIF') return { label: 'Vakıf', cls: 'ea-badge-private' };
  if (uniType === 'KKTC') return { label: 'KKTC', cls: 'ea-badge-other' };
  return { label: 'Yurt Dışı', cls: 'ea-badge-other' };
}

export function renderEaAtlasWidgetHtml({
  atlas,
  filters,
  matchCount,
  targetRank,
  actionsMenuHtml = '',
  heroLogoBtnHtml = '',
  escapeHtml,
}) {
  const ready = Boolean(atlas);
  const deptCounts = atlas?.deptCounts || {
    all: 1733,
    'İşletme': 382,
    'İktisat': 193,
    'Siyaset Bilimi ve Uluslararası İlişkiler': 140,
    'Yönetim Bilişim Sistemleri': 219,
    'Hukuk': 172,
    'Ekonomi': 66,
    'Uluslararası İlişkiler': 127,
    'Uluslararası Ticaret ve Finansman': 82,
    'Psikoloji': 352,
  };
  const cities = atlas?.cities || PRIORITY_CITIES;
  const universities = getEaAtlasUniversities(atlas, {
    dept: filters.dept || 'all',
    city: filters.city || '',
    uniType: filters.uniType || '',
  });
  const activeFilterCount = countActiveEaFilters(filters);
  const totalCount = ready ? matchCount : deptCounts.all;
  let activeQuickVal = '';
  if (filters.onlyQuotaUp) activeQuickVal = 'flag:onlyQuotaUp';
  else if (filters.onlyRankDropped) activeQuickVal = 'flag:onlyRankDropped';
  else if (filters.onlyNew) activeQuickVal = 'flag:onlyNew';
  else if (filters.onlyAccredited) activeQuickVal = 'flag:onlyAccredited';
  else {
    const matchedPreset = EA_QUICK_PRESETS.find((pr) => pr.isActive(filters));
    if (matchedPreset) activeQuickVal = `preset:${matchedPreset.id}`;
  }

  return `<section class="apple-hero apple-hero-home ea-atlas-hero" aria-label="TercihAtlas EA Program Arama">
    <div class="ea-atlas-head">
      <div class="ea-atlas-head-left">
        ${heroLogoBtnHtml}
        <div class="ea-atlas-title-wrap">
          <div class="ea-atlas-title-row">
            <h2 class="ea-atlas-title">TercihAtlas</h2>
            <span class="ea-atlas-scope-pill tabular">9 EA Bölümü · ${deptCounts.all.toLocaleString('tr-TR')} Program · 2026</span>
          </div>
          <p class="ea-atlas-sub">İşletme, İktisat, SBUİ, YBS, Hukuk, Ekonomi, Uluslararası İlişkiler, Ulus. Tic. &amp; Finansman ve Psikoloji</p>
        </div>
      </div>
      <div class="ea-atlas-head-right">
        ${actionsMenuHtml}
      </div>
    </div>

    <form class="ea-atlas-form" id="eaAtlasSearchForm" autocomplete="off">
      <div class="ea-atlas-filters-grid">
        <label class="ea-field ea-field-dept">
          <span class="ea-field-label">Bölüm</span>
          <select id="eaAtlasDept" class="ea-select">
            <option value="all" ${(filters.dept || 'all') === 'all' ? 'selected' : ''}>Tüm Bölümler (${deptCounts.all.toLocaleString('tr-TR')})</option>
            ${EA_ATLAS_DEPTS.filter((d) => d.id !== 'all')
              .map((d) => {
                const cnt = deptCounts[d.id] ?? 0;
                return `<option value="${escapeHtml(d.id)}" ${filters.dept === d.id ? 'selected' : ''}>${escapeHtml(d.id)} (${cnt})</option>`;
              })
              .join('')}
          </select>
        </label>

        <label class="ea-field ea-field-uni">
          <span class="ea-field-label">Üniversite</span>
          <select id="eaAtlasUniversity" class="ea-select">
            <option value="">Tüm Üniversiteler (${universities.length})</option>
            ${universities
              .map((u) => `<option value="${escapeHtml(u)}" ${filters.university === u ? 'selected' : ''}>${escapeHtml(u)}</option>`)
              .join('')}
          </select>
        </label>

        <label class="ea-field ea-field-city">
          <span class="ea-field-label">Şehir</span>
          <select id="eaAtlasCity" class="ea-select">
            <option value="">Tüm Şehirler (${cities.length})</option>
            ${cities
              .map((c) => `<option value="${escapeHtml(c)}" ${filters.city === c ? 'selected' : ''}>${escapeHtml(c)}</option>`)
              .join('')}
          </select>
        </label>

        <label class="ea-field ea-field-unitype">
          <span class="ea-field-label">Üniversite Türü</span>
          <select id="eaAtlasUniType" class="ea-select">
            <option value="">Tümü</option>
            <option value="DEVLET" ${filters.uniType === 'DEVLET' ? 'selected' : ''}>Devlet</option>
            <option value="VAKIF" ${filters.uniType === 'VAKIF' ? 'selected' : ''}>Vakıf</option>
            <option value="KKTC" ${filters.uniType === 'KKTC' ? 'selected' : ''}>KKTC</option>
            <option value="YURTDIŞI" ${filters.uniType === 'YURTDIŞI' ? 'selected' : ''}>Yurt Dışı</option>
          </select>
        </label>

        <label class="ea-field ea-field-schol">
          <span class="ea-field-label">Ücret / Burs</span>
          <select id="eaAtlasScholarship" class="ea-select">
            <option value="">Tümü</option>
            <option value="Ücretsiz (Devlet)" ${filters.scholarship === 'Ücretsiz (Devlet)' ? 'selected' : ''}>Ücretsiz (Devlet)</option>
            <option value="Burslu" ${filters.scholarship === 'Burslu' ? 'selected' : ''}>Burslu (%100)</option>
            <option value="%50 İndirimli" ${filters.scholarship === '%50 İndirimli' ? 'selected' : ''}>%50 İndirimli</option>
            <option value="%25 İndirimli" ${filters.scholarship === '%25 İndirimli' ? 'selected' : ''}>%25 İndirimli</option>
            <option value="Ücretli" ${filters.scholarship === 'Ücretli' ? 'selected' : ''}>Ücretli</option>
          </select>
        </label>

        <label class="ea-field ea-field-lang">
          <span class="ea-field-label">Öğrenim Dili</span>
          <select id="eaAtlasLanguage" class="ea-select">
            <option value="">Tümü</option>
            <option value="Türkçe" ${filters.language === 'Türkçe' ? 'selected' : ''}>Türkçe</option>
            <option value="İngilizce" ${filters.language === 'İngilizce' ? 'selected' : ''}>İngilizce (%100)</option>
            <option value="İngilizce (%30)" ${filters.language === 'İngilizce (%30)' ? 'selected' : ''}>İngilizce (%30)</option>
            <option value="Almanca" ${filters.language === 'Almanca' ? 'selected' : ''}>Almanca</option>
            <option value="Almanca (%30)" ${filters.language === 'Almanca (%30)' ? 'selected' : ''}>Almanca (%30)</option>
            <option value="Fransızca" ${filters.language === 'Fransızca' ? 'selected' : ''}>Fransızca</option>
          </select>
        </label>

        <label class="ea-field ea-field-edu">
          <span class="ea-field-label">Öğrenim Türü</span>
          <select id="eaAtlasEduType" class="ea-select">
            <option value="">Tümü</option>
            <option value="Örgün Öğretim" ${filters.educationType === 'Örgün Öğretim' ? 'selected' : ''}>Örgün Öğretim</option>
            <option value="Açık Öğretim" ${filters.educationType === 'Açık Öğretim' ? 'selected' : ''}>Açık Öğretim</option>
            <option value="Uzaktan Öğretim" ${filters.educationType === 'Uzaktan Öğretim' ? 'selected' : ''}>Uzaktan Öğretim</option>
          </select>
        </label>

        <label class="ea-field ea-field-query">
          <span class="ea-field-label">Hızlı Arama / Kod</span>
          <div class="ea-input-wrap">
            <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.8-3.8"/></svg>
            <input
              id="eaAtlasQuery"
              type="search"
              class="ea-input"
              value="${escapeHtml(filters.q || '')}"
              placeholder="Örn: Boğaziçi, Koç, ODTÜ, İTÜ veya 9 haneli kod..."
              autocomplete="off"
              autocorrect="off"
              autocapitalize="off"
              spellcheck="false"
              enterkeyhint="search"
            />
          </div>
        </label>

        <label class="ea-field ea-field-quick">
          <span class="ea-field-label">Hızlı Filtre &amp; Fırsat</span>
          <select id="eaAtlasQuickSelect" class="ea-select">
            <option value="" ${!activeQuickVal ? 'selected' : ''}>Tümü (Özel Filtre Yok)</option>
            <optgroup label="Fırsat &amp; Trend">
              ${EA_OPPORTUNITY_FLAGS.map(
                (fl) =>
                  `<option value="flag:${escapeHtml(fl.key)}" ${activeQuickVal === `flag:${fl.key}` ? 'selected' : ''}>${escapeHtml(fl.label)}</option>`,
              ).join('')}
            </optgroup>
            <optgroup label="Hazır Kısayollar">
              ${EA_QUICK_PRESETS.map(
                (pr) =>
                  `<option value="preset:${escapeHtml(pr.id)}" ${activeQuickVal === `preset:${pr.id}` ? 'selected' : ''}>${escapeHtml(pr.label)}</option>`,
              ).join('')}
            </optgroup>
          </select>
        </label>
      </div>

      <div class="ea-atlas-actions-bar">
        <div class="ea-atlas-actions-left">
          <span class="ea-live-count-pill">
            <span class="ea-live-dot" aria-hidden="true"></span>
            <strong id="eaAtlasLiveCount" class="tabular">${totalCount.toLocaleString('tr-TR')}</strong> program
          </span>
          ${activeFilterCount
            ? `<button type="button" class="btn btn-ghost btn-sm" id="eaAtlasResetBtn">Sıfırla</button>`
            : ''}
          <button type="button" class="btn btn-ghost btn-sm ea-other-depts-btn" id="eaAtlasOpenGlobalSpotlightBtn" title="Tüm 12.239 YÖK Atlas bölümünde ara (⌘K)">Diğer Bölümler (⌘K)</button>
        </div>

        <button type="submit" class="btn btn-primary ea-search-submit-btn" id="eaAtlasSubmitBtn">
          <svg class="sf-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.8-3.8"/></svg>
          <span>YÖK Atlas'ta Ara</span>
        </button>
      </div>
    </form>
  </section>`;
}

function renderActiveChipsHtml(filters, escapeHtml) {
  const chips = [];
  if (filters.dept && filters.dept !== 'all') chips.push({ key: 'dept', label: filters.dept });
  if (filters.university) chips.push({ key: 'university', label: filters.university });
  if (String(filters.q || '').trim()) chips.push({ key: 'q', label: `"${filters.q.trim()}"` });
  if (filters.city) chips.push({ key: 'city', label: filters.city });
  if (filters.uniType) chips.push({ key: 'uniType', label: getUniTypeMeta(filters.uniType).label });
  if (filters.scholarship) chips.push({ key: 'scholarship', label: filters.scholarship });
  if (filters.language) chips.push({ key: 'language', label: filters.language });
  if (filters.educationType) chips.push({ key: 'educationType', label: filters.educationType });
  if (Number(filters.minRank) > 0 || Number(filters.maxRank) > 0) {
    const a = Number(filters.minRank) > 0 ? `#${fmtRank(filters.minRank)}` : '#1';
    const b = Number(filters.maxRank) > 0 ? `#${fmtRank(filters.maxRank)}` : '∞';
    chips.push({ key: 'rank', label: `Sıra: ${a} – ${b}` });
  }
  if (filters.onlyQuotaUp) chips.push({ key: 'onlyQuotaUp', label: 'Kontenjanı Artan' });
  if (filters.onlyRankDropped) chips.push({ key: 'onlyRankDropped', label: 'Sırası Düşen' });
  if (filters.onlyNew) chips.push({ key: 'onlyNew', label: 'Yeni Açılan' });
  if (filters.onlyAccredited) chips.push({ key: 'onlyAccredited', label: 'Akredite' });
  if (!chips.length) return '';
  return `<div class="ea-active-chips">
    ${chips
      .map(
        (c) => `<button type="button" class="ea-filter-chip" data-ea-clear-filter="${escapeHtml(c.key)}">
          <span>${escapeHtml(c.label)}</span>
          <span class="ea-chip-x" aria-hidden="true">×</span>
        </button>`,
      )
      .join('')}
  </div>`;
}

export function renderEaAtlasResultsHtml({
  results,
  filters,
  savedCodes,
  compareCodes = [],
  readOnlyShare = false,
  getLogoUrl,
  escapeHtml,
}) {
  if (!filters.searched) return '';

  const compareSet = new Set(compareCodes);
  const total = results.length;
  const limit = Math.max(30, Number(filters.visibleLimit) || 30);
  const shown = results.slice(0, limit);
  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 760;
  const effectiveView =
    filters.viewMode === 'table'
      ? 'table'
      : filters.viewMode === 'cards'
        ? 'cards'
        : isMobile
          ? 'cards'
          : 'table';

  const years = [2026, 2025, 2024, 2023];

  const renderLogoImg = (p) => {
    const src = getLogoUrl ? getLogoUrl(p.universityId) : '';
    const initials = (p.university || 'Ü')
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] || '')
      .join('')
      .toUpperCase();
    if (!src) return `<div class="ea-uni-logo-fallback">${escapeHtml(initials)}</div>`;
    return `<img class="ea-uni-logo" src="${escapeHtml(src)}" alt="" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" /><div class="ea-uni-logo-fallback" style="display:none;">${escapeHtml(initials)}</div>`;
  };

  const renderTrendBadge = (delta) => {
    if (delta === null || delta === undefined || delta === 0) return '';
    if (delta > 0) {
      return `<span class="ea-trend-up tabular" title="2025'e göre ${fmtRank(delta)} sıra yükseldi (daha rekabetçi)">▲ ${fmtRank(delta)}</span>`;
    }
    return `<span class="ea-trend-down tabular" title="2025'e göre ${fmtRank(Math.abs(delta))} sıra geriledi">▼ ${fmtRank(Math.abs(delta))}</span>`;
  };

  const renderOppMicroBadges = (p) => {
    const out = [];
    if (p._isNew) out.push(`<span class="ea-badge ea-badge-new">Yeni</span>`);
    if (p._quotaDelta > 0) out.push(`<span class="ea-badge ea-badge-qdelta tabular">+${p._quotaDelta} kont.</span>`);
    return out.join('');
  };

  let bodyHtml = '';
  if (!total) {
    bodyHtml = `<div class="ea-empty-results">
      <div class="ea-empty-title">Seçtiğin filtrelere uyan program bulunamadı.</div>
      <p class="ea-empty-sub">Şehir, dil, burs veya sıralama aralığını biraz genişleterek tekrar deneyebilirsin.</p>
      <button type="button" class="btn btn-soft btn-sm" id="eaAtlasResetFromEmptyBtn">Filtreleri Temizle</button>
    </div>`;
  } else if (effectiveView === 'table') {
    bodyHtml = `<div class="ea-table-wrap">
      <table class="ea-yok-table">
        <thead>
          <tr>
            <th class="ea-col-idx">#</th>
            <th class="ea-col-uni">Üniversite / Program</th>
            <th class="ea-col-quota">Kont. / Yerl.</th>
            <th class="ea-col-rank">Başarı Sırası</th>
            <th class="ea-col-score">Taban Puan</th>
            <th class="ea-col-nets">Son Yıl Net</th>
            <th class="ea-col-act">İşlem</th>
          </tr>
        </thead>
        <tbody>
          ${shown
            .map((p, idx) => {
              const isSaved = savedCodes.has(p.code);
              const isCmp = compareSet.has(p.code);
              const uMeta = getUniTypeMeta(p.universityType);
              const condCount = p.conditionCodes?.length || 0;
              const h26 = getHistByYear(p, 2026);
              const h25 = getHistByYear(p, 2025);
              const h24 = getHistByYear(p, 2024);
              const h23 = getHistByYear(p, 2023);

              const quotaStack = years
                .map((y) => {
                  const h = getHistByYear(p, y);
                  if (!h || (h.quota === null && h.placed === null)) return '';
                  const val = y === 2026 && h.placed !== null ? `${h.quota ?? '—'} / ${h.placed}` : `${h.quota ?? '—'}`;
                  return `<div class="ea-yr-line ${y === 2026 ? 'is-latest' : ''}"><span>${y}</span><strong class="tabular">${val}</strong></div>`;
                })
                .filter(Boolean)
                .join('');

              const rankStack = [h26, h25, h24, h23]
                .filter((h) => h && h.rank !== null)
                .map(
                  (h) =>
                    `<div class="ea-yr-line ${h.year === 2026 ? 'is-latest' : ''}"><span>${h.year}</span><strong class="tabular">${fmtRank(h.rank)}</strong></div>`,
                )
                .join('') || `<div class="ea-yr-line is-latest"><span>2026</span><strong>Dolmadı</strong></div>`;

              const scoreStack = [h26, h25, h24, h23]
                .filter((h) => h && h.minScore !== null)
                .map(
                  (h) =>
                    `<div class="ea-yr-line ${h.year === 2026 ? 'is-latest' : ''}"><span>${h.year}</span><strong class="tabular">${fmtScore(h.minScore)}</strong></div>`,
                )
                .join('') || `<div class="ea-yr-line"><span>2026</span><strong>—</strong></div>`;

              const netHtml = p._latestNet
                ? `<div class="ea-net-pill-stack">
                    <div class="ea-net-pill"><span>TYT</span><strong class="tabular">${fmtNet(p._tytTotal)}</strong></div>
                    <div class="ea-net-pill is-ayt"><span>AYT</span><strong class="tabular">${fmtNet(p._aytTotal)}</strong></div>
                    <div class="ea-net-yr">${p._latestNet.year} Ort.</div>
                  </div>`
                : `<span class="ea-net-empty">Veri yok</span>`;

              return `<tr class="ea-yok-row ${isSaved ? 'is-saved' : ''} ${isCmp ? 'is-comparing' : ''}" data-ea-open-detail="${escapeHtml(p.code)}">
                <td class="ea-col-idx tabular">${idx + 1}</td>
                <td class="ea-col-uni">
                  <div class="ea-uni-cell">
                    <div class="ea-uni-logo-box">${renderLogoImg(p)}</div>
                    <div class="ea-uni-info">
                      <div class="ea-uni-name-line">
                        <strong class="ea-uni-name">${escapeHtml(p.university)}</strong>
                        <span class="ea-badge ${uMeta.cls}">${uMeta.label}</span>
                        ${p.accreditation ? `<span class="ea-badge ea-badge-acc">${escapeHtml(p.accreditation)}</span>` : ''}
                        ${renderOppMicroBadges(p)}
                      </div>
                      <div class="ea-dept-name">${escapeHtml(p.department)}</div>
                      <div class="ea-meta-line">
                        <span class="ea-code-tag mono">${escapeHtml(p.code)}</span>
                        <span>${escapeHtml(p.city)}${p.district ? ` / ${escapeHtml(p.district)}` : ''}</span>
                        <span>· ${escapeHtml(p.language)}</span>
                        ${p.scholarship ? `<span>· ${escapeHtml(p.scholarship)}</span>` : ''}
                        ${p.tuition ? `<span class="tabular ea-tuition-tag">· ${fmtMoney(p.tuition)}</span>` : ''}
                        ${condCount ? `<span class="ea-cond-tag">· ${condCount} koşul</span>` : ''}
                      </div>
                    </div>
                  </div>
                </td>
                <td class="ea-col-quota">${quotaStack || '—'}</td>
                <td class="ea-col-rank">
                  ${rankStack}
                  ${renderTrendBadge(p.rankTrendDelta)}
                </td>
                <td class="ea-col-score">${scoreStack}</td>
                <td class="ea-col-nets">${netHtml}</td>
                <td class="ea-col-act" data-ea-stop-row>
                  <div class="ea-row-actions">
                    <button type="button" class="btn btn-sm ${isCmp ? 'btn-soft ea-btn-cmp-active' : ''}" data-ea-compare-code="${escapeHtml(p.code)}" title="Listeye eklemeden yan yana kıyasla">
                      ${isCmp ? '✓ Kıyasda' : '⇄ Kıyasla'}
                    </button>
                    <button type="button" class="btn btn-sm" data-ea-open-detail="${escapeHtml(p.code)}">Detay</button>
                    ${!readOnlyShare
                      ? `<button type="button" class="btn btn-sm ${isSaved ? 'btn-soft ea-btn-saved' : 'btn-primary'}" data-ea-add-code="${escapeHtml(p.code)}" ${isSaved ? 'disabled' : ''}>
                          ${isSaved ? '✓ Listede' : '+ Ekle'}
                        </button>`
                      : ''}
                  </div>
                </td>
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    </div>`;
  } else {
    bodyHtml = `<div class="ea-cards-grid">
      ${shown
        .map((p, idx) => {
          const isSaved = savedCodes.has(p.code);
          const isCmp = compareSet.has(p.code);
          const uMeta = getUniTypeMeta(p.universityType);
          const histStrip = years
            .map((y) => {
              const h = getHistByYear(p, y);
              if (!h || h.rank === null) return '';
              return `<span class="ea-hist-chip ${y === 2026 ? 'is-latest' : ''}"><span>${y}:</span> <strong class="tabular">${fmtRank(h.rank)}</strong></span>`;
            })
            .filter(Boolean)
            .join('');

          return `<article class="ea-result-card ${isSaved ? 'is-saved' : ''} ${isCmp ? 'is-comparing' : ''}" data-ea-open-detail="${escapeHtml(p.code)}">
            <div class="ea-rc-head">
              <div class="ea-uni-logo-box">${renderLogoImg(p)}</div>
              <div class="ea-rc-titles">
                <div class="ea-rc-uni-row">
                  <span class="ea-rc-rank-num tabular">#${idx + 1}</span>
                  <strong class="ea-rc-uni">${escapeHtml(p.university)}</strong>
                </div>
                <div class="ea-rc-dept">${escapeHtml(p.department)}</div>
                <div class="ea-rc-pills">
                  <span class="ea-badge ${uMeta.cls}">${uMeta.label}</span>
                  ${p.accreditation ? `<span class="ea-badge ea-badge-acc">${escapeHtml(p.accreditation)}</span>` : ''}
                  ${renderOppMicroBadges(p)}
                  <span class="ea-meta-pill">${escapeHtml(p.city)}</span>
                  <span class="ea-meta-pill">${escapeHtml(p.language)}</span>
                  ${p.scholarship ? `<span class="ea-meta-pill">${escapeHtml(p.scholarship)}</span>` : ''}
                  ${p.tuition ? `<span class="ea-meta-pill tabular">${fmtMoney(p.tuition)}</span>` : ''}
                  <span class="ea-code-tag mono">${escapeHtml(p.code)}</span>
                </div>
              </div>
            </div>

            <div class="ea-rc-metrics">
              <div class="ea-rc-metric">
                <span>2026 Sıra</span>
                <strong class="tabular">${fmtRank(p.latestRank)}</strong>
                ${renderTrendBadge(p.rankTrendDelta)}
              </div>
              <div class="ea-rc-metric">
                <span>2026 Puan</span>
                <strong class="tabular">${fmtScore(p.latestScore)}</strong>
                <small class="tabular">Kont: ${p.quota ?? '—'}${p.placed !== null ? ` / ${p.placed}` : ''}</small>
              </div>
              <div class="ea-rc-metric">
                <span>Ort. Net (${p._latestNet?.year || '—'})</span>
                <strong class="tabular">${p._latestNet ? `${fmtNet(p._tytTotal)} / ${fmtNet(p._aytTotal)}` : '—'}</strong>
                <small>TYT / AYT</small>
              </div>
            </div>

            ${histStrip ? `<div class="ea-rc-hist-strip">${histStrip}</div>` : ''}

            <div class="ea-rc-actions ea-rc-actions-3" data-ea-stop-row>
              <button type="button" class="btn btn-sm ${isCmp ? 'btn-soft ea-btn-cmp-active' : ''}" data-ea-compare-code="${escapeHtml(p.code)}">
                ${isCmp ? '✓ Kıyasda' : '⇄ Kıyasla'}
              </button>
              <button type="button" class="btn btn-sm" data-ea-open-detail="${escapeHtml(p.code)}">Detay</button>
              ${!readOnlyShare
                ? `<button type="button" class="btn btn-sm ${isSaved ? 'btn-soft ea-btn-saved' : 'btn-primary'}" data-ea-add-code="${escapeHtml(p.code)}" ${isSaved ? 'disabled' : ''}>
                    ${isSaved ? '✓ Listede' : '+ Ekle'}
                  </button>`
                : ''}
            </div>
          </article>`;
        })
        .join('')}
    </div>`;
  }

  const loadMoreHtml =
    total > shown.length
      ? `<div class="ea-load-more-wrap">
          <button type="button" class="btn btn-soft" id="eaAtlasLoadMoreBtn">
            Daha Fazla Göster (${shown.length} / ${total})
          </button>
        </div>`
      : '';

  return `<section class="ea-results-panel" id="eaAtlasResultsSection" aria-label="TercihAtlas arama sonuçları">
    <div class="ea-results-head">
      <div class="ea-results-head-left">
        <div class="ea-results-title-row">
          <h3>Arama Sonuçları</h3>
          <span class="ea-results-count-badge tabular">${total.toLocaleString('tr-TR')} program</span>
        </div>
        ${renderActiveChipsHtml(filters, escapeHtml)}
      </div>

      <div class="ea-results-controls">
        <select id="eaAtlasSortSelect" class="select toolbar-select ea-sort-select" aria-label="Sonuç sıralaması">
          <option value="rank-asc" ${filters.sort === 'rank-asc' ? 'selected' : ''}>2026 Sıra (En İyi →)</option>
          <option value="rank-desc" ${filters.sort === 'rank-desc' ? 'selected' : ''}>2026 Sıra (Sondan ↑)</option>
          <option value="score-desc" ${filters.sort === 'score-desc' ? 'selected' : ''}>2026 Puan (Yüksek →)</option>
          <option value="net-desc" ${filters.sort === 'net-desc' ? 'selected' : ''}>Ort. Toplam Net (Yüksek →)</option>
          <option value="quota-desc" ${filters.sort === 'quota-desc' ? 'selected' : ''}>Kontenjan (En Büyük)</option>
          <option value="quota-delta-desc" ${filters.sort === 'quota-delta-desc' ? 'selected' : ''}>Kontenjan Artışı (En Çok)</option>
          <option value="uni-asc" ${filters.sort === 'uni-asc' ? 'selected' : ''}>Üniversite (A → Z)</option>
        </select>

        <div class="segmented ea-view-segmented" role="tablist" aria-label="Görünüm modu">
          <button type="button" class="seg-btn seg-btn-sm ${effectiveView === 'table' ? 'active' : ''}" data-ea-view="table">Tablo</button>
          <button type="button" class="seg-btn seg-btn-sm ${effectiveView === 'cards' ? 'active' : ''}" data-ea-view="cards">Kart</button>
        </div>

        <button type="button" class="btn btn-ghost btn-sm" id="eaAtlasCloseResultsBtn">Gizle</button>
      </div>
    </div>

    ${bodyHtml}
    ${loadMoreHtml}
  </section>`;
}

export function renderEaCompareDockHtml({ atlas, compareCodes = [], escapeHtml }) {
  if (!atlas || !compareCodes.length) return '';
  const items = compareCodes.map((c) => atlas.byCode.get(c)).filter(Boolean);
  if (!items.length) return '';
  const shortUni = (u) => {
    const clean = String(u || '').replace(/\s+ÜNİVERSİTESİ$/i, '').trim();
    return clean.length > 16 ? `${clean.slice(0, 15).trim()}…` : clean;
  };
  return `<div class="ea-compare-dock" role="region" aria-label="Hızlı karşılaştırma çubuğu">
    <div class="ea-compare-dock-chips">
      ${items
        .map(
          (p) => `<button type="button" class="ea-cmp-dock-chip" data-ea-compare-remove="${escapeHtml(p.code)}" title="Kaldır">
            <span>${escapeHtml(shortUni(p.university))} · ${escapeHtml(p.deptGroup)}</span>
            <span aria-hidden="true">×</span>
          </button>`,
        )
        .join('')}
    </div>
    <div class="ea-compare-dock-actions">
      <button type="button" class="btn btn-ghost btn-sm" id="eaCompareClearBtn">Temizle</button>
      <button type="button" class="btn btn-primary btn-sm" id="eaCompareOpenModalBtn" ${items.length < 2 ? 'disabled' : ''}>
        Yan Yana Kıyasla (${items.length}/4)
      </button>
    </div>
  </div>`;
}

export function renderEaCompareModalHtml({
  atlas,
  compareCodes = [],
  savedCodes = new Set(),
  readOnlyShare = false,
  getLogoUrl,
  escapeHtml,
}) {
  if (!atlas) return '';
  const items = compareCodes.map((c) => atlas.byCode.get(c)).filter(Boolean);
  if (items.length < 2) {
    return `<div style="padding:28px;text-align:center;color:var(--text-secondary);">Karşılaştırmak için en az 2 program seçmelisin.</div>`;
  }

  const validRanks = items.map((p) => p.latestRank).filter((r) => typeof r === 'number');
  const bestRank = validRanks.length ? Math.min(...validRanks) : null;
  const easiestRank = validRanks.length > 1 ? Math.max(...validRanks) : null;

  const renderRow = (label, cellsHtml, extraCls = '') =>
    `<tr class="${extraCls}"><th>${label}</th>${cellsHtml.map((c) => `<td>${c}</td>`).join('')}</tr>`;

  const renderLogo = (p) => {
    const src = getLogoUrl ? getLogoUrl(p.universityId) : '';
    if (!src) return '';
    return `<img class="ea-cmp-logo" src="${escapeHtml(src)}" alt="" onerror="this.style.display='none';" />`;
  };

  const colHeads = items
    .map((p) => {
      const isSaved = savedCodes.has(p.code);
      const uMeta = getUniTypeMeta(p.universityType);
      return `<th class="ea-cmp-col-head">
        <div class="ea-cmp-head-card">
          <button type="button" class="ea-cmp-remove-x" data-ea-compare-remove="${escapeHtml(p.code)}" title="Karşılaştırmadan çıkar" aria-label="Çıkar">×</button>
          <div class="ea-cmp-head-top">
            ${renderLogo(p)}
            <div style="min-width:0;">
              <div class="ea-cmp-uni">${escapeHtml(p.university)}</div>
              <div class="ea-cmp-dept">${escapeHtml(p.department)}</div>
            </div>
          </div>
          <div class="ea-cmp-head-badges">
            <span class="ea-badge ${uMeta.cls}">${uMeta.label}</span>
            <span class="ea-meta-pill">${escapeHtml(p.city)}</span>
            <span class="ea-code-tag mono">${escapeHtml(p.code)}</span>
          </div>
          <div class="ea-cmp-head-btns">
            <button type="button" class="btn btn-sm" data-ea-cmp-detail="${escapeHtml(p.code)}">Detay</button>
            ${!readOnlyShare
              ? `<button type="button" class="btn btn-sm ${isSaved ? 'btn-soft ea-btn-saved' : 'btn-primary'}" data-ea-cmp-add="${escapeHtml(p.code)}" ${isSaved ? 'disabled' : ''}>
                  ${isSaved ? '✓ Listede' : '+ Listeme Ekle'}
                </button>`
              : ''}
          </div>
        </div>
      </th>`;
    })
    .join('');

  const years = [2026, 2025, 2024, 2023];
  const staffTotal = (p) =>
    (p.academicStaff?.prof || 0) +
    (p.academicStaff?.doc || 0) +
    (p.academicStaff?.drOgr || 0) +
    (p.academicStaff?.arGor || 0);

  return `<div class="ea-cmp-table-wrap">
    <table class="ea-cmp-table">
      <thead>
        <tr>
          <th class="ea-cmp-label-head">Kriter</th>
          ${colHeads}
        </tr>
      </thead>
      <tbody>
        <tr class="ea-cmp-section-row"><td colspan="${items.length + 1}">Genel Bilgiler</td></tr>
        ${renderRow('Öğrenim Dili', items.map((p) => escapeHtml(p.language || 'Türkçe')))}
        ${renderRow('Ücret / Burs', items.map((p) => `${escapeHtml(p.scholarship || '—')}${p.tuition ? `<div class="ea-tuition-tag tabular">${fmtMoney(p.tuition)}</div>` : ''}`))}
        ${renderRow('Öğrenim Türü', items.map((p) => escapeHtml(p.educationType || 'Örgün Öğretim')))}
        ${renderRow('Akreditasyon', items.map((p) => (p.accreditation ? `<span class="ea-badge ea-badge-acc">${escapeHtml(p.accreditation)}</span>` : '—')))}

        <tr class="ea-cmp-section-row"><td colspan="${items.length + 1}">4 Yıllık Başarı Sırası &amp; Kontenjan</td></tr>
        ${years
          .map((y) =>
            renderRow(
              `${y} Sırası`,
              items.map((p) => {
                const h = getHistByYear(p, y);
                const r = h?.rank ?? null;
                const cls =
                  y === 2026 && r !== null && r === bestRank
                    ? 'ea-cmp-best'
                    : y === 2026 && r !== null && r === easiestRank
                      ? 'ea-cmp-easy'
                      : '';
                return `<strong class="tabular ${cls}">${fmtRank(r)}</strong>`;
              }),
              y === 2026 ? 'is-highlight-row' : '',
            ),
          )
          .join('')}
        ${renderRow(
          '2026 Taban Puan',
          items.map((p) => `<strong class="tabular">${fmtScore(p.latestScore)}</strong>`),
        )}
        ${renderRow(
          '2026 Kontenjan / Yerl.',
          items.map((p) => {
            const delta = p._quotaDelta;
            const dTag = delta > 0 ? ` <span class="ea-badge ea-badge-qdelta">+${delta}</span>` : delta < 0 ? ` <span class="ea-trend-down">${delta}</span>` : '';
            return `<span class="tabular">${p.quota ?? '—'} / ${p.placed ?? '—'}</span>${dTag}`;
          }),
        )}

        <tr class="ea-cmp-section-row"><td colspan="${items.length + 1}">Son Yıl Ortalama TYT Netleri</td></tr>
        ${renderRow('TYT Türkçe (40)', items.map((p) => `<span class="tabular">${fmtNet(p._latestNet?.tyt?.turkce)}</span>`))}
        ${renderRow('TYT Sosyal (20)', items.map((p) => `<span class="tabular">${fmtNet(p._latestNet?.tyt?.sosyal)}</span>`))}
        ${renderRow('TYT Matematik (40)', items.map((p) => `<span class="tabular">${fmtNet(p._latestNet?.tyt?.matematik)}</span>`))}
        ${renderRow('TYT Fen (20)', items.map((p) => `<span class="tabular">${fmtNet(p._latestNet?.tyt?.fen)}</span>`))}
        ${renderRow(
          'Toplam TYT Net',
          items.map((p) => `<strong class="tabular ea-cmp-net-accent">${fmtNet(p._tytTotal)}</strong>`),
          'is-highlight-row',
        )}

        <tr class="ea-cmp-section-row"><td colspan="${items.length + 1}">Son Yıl Ortalama AYT (EA) Netleri</td></tr>
        ${renderRow('AYT Matematik (40)', items.map((p) => `<span class="tabular">${fmtNet(p._latestNet?.ayt?.matematik)}</span>`))}
        ${renderRow('AYT Edebiyat (24)', items.map((p) => `<span class="tabular">${fmtNet(p._latestNet?.ayt?.edebiyat)}</span>`))}
        ${renderRow('AYT Tarih-1 (10)', items.map((p) => `<span class="tabular">${fmtNet(p._latestNet?.ayt?.tarih1)}</span>`))}
        ${renderRow('AYT Coğrafya-1 (6)', items.map((p) => `<span class="tabular">${fmtNet(p._latestNet?.ayt?.cografya1)}</span>`))}
        ${renderRow(
          'Toplam AYT Net',
          items.map((p) => `<strong class="tabular ea-cmp-net-ayt">${fmtNet(p._aytTotal)}</strong>`),
          'is-highlight-row',
        )}
        ${renderRow('Yerleşen Ort. OBP', items.map((p) => `<span class="tabular">${fmtScore(p._latestNet?.obp)}</span>`))}

        <tr class="ea-cmp-section-row"><td colspan="${items.length + 1}">Akademik Kadro &amp; Koşullar</td></tr>
        ${renderRow(
          'Prof / Doç / Dr / Ar.Gör',
          items.map(
            (p) =>
              `<span class="tabular">${p.academicStaff?.prof || 0} / ${p.academicStaff?.doc || 0} / ${p.academicStaff?.drOgr || 0} / ${p.academicStaff?.arGor || 0}</span> <small style="color:var(--text-tertiary);">(${staffTotal(p)})</small>`,
          ),
        )}
        ${renderRow('ÖSYM Özel Koşul', items.map((p) => `<span class="tabular">${p.conditionCodes?.length || 0} koşul</span>`))}
      </tbody>
    </table>
  </div>`;
}
