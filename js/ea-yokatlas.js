import { formatDiplomaFromObp } from './utils.js?v=199';
/**
 * TercihAtlas — Built-In Full YKS YÖK Atlas Engine (v140 · All 12,239 Lisans Programs)
 * Merges the complete 12,239-program YÖK Atlas catalog (SAY, EA, SÖZ, DİL) with rich offline
 * TYT/AYT nets & ÖSYM Bk. condition overlays — with Score Type switcher, dynamic popular
 * department ribbon, 360+ searchable departments, 4-year histories, academic staff & compare.
 */

import {
  adjustNetForPersonalObp,
  evaluateEaProgramReach,
  estimateReal4YearBudget,
  deriveProgramOutcomeInsights,
} from './apple-intelligence-v101.js?v=235';
import { getCompactTuitionBadge, getUolpGuideForProgram } from './uolp-tuition-guide.js?v=235';

import { loadOfficial2026Nets, mergeOfficialNetHistory, getOfficial2026Net } from './net-data-2026.js?v=2';

import { applyTuitionVerification, getVerifiedAnnualTry } from './tuition-2026.js?v=35';

let atlasPromise = null;
let atlasCache = null;

export const SCORE_TYPE_OPTIONS = [
  { id: 'ALL', label: 'Tümü' },
  { id: 'EA', label: 'EA' },
  { id: 'SAY', label: 'SAY' },
  { id: 'SÖZ', label: 'SÖZ' },
  { id: 'DİL', label: 'DİL' },
  { id: 'TYT', label: 'TYT' },
];

export const EA_ATLAS_DEPTS = [
  { id: 'İşletme', label: 'İşletme', pillLabel: 'İşletme' },
  { id: 'İktisat', label: 'İktisat', pillLabel: 'İktisat' },
  { id: 'Hukuk', label: 'Hukuk', pillLabel: 'Hukuk' },
  { id: 'Yönetim Bilişim Sistemleri', label: 'Yönetim Bilişim Sistemleri', pillLabel: 'YBS' },
  { id: 'Psikoloji', label: 'Psikoloji', pillLabel: 'Psikoloji' },
  { id: 'Siyaset Bilimi ve Uluslararası İlişkiler', label: 'Siyaset Bilimi ve Uluslararası İlişkiler', pillLabel: 'SBUİ' },
  { id: 'Ekonomi', label: 'Ekonomi', pillLabel: 'Ekonomi' },
  { id: 'Uluslararası İlişkiler', label: 'Uluslararası İlişkiler', pillLabel: 'Ulus. İlişkiler' },
  { id: 'Uluslararası Ticaret ve Finansman', label: 'Uluslararası Ticaret ve Finansman', pillLabel: 'Ulus. Tic. & Fin.' },
  { id: 'Rehberlik ve Psikolojik Danışmanlık', label: 'Rehberlik ve Psikolojik Danışmanlık', pillLabel: 'PDR' },
  { id: 'Sınıf Öğretmenliği', label: 'Sınıf Öğretmenliği', pillLabel: 'Sınıf Öğrt.' },
  { id: 'Sosyoloji', label: 'Sosyoloji', pillLabel: 'Sosyoloji' },
  { id: 'Siyaset Bilimi ve Kamu Yönetimi', label: 'Siyaset Bilimi ve Kamu Yönetimi', pillLabel: 'Siyaset & Kamu' },
  { id: 'İç Mimarlık ve Çevre Tasarımı', label: 'İç Mimarlık ve Çevre Tasarımı', pillLabel: 'İç Mimarlık' },
];

const POPULAR_DEPTS_BY_SCORE_TYPE = {
  ALL: [
    { id: 'Tıp', label: 'Tıp', pillLabel: 'Tıp' },
    { id: 'Bilgisayar Mühendisliği', label: 'Bilgisayar Mühendisliği', pillLabel: 'Bilgisayar Müh.' },
    { id: 'Hukuk', label: 'Hukuk', pillLabel: 'Hukuk' },
    { id: 'İşletme', label: 'İşletme', pillLabel: 'İşletme' },
    { id: 'Psikoloji', label: 'Psikoloji', pillLabel: 'Psikoloji' },
    { id: 'Endüstri Mühendisliği', label: 'Endüstri Mühendisliği', pillLabel: 'Endüstri Müh.' },
    { id: 'Elektrik-Elektronik Mühendisliği', label: 'Elektrik-Elektronik Mühendisliği', pillLabel: 'Elektrik-Elektronik' },
    { id: 'İktisat', label: 'İktisat', pillLabel: 'İktisat' },
    { id: 'Yönetim Bilişim Sistemleri', label: 'Yönetim Bilişim Sistemleri', pillLabel: 'YBS' },
    { id: 'Diş Hekimliği', label: 'Diş Hekimliği', pillLabel: 'Diş Hekimliği' },
    { id: 'Mimarlık', label: 'Mimarlık', pillLabel: 'Mimarlık' },
    { id: 'İngilizce Öğretmenliği', label: 'İngilizce Öğretmenliği', pillLabel: 'İngilizce Öğrt.' },
  ],
  EA: EA_ATLAS_DEPTS,
  SAY: [
    { id: 'Tıp', label: 'Tıp', pillLabel: 'Tıp' },
    { id: 'Bilgisayar Mühendisliği', label: 'Bilgisayar Mühendisliği', pillLabel: 'Bilgisayar Müh.' },
    { id: 'Elektrik-Elektronik Mühendisliği', label: 'Elektrik-Elektronik Mühendisliği', pillLabel: 'Elektrik-Elektronik' },
    { id: 'Endüstri Mühendisliği', label: 'Endüstri Mühendisliği', pillLabel: 'Endüstri Müh.' },
    { id: 'Makine Mühendisliği', label: 'Makine Mühendisliği', pillLabel: 'Makine Müh.' },
    { id: 'Yazılım Mühendisliği', label: 'Yazılım Mühendisliği', pillLabel: 'Yazılım Müh.' },
    { id: 'Diş Hekimliği', label: 'Diş Hekimliği', pillLabel: 'Diş Hekimliği' },
    { id: 'Eczacılık', label: 'Eczacılık', pillLabel: 'Eczacılık' },
    { id: 'Mimarlık', label: 'Mimarlık', pillLabel: 'Mimarlık' },
    { id: 'Hemşirelik', label: 'Hemşirelik', pillLabel: 'Hemşirelik' },
    { id: 'İnşaat Mühendisliği', label: 'İnşaat Mühendisliği', pillLabel: 'İnşaat Müh.' },
    { id: 'Fizyoterapi ve Rehabilitasyon', label: 'Fizyoterapi ve Rehabilitasyon', pillLabel: 'Fizyoterapi' },
    { id: 'Matematik', label: 'Matematik', pillLabel: 'Matematik' },
  ],
  'SÖZ': [
    { id: 'Okul Öncesi Öğretmenliği', label: 'Okul Öncesi Öğretmenliği', pillLabel: 'Okul Öncesi' },
    { id: 'Özel Eğitim Öğretmenliği', label: 'Özel Eğitim Öğretmenliği', pillLabel: 'Özel Eğitim' },
    { id: 'Türkçe Öğretmenliği', label: 'Türkçe Öğretmenliği', pillLabel: 'Türkçe Öğrt.' },
    { id: 'Gastronomi ve Mutfak Sanatları', label: 'Gastronomi ve Mutfak Sanatları', pillLabel: 'Gastronomi' },
    { id: 'İlahiyat', label: 'İlahiyat', pillLabel: 'İlahiyat' },
    { id: 'Tarih', label: 'Tarih', pillLabel: 'Tarih' },
    { id: 'Türk Dili ve Edebiyatı', label: 'Türk Dili ve Edebiyatı', pillLabel: 'Türk Dili & Ed.' },
    { id: 'Radyo, Televizyon ve Sinema', label: 'Radyo, Televizyon ve Sinema', pillLabel: 'Radyo & Sinema' },
    { id: 'Görsel İletişim Tasarımı', label: 'Görsel İletişim Tasarımı', pillLabel: 'Görsel İletişim' },
    { id: 'Yeni Medya ve İletişim', label: 'Yeni Medya ve İletişim', pillLabel: 'Yeni Medya' },
    { id: 'Halkla İlişkiler ve Reklamcılık', label: 'Halkla İlişkiler ve Reklamcılık', pillLabel: 'Halkla İlişkiler' },
  ],
  'DİL': [
    { id: 'İngilizce Öğretmenliği', label: 'İngilizce Öğretmenliği', pillLabel: 'İngilizce Öğrt.' },
    { id: 'İngiliz Dili ve Edebiyatı', label: 'İngiliz Dili ve Edebiyatı', pillLabel: 'İngiliz Dili & Ed.' },
    { id: 'İngilizce Mütercim ve Tercümanlık', label: 'İngilizce Mütercim ve Tercümanlık', pillLabel: 'Mütercim Terc.' },
    { id: 'Turizm Rehberliği', label: 'Turizm Rehberliği', pillLabel: 'Turizm Rehberliği' },
    { id: 'Alman Dili ve Edebiyatı', label: 'Alman Dili ve Edebiyatı', pillLabel: 'Alman Dili' },
    { id: 'Almanca Öğretmenliği', label: 'Almanca Öğretmenliği', pillLabel: 'Almanca Öğrt.' },
    { id: 'Amerikan Kültürü ve Edebiyatı', label: 'Amerikan Kültürü ve Edebiyatı', pillLabel: 'Amerikan Kültürü' },
    { id: 'Fransız Dili ve Edebiyatı', label: 'Fransız Dili ve Edebiyatı', pillLabel: 'Fransız Dili' },
    { id: 'Rus Dili ve Edebiyatı', label: 'Rus Dili ve Edebiyatı', pillLabel: 'Rus Dili' },
  ],
  TYT: [
    { id: 'Bilgisayar Programcılığı', label: 'Bilgisayar Programcılığı', pillLabel: 'Bilgisayar Prog.' },
    { id: 'İlk ve Acil Yardım', label: 'İlk ve Acil Yardım', pillLabel: 'İlk & Acil Yardım' },
    { id: 'Anestezi', label: 'Anestezi', pillLabel: 'Anestezi' },
    { id: 'Tıbbi Görüntüleme Teknikleri', label: 'Tıbbi Görüntüleme Teknikleri', pillLabel: 'Tıbbi Görüntüleme' },
    { id: 'Fizyoterapi', label: 'Fizyoterapi', pillLabel: 'Fizyoterapi' },
    { id: 'Ağız ve Diş Sağlığı', label: 'Ağız ve Diş Sağlığı', pillLabel: 'Ağız & Diş' },
    { id: 'Tıbbi Laboratuvar Teknikleri', label: 'Tıbbi Laboratuvar Teknikleri', pillLabel: 'Tıbbi Lab.' },
    { id: 'Çocuk Gelişimi', label: 'Çocuk Gelişimi', pillLabel: 'Çocuk Gelişimi' },
    { id: 'Aşçılık', label: 'Aşçılık', pillLabel: 'Aşçılık' },
    { id: 'Sivil Havacılık Kabin Hizmetleri', label: 'Sivil Havacılık Kabin Hizmetleri', pillLabel: 'Kabin Hizmetleri' },
    { id: 'Optisyenlik', label: 'Optisyenlik', pillLabel: 'Optisyenlik' },
    { id: 'Adalet', label: 'Adalet', pillLabel: 'Adalet' },
    { id: 'Muhasebe ve Vergi Uygulamaları', label: 'Muhasebe ve Vergi Uygulamaları', pillLabel: 'Muhasebe' },
    { id: 'Dış Ticaret', label: 'Dış Ticaret', pillLabel: 'Dış Ticaret' },
  ],
};

export function getScoreTypeDeptRibbon(scoreType = 'ALL') {
  return POPULAR_DEPTS_BY_SCORE_TYPE[scoreType] || POPULAR_DEPTS_BY_SCORE_TYPE.ALL;
}

export function getScoreTypeAllDepts(atlas, scoreType = 'ALL') {
  const key = scoreType && scoreType !== 'ALL' ? scoreType : 'ALL';
  const list = atlas?.deptsByScoreType?.[key];
  if (Array.isArray(list) && list.length) return list;
  return getScoreTypeDeptRibbon(key).map((d) => ({ value: d.id, label: d.label, count: 0 }));
}

export const EA_UNI_TYPE_OPTIONS = [
  { value: 'DEVLET', label: 'Devlet' },
  { value: 'VAKIF', label: 'Vakıf' },
  { value: 'UOLP', label: 'Çift Diploma (UOLP)', shortLabel: 'Çift Diploma' },
  { value: 'KKTC', label: 'KKTC' },
  { value: 'YURTDIŞI', label: 'Yurt Dışı' },
];

export const EA_SCHOLARSHIP_OPTIONS = [
  { value: 'Ücretsiz (Devlet)', label: 'Ücretsiz (Devlet)' },
  { value: 'Burslu', label: 'Burslu (%100)' },
  { value: '%50 İndirimli', label: '%50 İndirimli' },
  { value: '%25 İndirimli', label: '%25 İndirimli' },
  { value: 'Ücretli', label: 'Ücretli' },
];

export const EA_LANGUAGE_OPTIONS = [
  { value: 'Türkçe', label: 'Türkçe' },
  { value: 'İngilizce', label: 'İngilizce (%100)' },
  { value: 'İngilizce (%30)', label: 'İngilizce (%30)' },
  { value: 'Almanca', label: 'Almanca' },
  { value: 'Almanca (%30)', label: 'Almanca (%30)' },
  { value: 'Fransızca', label: 'Fransızca' },
];

export const EA_EDU_TYPE_OPTIONS = [
  { value: 'Örgün Öğretim', label: 'Örgün Öğretim' },
  { value: 'Açık Öğretim', label: 'Açık Öğretim' },
  { value: 'Uzaktan Öğretim', label: 'Uzaktan Öğretim' },
];

const addUnique = (arr, val) => (arr.includes(val) ? arr : [...arr, val]);
const removeVal = (arr, val) => arr.filter((x) => x !== val);

export const EA_QUICK_PRESETS = [
  {
    id: 'ist-devlet',
    label: 'İstanbul Devlet',
    isActive: (f) => (f.cities || []).includes('İSTANBUL') && (f.uniTypes || []).includes('DEVLET'),
    apply: (f) => ({
      ...f,
      cities: addUnique(f.cities || [], 'İSTANBUL'),
      uniTypes: addUnique(f.uniTypes || [], 'DEVLET'),
    }),
    clear: (f) => ({
      ...f,
      cities: removeVal(f.cities || [], 'İSTANBUL'),
      uniTypes: removeVal(f.uniTypes || [], 'DEVLET'),
    }),
  },
  {
    id: 'ank-devlet',
    label: 'Ankara Devlet',
    isActive: (f) => (f.cities || []).includes('ANKARA') && (f.uniTypes || []).includes('DEVLET'),
    apply: (f) => ({
      ...f,
      cities: addUnique(f.cities || [], 'ANKARA'),
      uniTypes: addUnique(f.uniTypes || [], 'DEVLET'),
    }),
    clear: (f) => ({
      ...f,
      cities: removeVal(f.cities || [], 'ANKARA'),
      uniTypes: removeVal(f.uniTypes || [], 'DEVLET'),
    }),
  },
  {
    id: 'ing-100',
    label: '%100 İngilizce',
    isActive: (f) => (f.languages || []).includes('İngilizce'),
    apply: (f) => ({ ...f, languages: addUnique(f.languages || [], 'İngilizce') }),
    clear: (f) => ({ ...f, languages: removeVal(f.languages || [], 'İngilizce') }),
  },
  {
    id: 'burslu-vakif',
    label: 'Burslu Vakıf',
    isActive: (f) => (f.uniTypes || []).includes('VAKIF') && (f.scholarships || []).includes('Burslu'),
    apply: (f) => ({
      ...f,
      uniTypes: addUnique(f.uniTypes || [], 'VAKIF'),
      scholarships: addUnique(f.scholarships || [], 'Burslu'),
    }),
    clear: (f) => ({
      ...f,
      uniTypes: removeVal(f.uniTypes || [], 'VAKIF'),
      scholarships: removeVal(f.scholarships || [], 'Burslu'),
    }),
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
  { key: 'onlyUnfilled', label: 'Geçen Yıl Dolmayanlar (Boş Kontenjan)' },
  { key: 'onlyQuotaUp', label: 'Kontenjanı Artanlar' },
  { key: 'onlyRankDropped', label: 'Sırası Düşenler (Fırsat)' },
  { key: 'onlyNew', label: 'Yeni Açılanlar' },
  { key: 'onlyAccredited', label: 'Akreditasyonlu Bölümler' },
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
  pdr: 'rehberlik ve psikolojik danismanlik',
  ceng: 'bilgisayar muhendisligi',
  cs: 'bilgisayar muhendisligi',
  eem: 'elektrik elektronik muhendisligi',
  ee: 'elektrik elektronik',
  ie: 'endustri muhendisligi',
  tip: 'tip',
  dis: 'dis hekimligi',
  ecz: 'eczacilik',
  elt: 'ingilizce ogretmenligi',
  gtu: 'gebze teknik',
  iyte: 'izmir yuksek teknoloji',
  ktu: 'karadeniz teknik',
  omu: 'ondokuz mayis',
  paramedik: 'ilk ve acil yardim',
  radyoloji: 'tibbi goruntuleme',
  kabin: 'sivil havacilik kabin',
  myo: 'meslek yuksekokulu',
  onlisans: 'tyt',
};

const TR_SEARCH_REPLACEMENTS = { İ: 'i', I: 'i', ı: 'i', Ş: 's', ş: 's', Ğ: 'g', ğ: 'g', Ü: 'u', ü: 'u', Ö: 'o', ö: 'o', Ç: 'c', ç: 'c' };
const TURKISH_COLLATOR = new Intl.Collator('tr');

export function foldTrText(str) {
  return String(str || '')
    .replace(/[İIıŞşĞğÜüÖöÇç]/g, (ch) => TR_SEARCH_REPLACEMENTS[ch])
    .toLowerCase()
    .replace(/[-/(),.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseEaSearchTerms(rawQuery) {
  const rawTokens = foldTrText(rawQuery).split(' ').filter(Boolean);
  const terms = [];
  for (const tok of rawTokens) {
    const aliased = Object.prototype.hasOwnProperty.call(UNI_ALIASES, tok) ? UNI_ALIASES[tok] : null;
    if (aliased) terms.push(...aliased.split(' '));
    else terms.push(tok);
  }
  return terms;
}

export function matchEaOptionSearch(label, rawQuery) {
  const terms = parseEaSearchTerms(rawQuery);
  if (!terms.length) return true;
  const hay = foldTrText(label);
  return terms.every((t) => hay.includes(t));
}

/** Search the already folded offline index once per query, not once per program.
 * Keep total hits, exact-code precedence, rank ordering and stable ties. */
export function findEaAtlasSpotlightMatches(atlas, rawQuery, { excludeCodes = new Set(), limit = 8 } = {}) {
  const q = String(rawQuery || '').trim().toLocaleLowerCase('tr');
  if (q.length < 2 || !atlas?.programs?.length) return { items: [], total: 0 };
  const terms = parseEaSearchTerms(rawQuery);
  const hits = [];
  for (const p of atlas.programs) {
    if (excludeCodes.has(p.code)) continue;
    const hay = p._search || foldTrText(`${p.code} ${p.university} ${p.department} ${p.city} ${p.scholarship} ${p.language}`);
    if (!terms.every((t) => hay.includes(t))) continue;
    hits.push(p);
  }
  hits.sort((a, b) => {
    const aExact = a.code === q ? 0 : 1;
    const bExact = b.code === q ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;
    const ar = a.latestRank && a.latestRank > 0 ? a.latestRank : 9e9;
    const br = b.latestRank && b.latestRank > 0 ? b.latestRank : 9e9;
    return ar - br;
  });
  return { items: hits.slice(0, limit), total: hits.length };
}

export function createDefaultEaAtlasFilters() {
  return {
    scoreType: 'ALL', // 'ALL' | 'EA' | 'SAY' | 'SÖZ' | 'DİL'
    depts: [],
    universities: [],
    cities: [],
    uniTypes: [],
    scholarships: [],
    languages: [],
    educationTypes: [],
    q: '',
    minRank: '',
    maxRank: '',
    maxTuition: '',
    hideSaved: false,
    onlyUnfilled: false,
    onlyQuotaUp: false,
    onlyRankDropped: false,
    onlyNew: false,
    onlyAccredited: false,
    onlyReachable: false,
    sort: 'rank-asc',
    viewMode: 'auto', // 'auto' | 'table' | 'cards'
    visibleLimit: 30,
    searched: false,
  };
}

export function getCachedEaAtlas() {
  return atlasCache;
}

function extractBaseDeptName(rawDept) {
  return String(rawDept || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function mapCatalogUniType(codeChar) {
  if (codeChar === 'D') return 'DEVLET';
  if (codeChar === 'V') return 'VAKIF';
  if (codeChar === 'K') return 'KKTC';
  if (codeChar === 'Y') return 'YURTDIŞI';
  return 'DİĞER';
}

function deriveEducationType(deptName) {
  const s = String(deptName || '');
  if (/açıköğretim/i.test(s)) return 'Açık Öğretim';
  if (/uzaktan\s+öğretim/i.test(s)) return 'Uzaktan Öğretim';
  return 'Örgün Öğretim';
}

export async function loadEaAtlas() {
  if (atlasCache) return atlasCache;
  if (!atlasPromise) {
    atlasPromise = Promise.all([
      fetch('./data/yokatlas-index.json?v=129').then((res) => {
        if (!res.ok) throw new Error(`YÖK Atlas katalog verisi yüklenemedi (${res.status})`);
        return res.json();
      }),
      fetch('./data/yokatlas-ea3.json?v=130')
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
      fetch('./data/yokatlas-tyt.json?v=141')
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
      loadOfficial2026Nets().catch(() => null),
    ])
      .then(([idxRaw, eaRaw, tytRaw]) => {
        const conditionsMap = { ...(tytRaw?.conditions || {}), ...(eaRaw?.conditions || {}) };
        const richByCode = new Map();
        for (const rp of eaRaw?.programs || []) {
          if (rp?.code) richByCode.set(String(rp.code), rp);
        }

        const byCode = new Map();
        const uniIdByName = new Map();
        const scoreTypeCounts = { ALL: 0, EA: 0, SAY: 0, 'SÖZ': 0, 'DİL': 0, TYT: 0 };
        const deptCountsByScoreType = { ALL: {}, EA: {}, SAY: {}, 'SÖZ': {}, 'DİL': {}, TYT: {} };
        const deptCounts = { all: 0 };
        const citySet = new Set();
        const uniSet = new Set();

        const normalizeRichNets = (rawNets, fallbackPt) =>
          Array.isArray(rawNets)
            ? rawNets
                .filter((n) => !n.estimated)
                .map((n) => ({
                  year: n.year,
                  estimated: false,
                  puanTuru: n.puanTuru || fallbackPt || 'EA',
                  tabanPuan: n.tabanPuan ?? null,
                  obp: n.obp ?? null,
                  katsayi: n.katsayi === undefined ? 0.12 : n.katsayi,
                  tyt: {
                    turkce: n.tyt?.turkce ?? null,
                    sosyal: n.tyt?.sosyal ?? null,
                    matematik: n.tyt?.matematik ?? null,
                    fen: n.tyt?.fen ?? null,
                  },
                  tytTotal: n.tytTotal ?? null,
                  ayt: { ...(n.ayt || {}) },
                  aytTotal: n.aytTotal ?? null,
                  ydt: n.ydt ?? null,
                }))
            : [];

        const buildEnriched = (rawP) => {
          const p = {
            ...rawP,
            district: rawP.district || '',
            scoreType: rawP.scoreType || 'EA',
            language: rawP.language || 'Türkçe',
            educationType: rawP.educationType || deriveEducationType(rawP.department),
            scholarship: rawP.scholarship || '',
            tuition: rawP.tuition ?? null,
            tuitionEur: rawP.tuitionEur ?? null,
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
            nets: normalizeRichNets(mergeOfficialNetHistory(rawP.code, rawP.nets), rawP.scoreType),
            yokAtlasUrl: rawP.yokAtlasUrl || `https://yokatlas.yok.gov.tr/lisans.php?y=${rawP.code}`,
          };

          applyTuitionVerification(p);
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
          const isUolp = /\buolp\b/i.test(p.department || '');
          const isUnfilled = Boolean(
            p.quota !== null && p.quota > 0 && p.placed !== null && p.placed !== undefined && p.placed < p.quota,
          );
          const unfilledSeats = isUnfilled ? Math.max(0, Number(p.quota) - Number(p.placed)) : 0;
          const annualTuitionTry = isUolp ? null : getVerifiedAnnualTry(p,42);

          return {
            ...p,
            _latestNet: latestNet,
            _tytTotal: tytTotal,
            _aytTotal: aytTotal,
            _totalNet: totalNet,
            _quotaDelta: quotaDelta,
            _isNew: isNew,
            _isRankDropped: isRankDropped,
            _hasAccreditation: hasAccreditation,
            _isUolp: isUolp,
            _isUnfilled: isUnfilled,
            _unfilledSeats: unfilledSeats,
            _annualTuitionTry: annualTuitionTry,
            _search: foldTrText(
              `${p.code} ${p.university} ${p.department} ${p.deptGroup} ${p.faculty} ${p.city} ${p.district} ${p.scoreType} ${p.universityType} ${p.language} ${p.scholarship} ${p.educationType}${isUolp ? ' uolp cift diploma suny ortak' : ''}`,
            ),
          };
        };

        const programs = [];
        const seenCodes = new Set();

        for (const r of idxRaw.rows || []) {
          const code = String(r[0] || '').trim();
          if (!code || seenCodes.has(code)) continue;
          seenCodes.add(code);

          const uni = idxRaw.unis[r[1]] || [0, '', 'D'];
          const uniType = mapCatalogUniType(uni[2]);
          const faculty = idxRaw.faculties[r[3]] || '';
          const city = idxRaw.cities[r[4]] || '';
          const scoreType = idxRaw.scoreTypes[r[5]] || getOfficial2026Net(code)?.puanTuru || 'EA';
          const language = idxRaw.langs[r[6]] || 'Türkçe';
          const scholarship = idxRaw.schols[r[7]] || '';
          const tuition = r[8] || null;
          const y0 = r[9] || 2026;
          const accred = idxRaw.accreds[r[27]] || null;

          const rich = richByCode.get(code) || null;
          const catHistory = [
            { year: y0, rank: r[10], minScore: r[11], quota: r[12], placed: r[13] },
            { year: y0 - 1, rank: r[14], minScore: r[15], quota: r[16], placed: null },
            { year: y0 - 2, rank: r[17], minScore: r[18], quota: r[19], placed: null },
            { year: y0 - 3, rank: r[20], minScore: r[21], quota: r[22], placed: null },
          ].filter((h) => h.rank !== null || h.minScore !== null || h.quota !== null);

          const validRanks = catHistory.filter((h) => h.rank !== null);
          const catTrend =
            validRanks.length >= 2 ? validRanks[1].rank - validRanks[0].rank : null;

          const catStaff = {
            prof: r[23] || 0,
            doc: r[24] || 0,
            drOgr: r[25] || 0,
            arGor: r[26] || 0,
          };
          const richStaffSum = rich?.academicStaff
            ? (rich.academicStaff.prof || 0) +
              (rich.academicStaff.doc || 0) +
              (rich.academicStaff.drOgr || 0) +
              (rich.academicStaff.arGor || 0)
            : 0;

          const deptName = rich?.department || r[2] || '';
          const deptGroup = rich?.deptGroup || extractBaseDeptName(deptName);

          const mergedRaw = {
            code,
            deptGroup,
            universityId: rich?.universityId || uni[0] || null,
            university: rich?.university || uni[1] || '',
            universityType: rich?.universityType || uniType,
            faculty: rich?.faculty || faculty,
            department: deptName,
            city: rich?.city || city,
            district: rich?.district || '',
            scoreType: scoreType || rich?.scoreType || 'EA',
            language: rich?.language || language,
            educationType: rich?.educationType || deriveEducationType(deptName),
            scholarship: rich?.scholarship || scholarship,
            tuition: rich?.tuition ?? tuition,
            tuitionEur: rich?.tuitionEur ?? null,
            latestYear: rich?.latestYear || y0,
            latestRank: rich?.latestRank ?? r[10] ?? null,
            latestScore: rich?.latestScore ?? r[11] ?? null,
            quota: rich?.quota ?? r[12] ?? null,
            quotaSchoolFirst: rich?.quotaSchoolFirst ?? null,
            placed: rich?.placed ?? r[13] ?? null,
            placedSchoolFirst: rich?.placedSchoolFirst ?? null,
            rankTrendDelta: rich?.rankTrendDelta ?? catTrend,
            history: rich?.history?.length ? rich.history : catHistory,
            nets: rich?.nets || [],
            academicStaff: richStaffSum > 0 ? rich.academicStaff : catStaff,
            accreditation: rich?.accreditation || accred,
            minRankRequirement: rich?.minRankRequirement || null,
            conditionCodes: rich?.conditionCodes || [],
            yokAtlasUrl: rich?.yokAtlasUrl || `https://yokatlas.yok.gov.tr/lisans.php?y=${code}`,
          };

          const enriched = buildEnriched(mergedRaw);
          programs.push(enriched);
        }

        // Preserve any extra rich EA code if absent from catalog
        for (const [code, rp] of richByCode) {
          if (!seenCodes.has(code)) {
            seenCodes.add(code);
            programs.push(buildEnriched(rp));
          }
        }

        // Merge all 9,254 official 2026 TYT (Önlisans · 2-Year) programs
        if (tytRaw && Array.isArray(tytRaw.rows)) {
          for (const r of tytRaw.rows) {
            const code = String(r[0] || '').trim();
            if (!code || seenCodes.has(code)) continue;
            seenCodes.add(code);

            const uni = tytRaw.unis[r[1]] || [0, '', 'D'];
            const uniType = mapCatalogUniType(uni[2]);
            const faculty = tytRaw.faculties[r[3]] || '';
            const city = tytRaw.cities[r[4]] || '';
            const language = tytRaw.langs[r[5]] || 'Türkçe';
            const scholarship = tytRaw.schols[r[6]] || '';
            const tuition = r[7] || null;
            const y0 = r[8] || 2026;
            const accred = tytRaw.accreds[r[26]] || null;
            const deptName = r[2] || '';
            const deptGroup = tytRaw.deptGroups[r[27]] || extractBaseDeptName(deptName);
            const eduType = tytRaw.eduTypes[r[28]] || deriveEducationType(deptName);
            const condCodes = r[29] ? String(r[29]).split(',').filter(Boolean) : [];

            const catHistory = [
              { year: y0, rank: r[9], minScore: r[10], quota: r[11], placed: r[12] },
              { year: y0 - 1, rank: r[13], minScore: r[14], quota: r[15], placed: null },
              { year: y0 - 2, rank: r[16], minScore: r[17], quota: r[18], placed: null },
              { year: y0 - 3, rank: r[19], minScore: r[20], quota: r[21], placed: null },
            ].filter((h) => h.rank !== null || h.minScore !== null || h.quota !== null);

            const validRanks = catHistory.filter((h) => h.rank !== null);
            const catTrend =
              validRanks.length >= 2 ? validRanks[1].rank - validRanks[0].rank : null;

            const mergedTyt = {
              code,
              isLisans: false,
              degreeType: 'ÖNLİSANS',
              durationYears: 2,
              deptGroup,
              universityId: uni[0] || null,
              university: uni[1] || '',
              universityType: uniType,
              faculty,
              department: deptName,
              city,
              district: '',
              scoreType: 'TYT',
              language,
              educationType: eduType,
              scholarship,
              tuition,
              tuitionEur: null,
              latestYear: y0,
              latestRank: r[9] ?? null,
              latestScore: r[10] ?? null,
              quota: r[11] ?? null,
              quotaSchoolFirst: null,
              placed: r[12] ?? null,
              placedSchoolFirst: null,
              rankTrendDelta: catTrend,
              history: catHistory,
              nets: [],
              academicStaff: {
                prof: r[22] || 0,
                doc: r[23] || 0,
                drOgr: r[24] || 0,
                arGor: r[25] || 0,
              },
              accreditation: accred,
              minRankRequirement: null,
              conditionCodes: condCodes,
              yokAtlasUrl: `https://yokatlas.yok.gov.tr/onlisans.php?y=${code}`,
            };

            programs.push(buildEnriched(mergedTyt));
          }
        }

        for (const enriched of programs) {
          byCode.set(enriched.code, enriched);
          if (enriched.university && enriched.universityId) {
            const normUni = foldTrText(enriched.university);
            if (normUni && !uniIdByName.has(normUni)) {
              uniIdByName.set(normUni, enriched.universityId);
            }
          }
          const pt = enriched.scoreType;
          scoreTypeCounts.ALL++;
          if (pt in scoreTypeCounts) scoreTypeCounts[pt]++;

          deptCounts.all++;
          if (enriched.deptGroup) {
            deptCounts[enriched.deptGroup] = (deptCounts[enriched.deptGroup] || 0) + 1;
            deptCountsByScoreType.ALL[enriched.deptGroup] =
              (deptCountsByScoreType.ALL[enriched.deptGroup] || 0) + 1;
            if (pt in deptCountsByScoreType) {
              deptCountsByScoreType[pt][enriched.deptGroup] =
                (deptCountsByScoreType[pt][enriched.deptGroup] || 0) + 1;
            }
          }
          if (enriched.city) citySet.add(enriched.city);
          if (enriched.university) uniSet.add(enriched.university);
        }

        const deptsByScoreType = {};
        for (const key of Object.keys(deptCountsByScoreType)) {
          deptsByScoreType[key] = Object.entries(deptCountsByScoreType[key])
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))
            .map(([name, count]) => ({ value: name, label: name, count }));
        }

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
          generatedAt: idxRaw.generatedAt || eaRaw?.generatedAt,
          totalPrograms: programs.length,
          withNetsCount: eaRaw?.withNetsCount || 0,
          conditions: conditionsMap,
          programs,
          byCode,
          uniIdByName,
          scoreTypeCounts,
          deptCounts,
          deptCountsByScoreType,
          deptsByScoreType,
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

export function resolveOfficialProgramFromAtlas(program) {
  if (!program || !atlasCache) return null;
  if (program.code) {
    const exact = atlasCache.byCode?.get(String(program.code));
    if (exact) return exact;
  }
  const uniNorm = foldTrText(program.university || '');
  const deptNorm = foldTrText(program.department || '');
  const scholNorm = foldTrText(program.scholarship || '');
  if (!uniNorm || !deptNorm) return null;
  const hit = (atlasCache.programs || []).find((p) => {
    if (foldTrText(p.university) !== uniNorm) return false;
    const pDept = foldTrText(p.department);
    const pSchol = foldTrText(p.scholarship || '');
    if (pDept === deptNorm) return true;
    const baseDept = deptNorm.replace(/\b(ucretli|burslu|indirimli|50|25|100|ingilizce|almanca|fransizca)\b/g, '').replace(/\s+/g, ' ').trim();
    return baseDept && pDept.includes(baseDept) && (!scholNorm || pSchol === scholNorm);
  });
  return hit || null;
}

export function resolveUniversityIdFromAtlas(program) {
  if (!program) return null;
  if (program.universityId) return program.universityId;
  if (!atlasCache) return null;
  if (program.code) {
    const byC = atlasCache.byCode?.get(String(program.code));
    if (byC?.universityId) return byC.universityId;
  }
  if (program.university) {
    const norm = foldTrText(program.university);
    if (norm) {
      const exact = atlasCache.uniIdByName?.get(norm);
      if (exact) return exact;
      for (const [key, uid] of atlasCache.uniIdByName || []) {
        if (key.includes(norm) || norm.includes(key)) return uid;
      }
    }
  }
  return null;
}

export function eaAtlasProgramToFullProgram(item, conditionsDict = {}) {
  if (!item) return null;
  const conditions = (item.conditionCodes || [])
    .map((code) => ({ code: String(code), text: conditionsDict[code] || '' }))
    .filter((c) => c.text);

  const isTyt = item.scoreType === 'TYT' || item.isLisans === false;
  return {
    country: 'TR',
    code: item.code,
    isLisans: !isTyt,
    degreeType: item.degreeType || (isTyt ? 'ÖNLİSANS' : 'LISANS'),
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
    durationYears: item.durationYears || (isTyt ? 2 : 4),
    scholarship: item.scholarship || '',
    tuition: item.tuition ?? null,
    tuitionEur: item.tuitionEur ?? null,
    tuitionVerification: item.tuitionVerification, tuitionYear: item.tuitionYear,
    tuitionAmount: item.tuitionAmount, tuitionCurrency: item.tuitionCurrency,
    tuitionSourceUrl: item.tuitionSourceUrl, tuitionNote: item.tuitionNote, tuitionAdditionalFee: item.tuitionAdditionalFee,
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

function matchesUniTypes(p, typeSet) {
  if (!typeSet) return true;
  if (typeSet.has(p.universityType)) return true;
  if (typeSet.has('UOLP') && (p._isUolp || /\buolp\b/i.test(p.department || ''))) return true;
  return false;
}

export function getEaAtlasUniversities(atlas, { scoreType = 'ALL', depts = [], cities = [], uniTypes = [] } = {}) {
  if (!atlas?.programs) return atlas?.universities || [];
  const activePt = scoreType && scoreType !== 'ALL' ? scoreType : null;
  const deptSet = depts.length ? new Set(depts) : null;
  const citySet = cities.length ? new Set(cities) : null;
  const typeSet = uniTypes.length ? new Set(uniTypes) : null;
  const set = new Set();
  for (const p of atlas.programs) {
    if (activePt && p.scoreType !== activePt) continue;
    if (deptSet && !deptSet.has(p.deptGroup)) continue;
    if (citySet && !citySet.has(p.city)) continue;
    if (!matchesUniTypes(p, typeSet)) continue;
    if (p.university) set.add(p.university);
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'tr'));
}

export function parseRankFilterDigits(raw) {
  const digits = String(raw ?? '').replace(/\D+/g, '');
  if (!digits) return null;
  const n = Number(digits);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

export function filterEaAtlasPrograms(atlas, filters = {}, { estimatedEaRank = null, savedCodes = null, countOnly = false } = {}) {
  if (!atlas?.programs) return countOnly ? 0 : [];
  const activePt = filters.scoreType && filters.scoreType !== 'ALL' ? filters.scoreType : null;
  const depts = Array.isArray(filters.depts) ? filters.depts : [];
  const universities = Array.isArray(filters.universities) ? filters.universities : [];
  const cities = Array.isArray(filters.cities) ? filters.cities : [];
  const uniTypes = Array.isArray(filters.uniTypes) ? filters.uniTypes : [];
  const scholarships = Array.isArray(filters.scholarships) ? filters.scholarships : [];
  const languages = Array.isArray(filters.languages) ? filters.languages : [];
  const educationTypes = Array.isArray(filters.educationTypes) ? filters.educationTypes : [];

  const deptSet = depts.length ? new Set(depts) : null;
  const uniSet = universities.length ? new Set(universities) : null;
  const citySet = cities.length ? new Set(cities) : null;
  const typeSet = uniTypes.length ? new Set(uniTypes) : null;
  const scholSet = scholarships.length ? new Set(scholarships) : null;
  const langSet = languages.length ? new Set(languages) : null;
  const eduSet = educationTypes.length ? new Set(educationTypes) : null;

  let minR = parseRankFilterDigits(filters.minRank);
  let maxR = parseRankFilterDigits(filters.maxRank);
  if (minR !== null && maxR !== null && minR > maxR) {
    [minR, maxR] = [maxR, minR];
  }
  const maxTuitionTry = parseRankFilterDigits(filters.maxTuition);
  const hideSavedSet = filters.hideSaved && savedCodes ? (savedCodes instanceof Set ? savedCodes : new Set(savedCodes)) : null;

  const terms = parseEaSearchTerms(filters.q || '');

  const out = [];
  let matchCount = 0;
  for (const p of atlas.programs) {
    if (activePt && p.scoreType !== activePt) continue;
    if (deptSet && !deptSet.has(p.deptGroup)) continue;
    if (uniSet && !uniSet.has(p.university)) continue;
    if (citySet && !citySet.has(p.city)) continue;
    if (!matchesUniTypes(p, typeSet)) continue;
    if (scholSet) {
      const normalizedSchol = p.scholarship === 'Ücretsiz' ? 'Ücretsiz (Devlet)' : p.scholarship;
      if (!scholSet.has(p.scholarship) && !scholSet.has(normalizedSchol)) continue;
    }
    if (langSet && !langSet.has(p.language)) continue;
    if (eduSet && !eduSet.has(p.educationType)) continue;
    if (minR !== null && (p.latestRank === null || p.latestRank < minR)) continue;
    if (maxR !== null && (p.latestRank === null || p.latestRank > maxR)) continue;
    if (maxTuitionTry !== null && (p._annualTuitionTry === null || p._annualTuitionTry > maxTuitionTry)) continue;
    if (hideSavedSet && hideSavedSet.has(p.code)) continue;
    if (filters.onlyUnfilled && !p._isUnfilled) continue;
    if (filters.onlyQuotaUp && !(p._quotaDelta > 0)) continue;
    if (filters.onlyRankDropped && !p._isRankDropped) continue;
    if (filters.onlyNew && !p._isNew) continue;
    if (filters.onlyAccredited && !p._hasAccreditation) continue;
    if (filters.onlyReachable && Number.isFinite(Number(estimatedEaRank)) && Number(estimatedEaRank) > 0) {
      if (p.latestRank === null || p.latestRank < Number(estimatedEaRank) * 0.97) continue;
    }
    if (terms.length && !terms.every((t) => p._search.includes(t))) continue;
    if (countOnly) matchCount++;
    else out.push(p);
  }
  if (countOnly) return matchCount;

  const sort = filters.sort || 'rank-asc';
  out.sort((a, b) => {
    if (sort === 'rank-desc') return (b.latestRank ?? -1) - (a.latestRank ?? -1);
    if (sort === 'score-desc') return (b.latestScore ?? -1) - (a.latestScore ?? -1);
    if (sort === 'quota-desc') return (b.quota ?? -1) - (a.quota ?? -1);
    if (sort === 'quota-delta-desc') {
      return (b._quotaDelta ?? -999) - (a._quotaDelta ?? -999) || (a.latestRank ?? 9e9) - (b.latestRank ?? 9e9);
    }
    if (sort === 'tuition-asc') {
      return (a._annualTuitionTry ?? 9e12) - (b._annualTuitionTry ?? 9e12) || (a.latestRank ?? 9e9) - (b.latestRank ?? 9e9);
    }
    if (sort === 'net-desc') return (b._totalNet ?? -1) - (a._totalNet ?? -1);
    if (sort === 'uni-asc') {
      return TURKISH_COLLATOR.compare(a.university, b.university) || (a.latestRank ?? 9e9) - (b.latestRank ?? 9e9);
    }
    return (a.latestRank ?? 9e9) - (b.latestRank ?? 9e9);
  });

  return out;
}

export function countActiveEaFilters(filters = {}) {
  let n = 0;
  if (filters.scoreType && filters.scoreType !== 'ALL') n++;
  n += (filters.depts || []).length;
  n += (filters.universities || []).length;
  n += (filters.cities || []).length;
  n += (filters.uniTypes || []).length;
  n += (filters.scholarships || []).length;
  n += (filters.languages || []).length;
  n += (filters.educationTypes || []).length;
  if (String(filters.q || '').trim()) n++;
  if (parseRankFilterDigits(filters.minRank)) n++;
  if (parseRankFilterDigits(filters.maxRank)) n++;
  if (parseRankFilterDigits(filters.maxTuition)) n++;
  if (filters.hideSaved) n++;
  if (filters.onlyUnfilled) n++;
  if (filters.onlyQuotaUp) n++;
  if (filters.onlyRankDropped) n++;
  if (filters.onlyNew) n++;
  if (filters.onlyAccredited) n++;
  if (filters.onlyReachable) n++;
  return n;
}

function fmtRank(val) {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return 'Dolmadı';
  return Number(val).toLocaleString('tr-TR');
}

function fmtScore(val) {
  if (val === null || val === undefined || !Number.isFinite(Number(val)) || Number(val) <= 0) return '—';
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
  if (uniType === 'UOLP') return { label: 'Çift Diploma (UOLP)', cls: 'ea-badge-uolp' };
  if (uniType === 'KKTC') return { label: 'KKTC', cls: 'ea-badge-other' };
  return { label: 'Yurt Dışı', cls: 'ea-badge-other' };
}

export function formatMultiTriggerSummary(selectedValues, options, placeholder) {
  if (!selectedValues || !selectedValues.length) {
    return { text: placeholder, badge: '' };
  }
  const labelMap = new Map(options.map((o) => [o.value, o.shortLabel || o.label]));
  const firstLabel = labelMap.get(selectedValues[0]) || selectedValues[0];
  if (selectedValues.length === 1) {
    return { text: firstLabel, badge: '' };
  }
  return { text: firstLabel, badge: `+${selectedValues.length - 1}` };
}

export function countDetailedEaFilters(filters) {
  if (!filters) return 0;
  let c = 0;
  if (filters.universities?.length) c += filters.universities.length;
  if (filters.cities?.length) c += filters.cities.length;
  if (filters.uniTypes?.length) c += filters.uniTypes.length;
  if (filters.scholarships?.length) c += filters.scholarships.length;
  if (filters.languages?.length) c += filters.languages.length;
  if (filters.educationTypes?.length) c += filters.educationTypes.length;
  if (parseRankFilterDigits(filters.minRank) || parseRankFilterDigits(filters.maxRank)) c += 1;
  if (parseRankFilterDigits(filters.maxTuition)) c += 1;
  if (filters.onlyUnfilled) c += 1;
  if (filters.onlyQuotaUp) c += 1;
  if (filters.onlyRankDropped) c += 1;
  if (filters.onlyNew) c += 1;
  if (filters.onlyAccredited) c += 1;
  if (filters.onlyReachable) c += 1;
  return c;
}

export function renderEaMiniActiveChipsHtml(filters, escapeHtml) {
  if (!filters) return '';
  const chips = [];
  for (const d of filters.depts || []) chips.push({ key: 'depts', val: d, label: d });
  for (const u of filters.universities || []) chips.push({ key: 'universities', val: u, label: u });
  for (const c of filters.cities || []) chips.push({ key: 'cities', val: c, label: c });
  for (const t of filters.uniTypes || []) chips.push({ key: 'uniTypes', val: t, label: getUniTypeMeta(t).label });
  for (const s of filters.scholarships || []) chips.push({ key: 'scholarships', val: s, label: s });
  for (const l of filters.languages || []) chips.push({ key: 'languages', val: l, label: l });
  for (const e of filters.educationTypes || []) chips.push({ key: 'educationTypes', val: e, label: e });
  const minRankNum = parseRankFilterDigits(filters.minRank);
  const maxRankNum = parseRankFilterDigits(filters.maxRank);
  if (minRankNum || maxRankNum) {
    const lo = minRankNum && maxRankNum ? Math.min(minRankNum, maxRankNum) : minRankNum;
    const hi = minRankNum && maxRankNum ? Math.max(minRankNum, maxRankNum) : maxRankNum;
    const a = lo ? `#${fmtRank(lo)}` : '#1';
    const b = hi ? `#${fmtRank(hi)}` : '∞';
    chips.push({ key: 'rank', val: '', label: `Sıra: ${a} – ${b}` });
  }
  const maxTuitionNum = parseRankFilterDigits(filters.maxTuition);
  if (maxTuitionNum) {
    chips.push({ key: 'maxTuition', val: '', label: `Bütçe: ≤ ${fmtRank(maxTuitionNum)} ₺` });
  }
  if (filters.hideSaved) chips.push({ key: 'hideSaved', val: '', label: 'Listemdekiler Gizli' });
  if (filters.onlyUnfilled) chips.push({ key: 'onlyUnfilled', val: '', label: 'Dolmayanlar' });
  if (filters.onlyReachable) chips.push({ key: 'onlyReachable', val: '', label: '✓ Şu An Girebildiklerim' });
  if (filters.onlyQuotaUp) chips.push({ key: 'onlyQuotaUp', val: '', label: 'Kontenjanı Artan' });
  if (filters.onlyRankDropped) chips.push({ key: 'onlyRankDropped', val: '', label: 'Sırası Düşen' });
  if (filters.onlyNew) chips.push({ key: 'onlyNew', val: '', label: 'Yeni Açılan' });
  if (filters.onlyAccredited) chips.push({ key: 'onlyAccredited', val: '', label: 'Akredite' });
  if (!chips.length) return '';
  return `${chips
    .map(
      (c) => `<button type="button" class="ea-mini-chip" data-ea-mini-clear="${escapeHtml(c.key)}" data-ea-mini-val="${escapeHtml(c.val)}">
        <span>${escapeHtml(c.label)}</span>
        <span class="ea-chip-x" aria-hidden="true">×</span>
      </button>`,
    )
    .join('')}<button type="button" class="ea-mini-reset" data-ea-mini-reset>Sıfırla</button>`;
}

function renderMultiSelectFieldHtml({
  fieldKey,
  label,
  fieldClass,
  placeholder,
  options,
  selectedValues = [],
  searchable = false,
  searchPlaceholder = 'Ara...',
  grouped = false,
  escapeHtml,
}) {
  const selSet = new Set(selectedValues);
  const flatOptions = grouped ? options.flatMap((g) => g.items) : options;
  const summary = formatMultiTriggerSummary(selectedValues, flatOptions, placeholder);
  const hasSelection = selectedValues.length > 0;

  const renderOptRow = (opt) => {
    const checked = selSet.has(opt.value);
    return `<button type="button" class="ea-ms-opt ${checked ? 'selected' : ''}" data-ms-opt="${escapeHtml(opt.value)}" data-ms-search-label="${escapeHtml(opt.label)}" role="option" aria-selected="${checked ? 'true' : 'false'}">
      <span class="ea-ms-check" aria-hidden="true">${checked ? '✓' : ''}</span>
      <span class="ea-ms-opt-lbl">${escapeHtml(opt.label)}</span>
      ${opt.count !== undefined ? `<span class="ea-ms-opt-cnt tabular">${opt.count}</span>` : ''}
    </button>`;
  };

  const listHtml = grouped
    ? options
        .map(
          (g) => `<div class="ea-ms-group-lbl">${escapeHtml(g.group)}</div>${g.items.map(renderOptRow).join('')}`,
        )
        .join('')
    : options.map(renderOptRow).join('');

  return `<div class="ea-adv-field ${fieldClass}">
    <span class="ea-adv-label">${escapeHtml(label)}</span>
    <div class="ea-ms" data-ea-ms="${escapeHtml(fieldKey)}" data-ms-placeholder="${escapeHtml(placeholder)}">
      <button type="button" class="ea-ms-btn ea-adv-ms-btn ${hasSelection ? 'has-val' : ''}" aria-haspopup="listbox" aria-expanded="false">
        <span class="ea-ms-btn-text">${escapeHtml(summary.text)}</span>
        ${summary.badge ? `<span class="ea-ms-btn-badge tabular">${escapeHtml(summary.badge)}</span>` : ''}
        <svg class="ea-ms-chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
      </button>
      <div class="ea-ms-panel" role="dialog" aria-label="${escapeHtml(label)} seçimi">
        <div class="ea-ms-sheet-chrome" aria-hidden="true">
          <span class="ea-ms-sheet-grabber"></span>
          <div class="ea-ms-sheet-header">
            <strong class="ea-ms-sheet-title">${escapeHtml(label)}</strong>
            <button type="button" class="ea-ms-sheet-done" data-ms-done>Bitti</button>
          </div>
        </div>
        ${searchable
          ? `<div class="ea-ms-search-wrap">
              <svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.8-3.8"/></svg>
              <input type="search" class="ea-ms-search-input" placeholder="${escapeHtml(searchPlaceholder)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
              <button type="button" class="ta-input-clear-btn ea-ms-search-clear" aria-label="Aramayı temizle">×</button>
            </div>`
          : ''}
        <div class="ea-ms-list" role="listbox" aria-multiselectable="true">
          ${listHtml}
          <div class="ea-ms-empty" style="display:none;">Eşleşen seçenek yok</div>
        </div>
        <div class="ea-ms-foot">
          <button type="button" class="ea-ms-clear-btn" data-ms-clear ${hasSelection ? '' : 'style="visibility:hidden;"'}>Temizle</button>
          <span class="ea-ms-foot-cnt tabular">${hasSelection ? `${selectedValues.length} seçili` : 'Çoklu seçim'}</span>
          <button type="button" class="ea-ms-done-btn" data-ms-done>Tamam</button>
        </div>
      </div>
    </div>
  </div>`;
}

export function renderEaAtlasWidgetHtml({
  atlas,
  filters,
  matchCount,
  filtersOpen = false,
  searchExpanded = false,
  actionsMenuHtml = '',
  heroLogoBtnHtml = '',
  escapeHtml,
}) {
  const ready = Boolean(atlas);
  const activeScoreType = filters.scoreType || 'ALL';
  const scoreTypeCounts = atlas?.scoreTypeCounts || { ALL: 21493, SAY: 5744, EA: 3902, 'SÖZ': 1914, 'DİL': 679, TYT: 9254 };
  const deptCounts = atlas?.deptCountsByScoreType?.[activeScoreType] || atlas?.deptCounts || {};
  const ribbonDepts = getScoreTypeDeptRibbon(activeScoreType);
  const allDeptOptions = getScoreTypeAllDepts(atlas, activeScoreType);

  const cities = atlas?.cities || PRIORITY_CITIES;
  const universities = getEaAtlasUniversities(atlas, {
    scoreType: activeScoreType,
    depts: filters.depts || [],
    cities: filters.cities || [],
    uniTypes: filters.uniTypes || [],
  });
  const uniMerged = [...new Set([...(filters.universities || []), ...universities])].sort((a, b) =>
    a.localeCompare(b, 'tr'),
  );

  const activeFilterCount = countActiveEaFilters(filters);
  const detailedCount = countDetailedEaFilters(filters);
  const totalCount = ready ? matchCount : (scoreTypeCounts[activeScoreType] ?? 21493);
  const deptList = Array.isArray(filters.depts) ? filters.depts : [];
  const selectedDepts = new Set(deptList);
  const allDeptsActive = selectedDepts.size === 0;
  const primaryDept = deptList[0] || null;

  // Ensure any user-selected department not in the default ribbon still shows in the ribbon
  const ribbonIds = new Set(ribbonDepts.map((d) => d.id));
  const extraSelectedRibbon = deptList
    .filter((id) => !ribbonIds.has(id))
    .map((id) => ({ id, label: id, pillLabel: id.length > 20 ? `${id.slice(0, 18)}…` : id }));
  const effectiveRibbon = [...extraSelectedRibbon, ...ribbonDepts];

  const deptOptions = allDeptOptions;
  const uniOptions = uniMerged.map((u) => ({ value: u, label: u }));
  const cityOptions = cities.map((c) => ({ value: c, label: c }));

  const quickSelected = [];
  for (const fl of EA_OPPORTUNITY_FLAGS) {
    if (filters[fl.key]) quickSelected.push(`flag:${fl.key}`);
  }
  for (const pr of EA_QUICK_PRESETS) {
    if (pr.isActive(filters)) quickSelected.push(`preset:${pr.id}`);
  }
  const quickGroupedOptions = [
    {
      group: 'Fırsat & Trend',
      items: EA_OPPORTUNITY_FLAGS.map((fl) => ({ value: `flag:${fl.key}`, label: fl.label })),
    },
    {
      group: 'Hazır Kısayollar',
      items: EA_QUICK_PRESETS.map((pr) => ({ value: `preset:${pr.id}`, label: pr.label })),
    },
  ];

  const miniChipsHtml = renderEaMiniActiveChipsHtml(filters, escapeHtml);
  const yksDaysLeft = Math.max(0, Math.ceil((Date.UTC(2027, 5, 19, 7, 15, 0) - Date.now()) / 86400000));
  const isExpanded = Boolean(searchExpanded || filtersOpen || filters?.searched || activeFilterCount > 0);

  return `<section class="apple-hero apple-hero-home ea-atlas-hero ea-atlas-hero-v3 ${isExpanded ? 'is-apple-expanded' : 'is-apple-compact'}" id="eaAtlasHeroSection" aria-label="TercihAtlas YKS Program Arama">
    <div class="ea-atlas-head ea-atlas-head-compact">
      <div class="ea-atlas-head-left">
        ${heroLogoBtnHtml}
        <div class="ea-atlas-title-wrap">
          <div class="ea-atlas-title-row">
            <h2 class="ea-atlas-title">TercihAtlas</h2>
            <button type="button" class="ea-yks-countdown-pill tabular" id="eaYksCountdownPill" title="YKS 2027 geri sayımı · ÖSYM Deneme Sayacını aç">
              <span class="ea-yks-cd-dot" aria-hidden="true"></span>
              <strong>${yksDaysLeft}g</strong>
              <span>YKS</span>
            </button>
          </div>
        </div>
        <button type="button" class="ea-mobile-compact-btn" id="eaCompactExpandBtn" aria-label="Arama filtrelerini aç" title="Puan türü, bölüm ve detaylı filtreler">
          <svg class="sf-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
        </button>
        <button type="button" class="ea-mobile-cancel-btn" id="eaCompactCollapseBtn" aria-label="Arama seçeneklerini gizle">Vazgeç</button>
      </div>
      <div class="ea-atlas-head-right ea-atlas-head-actions">
        <div class="segmented ea-scoretype-bar" id="eaScoreTypeBar" role="tablist" aria-label="Puan türü seçimi">
          ${SCORE_TYPE_OPTIONS.map((pt) => {
            const active = activeScoreType === pt.id;
            const cnt = scoreTypeCounts[pt.id];
            return `<button type="button" class="seg-btn seg-btn-sm ${active ? 'active' : ''}" data-ea-score-type="${pt.id}" role="tab" aria-selected="${active ? 'true' : 'false'}" title="${pt.label}${cnt ? ` (${cnt.toLocaleString('tr-TR')} program)` : ''}">${pt.label}</button>`;
          }).join('')}
        </div>
        ${actionsMenuHtml}
      </div>
    </div>

    <form class="ea-atlas-form ea-atlas-form-v3" id="eaAtlasSearchForm" autocomplete="off">
      <div class="analysis-tabs-scroll ea-dept-island-scroll">
        <div class="segmented ea-dept-liquid-island" id="eaDeptIsland" role="tablist" aria-label="Bölüm seçimi">
          <button type="button" class="seg-btn ${allDeptsActive ? 'active' : ''}" data-ea-dept-pill="ALL" role="tab" aria-selected="${allDeptsActive ? 'true' : 'false'}">Tümü</button>
          ${effectiveRibbon.map((d) => {
            const isPrimary = !allDeptsActive && primaryDept === d.id;
            const isMultiExtra = !allDeptsActive && !isPrimary && selectedDepts.has(d.id);
            return `<button type="button" class="seg-btn ${isPrimary ? 'active' : ''} ${isMultiExtra ? 'is-multi-on' : ''}" data-ea-dept-pill="${escapeHtml(d.id)}" title="${escapeHtml(d.label)} (${deptCounts[d.id] ?? 0} program)" role="tab" aria-selected="${selectedDepts.has(d.id) ? 'true' : 'false'}">${escapeHtml(d.pillLabel || d.label)}</button>`;
          }).join('')}
        </div>
      </div>

      <div class="ea-search-row-v3">
        <div class="ea-search-input-shell">
          <svg class="ea-hero-search-ico sf-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.8-3.8"/></svg>
          <input
            id="eaAtlasQuery"
            type="search"
            class="ea-hero-search-input"
            value="${escapeHtml(filters.q || '')}"
            placeholder=""
            aria-label="Program, üniversite, şehir veya kod ara"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
            enterkeyhint="search"
          />
          <button type="button" class="ta-input-clear-btn ${filters.q ? 'is-visible' : ''}" id="eaAtlasQueryClear" aria-label="Aramayı temizle">×</button>
          <span class="ea-inline-count tabular" id="eaLiveCountPill" title="Mevcut filtrelere uyan program sayısı">
            <span class="ea-live-dot" aria-hidden="true"></span>
            <strong id="eaAtlasLiveCount">${totalCount.toLocaleString('tr-TR')}</strong>
          </span>
        </div>

        <div class="ea-search-row-btns">
          <button
            type="button"
            class="ea-adv-toggle-btn ${filtersOpen ? 'is-open' : ''} ${detailedCount > 0 ? 'has-active' : ''}"
            id="eaFiltersToggleBtn"
            aria-expanded="${filtersOpen ? 'true' : 'false'}"
            aria-controls="eaAdvancedFiltersPanel"
          >
            <svg class="sf-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
            <span>Detaylı Filtre</span>
            <span class="ea-adv-badge tabular" id="eaFiltersBadge" ${detailedCount > 0 ? '' : 'style="display:none;"'}>${detailedCount}</span>
          </button>

          <button type="submit" class="btn btn-primary ea-search-submit-btn ea-v3-submit-btn" id="eaAtlasSubmitBtn">
            <span>Ara</span>
          </button>
        </div>
      </div>

      <div class="ea-mini-active-strip" id="eaMiniActiveStrip" ${miniChipsHtml ? '' : 'style="display:none;"'}>
        ${miniChipsHtml}
      </div>

      <div class="ea-adv-panel ${filtersOpen ? 'open settled' : ''}" id="eaAdvancedFiltersPanel" aria-hidden="${filtersOpen ? 'false' : 'true'}">
        <div class="ea-adv-grid">
          ${(() => {
            const minN = parseRankFilterDigits(filters.minRank);
            const maxN = parseRankFilterDigits(filters.maxRank);
            const maxT = parseRankFilterDigits(filters.maxTuition);
            const hasRange = Boolean(minN || maxN);
            return `<div class="ea-adv-field ea-adv-rank-col">
              <span class="ea-adv-label">Başarı Sırası Aralığı (Min – Max)</span>
              <div class="ea-rank-range-row" aria-label="Başarı sırası aralığı">
                <label class="ea-rank-input-shell" for="eaMinRankInput">
                  <span class="ea-rank-lbl">Min</span>
                  <input
                    id="eaMinRankInput"
                    class="ea-rank-input tabular"
                    type="text"
                    inputmode="numeric"
                    value="${minN ? escapeHtml(fmtRank(minN)) : ''}"
                    placeholder="ör. 10.000"
                    aria-label="Minimum sıralama"
                    autocomplete="off"
                    enterkeyhint="search"
                  />
                </label>
                <span class="ea-rank-dash" aria-hidden="true">–</span>
                <label class="ea-rank-input-shell" for="eaMaxRankInput">
                  <span class="ea-rank-lbl">Max</span>
                  <input
                    id="eaMaxRankInput"
                    class="ea-rank-input tabular"
                    type="text"
                    inputmode="numeric"
                    value="${maxN ? escapeHtml(fmtRank(maxN)) : ''}"
                    placeholder="ör. 50.000"
                    aria-label="Maksimum sıralama"
                    autocomplete="off"
                    enterkeyhint="search"
                  />
                </label>
                <button type="button" class="ea-rank-clear-btn ${hasRange ? 'is-visible' : ''}" id="eaRankRangeClearBtn" aria-label="Sıralama aralığını temizle" title="Sıralamayı temizle">×</button>
              </div>
            </div>
            <div class="ea-adv-field ea-adv-budget-col">
              <span class="ea-adv-label">Maks. Yıllık Ücret (Vakıf Bütçe)</span>
              <div class="ea-rank-range-row" aria-label="Maksimum yıllık ücret">
                <label class="ea-rank-input-shell" for="eaMaxTuitionInput">
                  <span class="ea-rank-lbl">≤ ₺</span>
                  <input
                    id="eaMaxTuitionInput"
                    class="ea-rank-input tabular"
                    type="text"
                    inputmode="numeric"
                    value="${maxT ? escapeHtml(fmtRank(maxT)) : ''}"
                    placeholder="ör. 350.000"
                    aria-label="Maksimum yıllık ücret TL"
                    autocomplete="off"
                    enterkeyhint="search"
                  />
                </label>
                <button type="button" class="ea-rank-clear-btn ${maxT ? 'is-visible' : ''}" id="eaMaxTuitionClearBtn" aria-label="Bütçe filtresini temizle" title="Bütçeyi temizle">×</button>
              </div>
            </div>`;
          })()}
          ${renderMultiSelectFieldHtml({
            fieldKey: 'depts',
            label: 'Bölüm (Çoklu Seçim)',
            fieldClass: 'ea-adv-tri',
            placeholder: `Tüm Bölümler (${deptOptions.length})`,
            options: deptOptions,
            selectedValues: filters.depts || [],
            searchable: true,
            searchPlaceholder: 'Bölüm ara (Tıp, Bilgisayar, Hukuk, İşletme...)',
            escapeHtml,
          })}

          ${renderMultiSelectFieldHtml({
            fieldKey: 'universities',
            label: 'Üniversite',
            fieldClass: 'ea-adv-tri',
            placeholder: `Tüm Üniversiteler (${uniOptions.length})`,
            options: uniOptions,
            selectedValues: filters.universities || [],
            searchable: true,
            searchPlaceholder: 'Üniversite yaz (Boğaziçi, Koç, ODTÜ...)',
            escapeHtml,
          })}

          ${renderMultiSelectFieldHtml({
            fieldKey: 'cities',
            label: 'Şehir',
            fieldClass: 'ea-adv-tri ea-adv-city',
            placeholder: `Tüm Şehirler (${cityOptions.length})`,
            options: cityOptions,
            selectedValues: filters.cities || [],
            searchable: true,
            searchPlaceholder: 'Şehir adı yaz (İstanbul, Ankara...)',
            escapeHtml,
          })}

          ${renderMultiSelectFieldHtml({
            fieldKey: 'uniTypes',
            label: 'Üniversite Türü',
            fieldClass: 'ea-adv-qtr',
            placeholder: 'Tümü',
            options: EA_UNI_TYPE_OPTIONS,
            selectedValues: filters.uniTypes || [],
            escapeHtml,
          })}

          ${renderMultiSelectFieldHtml({
            fieldKey: 'scholarships',
            label: 'Ücret / Burs',
            fieldClass: 'ea-adv-qtr',
            placeholder: 'Tümü',
            options: EA_SCHOLARSHIP_OPTIONS,
            selectedValues: filters.scholarships || [],
            escapeHtml,
          })}

          ${renderMultiSelectFieldHtml({
            fieldKey: 'languages',
            label: 'Öğrenim Dili',
            fieldClass: 'ea-adv-qtr',
            placeholder: 'Tümü',
            options: EA_LANGUAGE_OPTIONS,
            selectedValues: filters.languages || [],
            escapeHtml,
          })}

          ${renderMultiSelectFieldHtml({
            fieldKey: 'educationTypes',
            label: 'Öğrenim Türü',
            fieldClass: 'ea-adv-qtr',
            placeholder: 'Tümü',
            options: EA_EDU_TYPE_OPTIONS,
            selectedValues: filters.educationTypes || [],
            escapeHtml,
          })}

          ${renderMultiSelectFieldHtml({
            fieldKey: 'quick',
            label: 'Hızlı Filtre & Fırsat',
            fieldClass: 'ea-adv-wide',
            placeholder: 'Tümü (Özel Filtre Yok)',
            options: quickGroupedOptions,
            selectedValues: quickSelected,
            grouped: true,
            escapeHtml,
          })}
        </div>

        <div class="ea-adv-footer">
          <button type="button" class="ea-reset-chip-btn" id="eaAtlasResetBtn" ${activeFilterCount ? '' : 'style="display:none;"'}>Tüm Filtreleri Sıfırla</button>
          <button type="button" class="btn btn-soft btn-sm" id="eaFiltersCloseBtn">Tamam</button>
        </div>
      </div>
    </form>
  </section>`;
}

function renderActiveChipsHtml(filters, escapeHtml) {
  const chips = [];
  if (filters.scoreType && filters.scoreType !== 'ALL') {
    chips.push({ key: 'scoreType', val: filters.scoreType, label: `Puan: ${filters.scoreType}` });
  }
  for (const d of filters.depts || []) chips.push({ key: 'depts', val: d, label: d });
  for (const u of filters.universities || []) chips.push({ key: 'universities', val: u, label: u });
  for (const c of filters.cities || []) chips.push({ key: 'cities', val: c, label: c });
  for (const t of filters.uniTypes || []) chips.push({ key: 'uniTypes', val: t, label: getUniTypeMeta(t).label });
  for (const s of filters.scholarships || []) chips.push({ key: 'scholarships', val: s, label: s });
  for (const l of filters.languages || []) chips.push({ key: 'languages', val: l, label: l });
  for (const e of filters.educationTypes || []) chips.push({ key: 'educationTypes', val: e, label: e });
  if (String(filters.q || '').trim()) chips.push({ key: 'q', val: '', label: `"${filters.q.trim()}"` });
  const minRankNum = parseRankFilterDigits(filters.minRank);
  const maxRankNum = parseRankFilterDigits(filters.maxRank);
  if (minRankNum || maxRankNum) {
    const lo = minRankNum && maxRankNum ? Math.min(minRankNum, maxRankNum) : minRankNum;
    const hi = minRankNum && maxRankNum ? Math.max(minRankNum, maxRankNum) : maxRankNum;
    const a = lo ? `#${fmtRank(lo)}` : '#1';
    const b = hi ? `#${fmtRank(hi)}` : '∞';
    chips.push({ key: 'rank', val: '', label: `Sıra: ${a} – ${b}` });
  }
  const maxTuitionNum = parseRankFilterDigits(filters.maxTuition);
  if (maxTuitionNum) {
    chips.push({ key: 'maxTuition', val: '', label: `Bütçe: ≤ ${fmtRank(maxTuitionNum)} ₺` });
  }
  if (filters.hideSaved) chips.push({ key: 'hideSaved', val: '', label: 'Listemdekiler Gizli' });
  if (filters.onlyUnfilled) chips.push({ key: 'onlyUnfilled', val: '', label: 'Dolmayanlar' });
  if (filters.onlyReachable) chips.push({ key: 'onlyReachable', val: '', label: '✓ Şu An Girebildiklerim' });
  if (filters.onlyQuotaUp) chips.push({ key: 'onlyQuotaUp', val: '', label: 'Kontenjanı Artan' });
  if (filters.onlyRankDropped) chips.push({ key: 'onlyRankDropped', val: '', label: 'Sırası Düşen' });
  if (filters.onlyNew) chips.push({ key: 'onlyNew', val: '', label: 'Yeni Açılan' });
  if (filters.onlyAccredited) chips.push({ key: 'onlyAccredited', val: '', label: 'Akredite' });
  if (!chips.length) return '';
  return `<div class="ea-active-chips">
    ${chips
      .map(
        (c) => `<button type="button" class="ea-filter-chip" data-ea-clear-filter="${escapeHtml(c.key)}" data-ea-clear-val="${escapeHtml(c.val)}">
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
  bulkSelectMode = false,
  bulkSelectedCodes = [],
  readOnlyShare = false,
  estimatedEaRank = null,
  myNets = null,
  personalObp = null,
  getUniMonogramUrl,
  escapeHtml,
}) {
  if (!filters.searched) return '';

  const compareSet = new Set(compareCodes);
  const bulkSet = new Set(bulkSelectedCodes || []);
  const isBulk = Boolean(bulkSelectMode) && !readOnlyShare;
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
  const hasPersonalObp = Boolean(
    personalObp && (personalObp.brokenObp || Math.abs((Number(personalObp.diploma) || 85) - 85) >= 0.05),
  );
  const getDisplayNet = (p) => {
    const base = p._latestNet;
    if (!base) return null;
    return base.estimated && hasPersonalObp ? adjustNetForPersonalObp(base, personalObp) : base;
  };
  const renderReachBadge = (p) => {
    const reach = evaluateEaProgramReach(p, { estimatedEaRank, myNets, personalObp });
    if (!reach) return '';
    return `<span class="ea-reach-pill is-${reach.status} tabular" title="${escapeHtml(reach.title)}">${escapeHtml(reach.badge)}</span>`;
  };

  const renderEaMiniSparkline = (p) => {
    const pts = [2023, 2024, 2025, 2026]
      .map((y) => {
        const h = getHistByYear(p, y);
        return h && Number.isFinite(h.rank) && h.rank > 0 ? { y, r: h.rank } : null;
      })
      .filter(Boolean);
    if (pts.length < 2) return '';
    const w = 68;
    const h = 18;
    const padX = 3;
    const padY = 3;
    const minR = Math.min(...pts.map((d) => d.r));
    const maxR = Math.max(...pts.map((d) => d.r));
    const span = Math.max(1, maxR - minR);
    const coords = pts.map((d, i) => {
      const x = padX + (i / (pts.length - 1)) * (w - padX * 2);
      // Lower rank number = better = visually higher (smaller SVG y)
      const y = maxR === minR ? h / 2 : padY + ((d.r - minR) / span) * (h - padY * 2);
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), year: d.y, rank: d.r };
    });
    const first = pts[0].r;
    const last = pts[pts.length - 1].r;
    const deltaPct = (first - last) / Math.max(1, first);
    const stroke = deltaPct > 0.03 ? '#16a34a' : deltaPct < -0.03 ? '#e11d48' : '#007aff';
    const dPath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x},${c.y}`).join(' ');
    const lastPt = coords[coords.length - 1];
    const title = pts.map((d) => `${d.y}: #${fmtRank(d.r)}`).join(' → ');
    return `<svg class="ea-row-sparkline" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="4 yıllık sıralama eğrisi: ${escapeHtml(title)}">
      <title>${escapeHtml(title)}</title>
      <path d="${dPath}" fill="none" stroke="${stroke}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${lastPt.x}" cy="${lastPt.y}" r="2.3" fill="${stroke}" />
    </svg>`;
  };

  const UNI_MONO_PALETTES = [
    ['#0A84FF', '#0055D4'],
    ['#5856D6', '#3634A3'],
    ['#0F766E', '#0D9488'],
    ['#B91C1C', '#7F1D1D'],
    ['#1D4ED8', '#1E3A8A'],
    ['#C2410C', '#9A3412'],
    ['#6D28D9', '#4C1D95'],
    ['#15803D', '#166534'],
    ['#BE123C', '#881337'],
    ['#334155', '#1E293B'],
  ];
  const getMonoStyle = (name) => {
    const s = String(name || 'U');
    let h = 0;
    for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) | 0;
    const [a, b] = UNI_MONO_PALETTES[Math.abs(h) % UNI_MONO_PALETTES.length];
    return `--mono-a:${a};--mono-b:${b};`;
  };

  const renderLogoImg = (p) => {
    const src = getUniMonogramUrl ? getUniMonogramUrl(p.university) : '';
    const initials = (p.university || 'Ü')
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] || '')
      .join('')
      .toUpperCase();
    const monoStyle = getMonoStyle(p.university);
    if (!src) return `<div class="ea-uni-logo-fallback is-monogram" style="${monoStyle}">${escapeHtml(initials)}</div>`;
    return `<img class="ea-uni-logo" src="${escapeHtml(src)}" alt="" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" /><div class="ea-uni-logo-fallback is-monogram" style="display:none;${monoStyle}">${escapeHtml(initials)}</div>`;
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
    if (p._isUolp || /\buolp\b/i.test(p.department || '')) out.push(`<span class="ea-badge ea-badge-uolp">Çift Diploma</span>`);
    if (p._isNew) out.push(`<span class="ea-badge ea-badge-new">Yeni</span>`);
    if (p._quotaDelta > 0) out.push(`<span class="ea-badge ea-badge-qdelta tabular">+${p._quotaDelta} kont.</span>`);
    return out.join('');
  };

  let bodyHtml = '';
  if (!total) {
    bodyHtml = `<div class="ea-empty-results">
      <div class="ea-empty-title">Seçtiğin filtrelere uyan program bulunamadı.</div>
      <p class="ea-empty-sub">Şehir, dil, burs veya bölüm seçimlerini biraz genişleterek tekrar deneyebilirsin.</p>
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
            <th class="ea-col-nets">Net &amp; Diploma</th>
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

              const dispNet = getDisplayNet(p);
              const obpVal = dispNet?.obp ?? null;
              const obpDip = obpVal !== null ? (obpVal / 5).toFixed(1).replace('.', ',') : null;
              const isEst26 = Boolean(dispNet?.estimated);
              const netHtml = dispNet
                ? `<div class="ea-net-pill-stack">
                    <div class="ea-net-pill"><span>TYT</span><strong class="tabular">${fmtNet(dispNet.tytTotal ?? p._tytTotal)}</strong></div>
                    <div class="ea-net-pill is-ayt"><span>${p.scoreType === 'DİL' ? 'YDT' : 'AYT'}</span><strong class="tabular">${fmtNet(p.scoreType === 'DİL' ? dispNet.ydt : dispNet.aytTotal ?? p._aytTotal)}</strong></div>
                    ${obpVal !== null ? `<div class="ea-net-pill is-obp" title="${isEst26 ? (dispNet.personalized ? `Kişisel OBP (${obpDip}${dispNet.brokenObp ? ' · Kırık' : ''}) bazlı canlı 2026 tahmini` : 'Standart 85 Diploma (425 OBP) bazlı 2026 tahmini') : `Son giren OBP: ${fmtScore(obpVal)} (Diploma ~${obpDip})`}"><span>Diploma</span><strong class="tabular">${formatDiplomaFromObp(obpVal)}</strong></div>` : ''}
                    <div class="ea-net-yr ${isEst26 ? 'is-est' : ''}" title="${isEst26 ? '2025 gerçek verisi + 2026 sıralamasına göre hesaplandı' : ''}">${isEst26 ? (dispNet.personalized ? `2026 · Dip.${obpDip}` : '2026 Tahmin') : `${dispNet.year} Gerçek`}</div>
                  </div>`
                : `<span class="ea-net-empty">Veri yok</span>`;

              const reachBadgeHtml = renderReachBadge(p);
              const feeBadge = getCompactTuitionBadge(p);
              const feeBadgeHtml = feeBadge
                ? `<span class="ea-tuition-badge is-${feeBadge.kind} tabular" title="${escapeHtml(feeBadge.title)}">${escapeHtml(feeBadge.text)}</span>`
                : '';
              const unfilledBadgeHtml = p._isUnfilled
                ? `<span class="ea-unfilled-pill tabular" title="Geçen yıl ${p.quota} kontenjandan ${p.placed} kişi yerleşti (${p._unfilledSeats} boş kontenjan)">Boş: ${p._unfilledSeats}</span>`
                : '';
              const isBulkPicked = isBulk && !isSaved && bulkSet.has(p.code);

              return `<tr class="ea-yok-row ${isSaved ? 'is-saved' : ''} ${isCmp ? 'is-comparing' : ''} ${isBulkPicked ? 'is-bulk-picked' : ''}" ${isBulk && !isSaved ? `data-ea-bulk-toggle="${escapeHtml(p.code)}"` : `data-ea-open-detail="${escapeHtml(p.code)}"`}>
                <td class="ea-col-idx tabular">
                  ${isBulk && !isSaved
                    ? `<span class="ea-bulk-check ${isBulkPicked ? 'is-checked' : ''}" aria-hidden="true">${isBulkPicked ? '✓' : ''}</span>`
                    : `${idx + 1}`}
                </td>
                <td class="ea-col-uni">
                  <div class="ea-uni-cell">
                    <div class="ea-uni-logo-box">${renderLogoImg(p)}</div>
                    <div class="ea-uni-info">
                      <div class="ea-uni-name-line">
                        <strong class="ea-uni-name">${escapeHtml(p.university)}</strong>
                        ${reachBadgeHtml}
                        ${unfilledBadgeHtml}
                      </div>
                      <div class="ea-dept-name">${escapeHtml(p.department)}</div>
                      <div class="ea-meta-line">
                        ${p.scoreType ? `<span class="ea-meta-strong">${escapeHtml(p.scoreType)}</span><span>·</span>` : ''}
                        <span>${escapeHtml(uMeta.label)}</span>
                        <span>· ${escapeHtml(p.city)}${p.district ? ` / ${escapeHtml(p.district)}` : ''}</span>
                        <span>· ${escapeHtml(p.language)}</span>
                        ${p.accreditation ? `<span>· ${escapeHtml(p.accreditation)}</span>` : ''}
                        ${condCount ? `<span class="ea-cond-tag">· ${condCount} koşul</span>` : ''}
                        <span class="ea-code-tag mono">${escapeHtml(p.code)}</span>
                        ${feeBadgeHtml}
                      </div>
                    </div>
                  </div>
                </td>
                <td class="ea-col-quota">${quotaStack || '—'}</td>
                <td class="ea-col-rank">
                  ${rankStack}
                  <div class="ea-rank-trend-row">
                    ${renderEaMiniSparkline(p)}
                    ${renderTrendBadge(p.rankTrendDelta)}
                  </div>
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
                      ? isBulk && !isSaved
                        ? `<button type="button" class="btn btn-sm ${isBulkPicked ? 'btn-primary' : 'btn-soft'}" data-ea-bulk-toggle="${escapeHtml(p.code)}">
                            ${isBulkPicked ? '✓ Seçildi' : 'Seç'}
                          </button>`
                        : `<button type="button" class="btn btn-sm ${isSaved ? 'btn-soft ea-btn-saved' : 'btn-primary'}" data-ea-add-code="${escapeHtml(p.code)}" ${isSaved ? 'disabled' : ''}>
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

          const cardNet = getDisplayNet(p);
          const cardReachHtml = renderReachBadge(p);
          const cardFee = getCompactTuitionBadge(p);
          const cardFeeHtml = cardFee
            ? `<span class="ea-tuition-badge is-${cardFee.kind} tabular" title="${escapeHtml(cardFee.title)}">${escapeHtml(cardFee.text)}</span>`
            : '';
          const cardUnfilledHtml = p._isUnfilled
            ? `<span class="ea-unfilled-pill tabular">Boş Kont: ${p._unfilledSeats}</span>`
            : '';
          const isBulkPicked = isBulk && !isSaved && bulkSet.has(p.code);

          return `<article class="ea-result-card ${isSaved ? 'is-saved' : ''} ${isCmp ? 'is-comparing' : ''} ${isBulkPicked ? 'is-bulk-picked' : ''}" ${isBulk && !isSaved ? `data-ea-bulk-toggle="${escapeHtml(p.code)}"` : `data-ea-open-detail="${escapeHtml(p.code)}"`}>
            <div class="ea-rc-head">
              ${isBulk && !isSaved
                ? `<span class="ea-bulk-check ${isBulkPicked ? 'is-checked' : ''}" aria-hidden="true">${isBulkPicked ? '✓' : ''}</span>`
                : ''}
              <div class="ea-uni-logo-box">${renderLogoImg(p)}</div>
              <div class="ea-rc-titles">
                <div class="ea-rc-uni-row">
                  <span class="ea-rc-rank-num tabular">#${idx + 1}</span>
                  <strong class="ea-rc-uni">${escapeHtml(p.university)}</strong>
                </div>
                <div class="ea-rc-dept">${escapeHtml(p.department)}</div>
                <div class="ea-rc-editorial-meta">
                  ${p.scoreType ? `<strong>${escapeHtml(p.scoreType)}</strong><span aria-hidden="true">·</span>` : ''}
                  <span>${escapeHtml(uMeta.label)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${escapeHtml(p.city)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${escapeHtml(p.language)}</span>
                  ${p.accreditation ? `<span aria-hidden="true">·</span><span>${escapeHtml(p.accreditation)}</span>` : ''}
                </div>
                ${cardFeeHtml || cardReachHtml || cardUnfilledHtml
                  ? `<div class="ea-rc-pills">
                      ${cardFeeHtml}
                      ${cardReachHtml}
                      ${cardUnfilledHtml}
                    </div>`
                  : ''}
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
                <span>${cardNet?.estimated ? (cardNet.personalized ? `2026 · Dip.${(cardNet.obp / 5).toFixed(0)}` : '2026 Tahmin') : `Net &amp; Diploma (${cardNet?.year || '—'})`}</span>
                <strong class="tabular">${cardNet ? `${fmtNet(cardNet.tytTotal ?? p._tytTotal)} / ${fmtNet(p.scoreType === 'DİL' ? cardNet.ydt : cardNet.aytTotal ?? p._aytTotal)}` : '—'}</strong>
                <small class="tabular">${cardNet?.obp != null ? `Diploma ${formatDiplomaFromObp(cardNet.obp)}` : p.scoreType === 'DİL' ? 'TYT / YDT' : 'TYT / AYT'}</small>
              </div>
            </div>

            ${histStrip ? `<div class="ea-rc-hist-strip">${histStrip}</div>` : ''}

            <div class="ea-rc-actions ea-rc-actions-3" data-ea-stop-row>
              <button type="button" class="btn btn-sm ${isCmp ? 'btn-soft ea-btn-cmp-active' : ''}" data-ea-compare-code="${escapeHtml(p.code)}">
                ${isCmp ? '✓ Kıyasda' : '⇄ Kıyasla'}
              </button>
              <button type="button" class="btn btn-sm" data-ea-open-detail="${escapeHtml(p.code)}">Detay</button>
              ${!readOnlyShare
                ? isBulk && !isSaved
                  ? `<button type="button" class="btn btn-sm ${isBulkPicked ? 'btn-primary' : 'btn-soft'}" data-ea-bulk-toggle="${escapeHtml(p.code)}">
                      ${isBulkPicked ? '✓ Seçildi' : 'Seç'}
                    </button>`
                  : `<button type="button" class="btn btn-sm ${isSaved ? 'btn-soft ea-btn-saved' : 'btn-primary'}" data-ea-add-code="${escapeHtml(p.code)}" ${isSaved ? 'disabled' : ''}>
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
        ${Number.isFinite(Number(estimatedEaRank)) && Number(estimatedEaRank) > 0
          ? `<button type="button" class="ea-reachable-toggle-btn ${filters.onlyReachable ? 'active' : ''}" id="eaToggleReachableBtn" title="Kayıtlı netlerinle (~${fmtRank(estimatedEaRank)} EA) şu an girebildiğin bölümleri göster">
              <span>✓ Şu An Girebildiklerim</span>
            </button>`
          : ''}
        <button type="button" class="ea-quick-pill-btn ${filters.hideSaved ? 'active' : ''}" id="eaToggleHideSavedBtn" title="Tercih listende zaten bulunan bölümleri arama sonuçlarından gizle">
          <span>${filters.hideSaved ? '✓ Listemdekiler Gizli' : 'Listemdekileri Gizle'}</span>
        </button>
        <button type="button" class="ea-quick-pill-btn ${filters.onlyUnfilled ? 'active' : ''}" id="eaToggleUnfilledBtn" title="Geçen yıl kontenjanı dolmayan (boş kontenjanlı) sürpriz fırsat bölümleri göster">
          <span>${filters.onlyUnfilled ? '✓ Dolmayanlar' : 'Dolmayanlar'}</span>
        </button>
        ${!readOnlyShare && total > 0
          ? `<button type="button" class="btn btn-sm ${isBulk ? 'btn-primary' : 'btn-soft'}" id="eaToggleBulkSelectBtn" title="Birden fazla bölümü işaretleyip tek seferde tercih listene ekle">
              ${isBulk ? 'Seçimi Bitir' : 'Toplu Seç'}
            </button>`
          : ''}
        <select id="eaAtlasSortSelect" class="select toolbar-select ea-sort-select" aria-label="Sonuç sıralaması">
          <option value="rank-asc" ${filters.sort === 'rank-asc' ? 'selected' : ''}>2026 Sıra (En İyi →)</option>
          <option value="rank-desc" ${filters.sort === 'rank-desc' ? 'selected' : ''}>2026 Sıra (Sondan ↑)</option>
          <option value="score-desc" ${filters.sort === 'score-desc' ? 'selected' : ''}>2026 Puan (Yüksek →)</option>
          <option value="net-desc" ${filters.sort === 'net-desc' ? 'selected' : ''}>Ort. Toplam Net (Yüksek →)</option>
          <option value="quota-desc" ${filters.sort === 'quota-desc' ? 'selected' : ''}>Kontenjan (En Büyük)</option>
          <option value="quota-delta-desc" ${filters.sort === 'quota-delta-desc' ? 'selected' : ''}>Kontenjan Artışı (En Çok)</option>
          <option value="tuition-asc" ${filters.sort === 'tuition-asc' ? 'selected' : ''}>Ücret (En Uygun →)</option>
          <option value="uni-asc" ${filters.sort === 'uni-asc' ? 'selected' : ''}>Üniversite (A → Z)</option>
        </select>

        <div class="segmented ea-view-segmented" role="tablist" aria-label="Görünüm modu">
          <button type="button" class="seg-btn seg-btn-sm ${effectiveView === 'table' ? 'active' : ''}" data-ea-view="table">Tablo</button>
          <button type="button" class="seg-btn seg-btn-sm ${effectiveView === 'cards' ? 'active' : ''}" data-ea-view="cards">Kart</button>
        </div>

        <button type="button" class="btn btn-ghost btn-sm" id="eaAtlasCloseResultsBtn">Gizle</button>
      </div>
    </div>

    ${isBulk
      ? `<div class="ea-bulk-bar" role="region" aria-label="Toplu bölüm ekleme çubuğu">
          <div class="ea-bulk-bar-left tabular">
            <strong>${bulkSet.size > 0 ? `${bulkSet.size} bölüm seçildi` : 'Eklemek istediğin bölümlere dokun'}</strong>
          </div>
          <div class="ea-bulk-bar-actions">
            <button type="button" class="btn btn-sm btn-soft" id="eaBulkSelectAllVisibleBtn">Görünenleri Seç</button>
            ${bulkSet.size > 0 ? `<button type="button" class="btn btn-sm btn-ghost" id="eaBulkClearBtn">Temizle</button>` : ''}
            <button type="button" class="btn btn-sm btn-primary" id="eaBulkCommitBtn" ${bulkSet.size === 0 ? 'disabled' : ''}>
              Listeme Ekle (${bulkSet.size})
            </button>
          </div>
        </div>`
      : ''}

    <div id="eaSearchCompareDockHost"></div>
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
  personalObp = null,
  eurTry = 39,
  getUniMonogramUrl,
  escapeHtml,
}) {
  if (!atlas) return '';
  const items = compareCodes.map((c) => atlas.byCode.get(c)).filter(Boolean);
  if (items.length < 2) {
    return `<div style="padding:28px;text-align:center;color:var(--text-secondary);">Karşılaştırmak için en az 2 program seçmelisin.</div>`;
  }

  const hasPersonalObp = Boolean(
    personalObp && (personalObp.brokenObp || Math.abs((Number(personalObp.diploma) || 85) - 85) >= 0.05),
  );
  const netByCode = new Map(
    items.map((p) => {
      const base = p._latestNet;
      const eff = base?.estimated && hasPersonalObp ? adjustNetForPersonalObp(base, personalObp) : base;
      return [p.code, eff];
    }),
  );
  const obpHeaderLabel = hasPersonalObp
    ? `Kişisel OBP (${String(Number(personalObp.diploma).toFixed(1)).replace('.', ',')}${personalObp.brokenObp ? ' · Kırık' : ''})`
    : 'OBP 85 Standart';

  const validRanks = items.map((p) => p.latestRank).filter((r) => typeof r === 'number');
  const bestRank = validRanks.length ? Math.min(...validRanks) : null;
  const easiestRank = validRanks.length > 1 ? Math.max(...validRanks) : null;

  const renderRow = (label, cellsHtml, extraCls = '') =>
    `<tr class="${extraCls}"><th>${label}</th>${cellsHtml.map((c) => `<td>${c}</td>`).join('')}</tr>`;

  const renderLogo = (p) => {
    const src = getUniMonogramUrl ? getUniMonogramUrl(p.university) : '';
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
        ${renderRow('Ücret / Burs', items.map((p) => {
          const uolp = getUolpGuideForProgram(p);
          if (uolp) {
            return `<div class="tabular"><strong>TR:</strong> ${uolp.trTuitionAnnual > 0 ? `${fmtMoney(uolp.trTuitionAnnual)}/yıl` : '0 ₺'}<div class="ea-tuition-tag">${uolp.flag} <strong>${escapeHtml(uolp.partnerName)}:</strong> ${escapeHtml(uolp.abroadFeeLabel)}</div><div style="font-size:11px;color:var(--text-tertiary);margin-top:2px;">${String(uolp.trYears).replace('.', ',')} yıl TR · ${String(uolp.abroadYears).replace('.', ',')} yıl ${escapeHtml(uolp.country)}</div></div>`;
          }
          const fee = getCompactTuitionBadge(p);
          return `${escapeHtml(p.scholarship || '—')}${fee ? `<div class="ea-tuition-tag tabular">${escapeHtml(fee.text)}</div>` : ''}`;
        }))}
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

        <tr class="ea-cmp-section-row"><td colspan="${items.length + 1}">Son Yerleşen TYT Netleri (Gerçek YÖK Atlas)</td></tr>
        ${renderRow('TYT Türkçe (40)', items.map((p) => `<span class="tabular">${fmtNet(netByCode.get(p.code)?.tyt?.turkce)}</span>`))}
        ${renderRow('TYT Sosyal (20)', items.map((p) => `<span class="tabular">${fmtNet(netByCode.get(p.code)?.tyt?.sosyal)}</span>`))}
        ${renderRow('TYT Matematik (40)', items.map((p) => `<span class="tabular">${fmtNet(netByCode.get(p.code)?.tyt?.matematik)}</span>`))}
        ${renderRow('TYT Fen (20)', items.map((p) => `<span class="tabular">${fmtNet(netByCode.get(p.code)?.tyt?.fen)}</span>`))}
        ${renderRow(
          'Toplam TYT Net',
          items.map((p) => `<strong class="tabular ea-cmp-net-accent">${fmtNet(netByCode.get(p.code)?.tytTotal ?? p._tytTotal)}</strong>`),
          'is-highlight-row',
        )}

        <tr class="ea-cmp-section-row"><td colspan="${items.length + 1}">Son Yerleşen AYT (EA) Netleri &amp; Diploma</td></tr>
        ${renderRow('AYT Matematik (40)', items.map((p) => `<span class="tabular">${fmtNet(netByCode.get(p.code)?.ayt?.matematik)}</span>`))}
        ${renderRow('AYT Edebiyat (24)', items.map((p) => `<span class="tabular">${fmtNet(netByCode.get(p.code)?.ayt?.edebiyat)}</span>`))}
        ${renderRow('AYT Tarih-1 (10)', items.map((p) => `<span class="tabular">${fmtNet(netByCode.get(p.code)?.ayt?.tarih1)}</span>`))}
        ${renderRow('AYT Coğrafya-1 (6)', items.map((p) => `<span class="tabular">${fmtNet(netByCode.get(p.code)?.ayt?.cografya1)}</span>`))}
        ${renderRow(
          'Toplam AYT Net',
          items.map((p) => `<strong class="tabular ea-cmp-net-ayt">${fmtNet(netByCode.get(p.code)?.aytTotal ?? p._aytTotal)}</strong>`),
          'is-highlight-row',
        )}
        ${renderRow(
          'Diploma Notu',
          items.map((p) => {
            const n = netByCode.get(p.code);
            const obp = n?.obp;
            if (obp == null) return '—';
            const estTag = n?.estimated ? ' <span class="ea-badge ea-badge-est">2026 Tahmin</span>' : '';
            return `<strong class="tabular ea-cmp-obp">${formatDiplomaFromObp(obp)}</strong>${estTag}`;
          }),
          'is-highlight-row',
        )}

        <tr class="ea-cmp-section-row"><td colspan="${items.length + 1}">4+1 Yıllık Bütçe, Mezuniyet &amp; Akademik Kadro</td></tr>
        ${renderRow(
          '4+1 Yıllık Tahmini Bütçe',
          items.map((p) => {
            const b = estimateReal4YearBudget(p, eurTry);
            if (!b) return '—';
            return `<strong class="tabular">${escapeHtml(b.summaryShort)}</strong><div style="font-size:11px;color:var(--text-tertiary);margin-top:2px;">${escapeHtml(b.tuitionNote)}</div>`;
          }),
          'is-highlight-row',
        )}
        ${renderRow(
          'Uluslararası Akreditasyon',
          items.map((p) => {
            const info = deriveProgramOutcomeInsights(p, eurTry);
            if (!info?.badges?.length) return '—';
            return info.badges.map((b) => `<span class="ea-badge ea-badge-acc">${escapeHtml(b)}</span>`).join(' ');
          }),
        )}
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
