import { SF_SYM } from './sf-symbols.js?v=176';

/**
 * TercihAtlas — Interactive 81-Province Turkey Ranking Heatmap & Home City Budget Engine (v149)
 * Covers all 81 Turkish provinces + KKTC with real GPS coordinates, Haversine road-distance
 * calculation, annual travel/dorm impact vs. student's Home City, and live heatmap aggregation
 * over all 21,493 official YÖK Atlas Lisans + Önlisans programs.
 */

export function normalizeCityKey(raw) {
  return String(raw || '')
    .split('/')[0]
    .trim()
    .replace(/İ/g, 'I')
    .replace(/I/g, 'I')
    .replace(/ı/g, 'i')
    .replace(/Ğ/g, 'G')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'U')
    .replace(/ü/g, 'u')
    .replace(/Ş/g, 'S')
    .replace(/ş/g, 's')
    .replace(/Ö/g, 'O')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'C')
    .replace(/ç/g, 'c')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

// All 81 Turkish Provinces + KKTC [name, lat, lon, region, monthlyLivingTry, majorHub?]
const RAW_PROVINCES = [
  ['Adana', 37.0, 35.32, 'Akdeniz', 15500, true],
  ['Adıyaman', 37.76, 38.28, 'Güneydoğu', 12500, false],
  ['Afyonkarahisar', 38.76, 30.54, 'Ege', 13000, false],
  ['Ağrı', 39.72, 43.05, 'Doğu Anadolu', 12000, false],
  ['Aksaray', 38.37, 34.03, 'İç Anadolu', 12800, false],
  ['Amasya', 40.65, 35.83, 'Karadeniz', 13000, false],
  ['Ankara', 39.93, 32.86, 'İç Anadolu', 19500, true],
  ['Antalya', 36.89, 30.71, 'Akdeniz', 19000, true],
  ['Ardahan', 41.11, 42.7, 'Doğu Anadolu', 12000, false],
  ['Artvin', 41.18, 41.82, 'Karadeniz', 12800, false],
  ['Aydın', 37.85, 27.84, 'Ege', 15200, false],
  ['Balıkesir', 39.65, 27.88, 'Marmara', 15000, false],
  ['Bartın', 41.63, 32.34, 'Karadeniz', 13000, false],
  ['Batman', 37.89, 41.13, 'Güneydoğu', 12600, false],
  ['Bayburt', 40.26, 40.23, 'Karadeniz', 12000, false],
  ['Bilecik', 40.14, 29.98, 'Marmara', 13200, false],
  ['Bingöl', 38.88, 40.5, 'Doğu Anadolu', 12200, false],
  ['Bitlis', 38.4, 42.11, 'Doğu Anadolu', 12200, false],
  ['Bolu', 40.73, 31.61, 'Karadeniz', 14200, false],
  ['Burdur', 37.72, 30.29, 'Akdeniz', 13000, false],
  ['Bursa', 40.19, 29.06, 'Marmara', 17500, true],
  ['Çanakkale', 40.15, 26.41, 'Marmara', 15500, true],
  ['Çankırı', 40.6, 33.62, 'İç Anadolu', 12500, false],
  ['Çorum', 40.55, 34.95, 'Karadeniz', 13000, false],
  ['Denizli', 37.77, 29.09, 'Ege', 14800, false],
  ['Diyarbakır', 37.91, 40.24, 'Güneydoğu', 14200, true],
  ['Düzce', 40.84, 31.16, 'Karadeniz', 13800, false],
  ['Edirne', 41.68, 26.56, 'Marmara', 14800, true],
  ['Elazığ', 38.67, 39.22, 'Doğu Anadolu', 13200, false],
  ['Erzincan', 39.75, 39.49, 'Doğu Anadolu', 12800, false],
  ['Erzurum', 39.9, 41.27, 'Doğu Anadolu', 13800, true],
  ['Eskişehir', 39.77, 30.52, 'İç Anadolu', 16200, true],
  ['Gaziantep', 37.06, 37.38, 'Güneydoğu', 15000, true],
  ['Giresun', 40.91, 38.39, 'Karadeniz', 13400, false],
  ['Gümüşhane', 40.46, 39.48, 'Karadeniz', 12200, false],
  ['Hakkari', 37.58, 43.74, 'Doğu Anadolu', 12200, false],
  ['Hatay', 36.2, 36.16, 'Akdeniz', 14000, false],
  ['Iğdır', 39.92, 44.04, 'Doğu Anadolu', 12200, false],
  ['Isparta', 37.76, 30.55, 'Akdeniz', 13800, false],
  ['İstanbul', 41.01, 28.97, 'Marmara', 24500, true],
  ['İzmir', 38.42, 27.14, 'Ege', 19500, true],
  ['Kahramanmaraş', 37.58, 36.93, 'Akdeniz', 13600, false],
  ['Karabük', 41.2, 32.63, 'Karadeniz', 13400, false],
  ['Karaman', 37.18, 33.22, 'İç Anadolu', 12800, false],
  ['Kars', 40.6, 43.09, 'Doğu Anadolu', 12400, false],
  ['Kastamonu', 41.38, 33.78, 'Karadeniz', 13000, false],
  ['Kayseri', 38.73, 35.48, 'İç Anadolu', 15000, true],
  ['Kırıkkale', 39.85, 33.51, 'İç Anadolu', 13400, false],
  ['Kırklareli', 41.73, 27.22, 'Marmara', 14200, false],
  ['Kırşehir', 39.15, 34.17, 'İç Anadolu', 12800, false],
  ['Kilis', 36.72, 37.12, 'Güneydoğu', 12400, false],
  ['Kocaeli', 40.77, 29.94, 'Marmara', 17500, false],
  ['Konya', 37.87, 32.49, 'İç Anadolu', 15200, true],
  ['Kütahya', 39.42, 29.98, 'Ege', 13400, false],
  ['Malatya', 38.35, 38.31, 'Doğu Anadolu', 13800, false],
  ['Manisa', 38.62, 27.43, 'Ege', 15200, false],
  ['Mardin', 37.31, 40.73, 'Güneydoğu', 13400, false],
  ['Mersin', 36.81, 34.64, 'Akdeniz', 15800, true],
  ['Muğla', 37.21, 28.36, 'Ege', 17500, false],
  ['Muş', 38.74, 41.49, 'Doğu Anadolu', 12200, false],
  ['Nevşehir', 38.62, 34.71, 'İç Anadolu', 13600, false],
  ['Niğde', 37.97, 34.68, 'İç Anadolu', 12800, false],
  ['Ordu', 40.98, 37.88, 'Karadeniz', 13800, false],
  ['Osmaniye', 37.07, 36.25, 'Akdeniz', 13200, false],
  ['Rize', 41.02, 40.52, 'Karadeniz', 13800, false],
  ['Sakarya', 40.75, 30.4, 'Marmara', 15800, false],
  ['Samsun', 41.29, 36.33, 'Karadeniz', 15500, true],
  ['Siirt', 37.93, 41.94, 'Güneydoğu', 12400, false],
  ['Sinop', 42.02, 35.15, 'Karadeniz', 13400, false],
  ['Sivas', 39.75, 37.01, 'İç Anadolu', 13800, false],
  ['Şanlıurfa', 37.16, 38.79, 'Güneydoğu', 13800, true],
  ['Şırnak', 37.52, 42.46, 'Güneydoğu', 12400, false],
  ['Tekirdağ', 40.98, 27.51, 'Marmara', 15800, false],
  ['Tokat', 40.31, 36.55, 'Karadeniz', 13000, false],
  ['Trabzon', 41.0, 39.72, 'Karadeniz', 15200, true],
  ['Tunceli', 39.11, 39.55, 'Doğu Anadolu', 12400, false],
  ['Uşak', 38.68, 29.41, 'Ege', 13200, false],
  ['Van', 38.49, 43.38, 'Doğu Anadolu', 13400, true],
  ['Yalova', 40.65, 29.27, 'Marmara', 16200, false],
  ['Yozgat', 39.82, 34.81, 'İç Anadolu', 12600, false],
  ['Zonguldak', 41.46, 31.79, 'Karadeniz', 14000, false],
  ['KKTC', 35.19, 33.38, 'KKTC', 21000, true],
];

// Projection box (viewBox 0 0 960 440): lon 25.4..45.2, lat 34.6..42.4
const LON_MIN = 25.4;
const LON_MAX = 45.2;
const LAT_MIN = 34.6;
const LAT_MAX = 42.4;

export function projectGeo(lat, lon) {
  const x = 30 + ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * 900;
  const y = 26 + ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * 388;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

export const TR_PROVINCES = RAW_PROVINCES.map(([name, lat, lon, region, monthlyLivingTry, majorHub]) => {
  const pt = projectGeo(lat, lon);
  return {
    key: normalizeCityKey(name),
    name,
    lat,
    lon,
    region,
    monthlyLivingTry,
    majorHub,
    x: pt.x,
    y: pt.y,
  };
});

export const TR_PROVINCE_BY_KEY = new Map(TR_PROVINCES.map((p) => [p.key, p]));

// Extra aliases for YÖK Atlas city labels (e.g. KKTC-LEFKOŞA, KKTC-GAZİMAĞUSA, etc.)
export function resolveProvince(rawCity) {
  const s = String(rawCity || '').trim();
  if (!s) return null;
  const up = s.toLocaleUpperCase('tr');
  if (up.includes('KKTC') || up.includes('LEFKOŞA') || up.includes('GİRNE') || up.includes('GAZİMAĞUSA') || up.includes('GÜZELYURT') || up.includes('LEFKE')) {
    return TR_PROVINCE_BY_KEY.get('KKTC') || null;
  }
  const key = normalizeCityKey(s);
  if (TR_PROVINCE_BY_KEY.has(key)) return TR_PROVINCE_BY_KEY.get(key);
  if (key.includes('ISTANBUL')) return TR_PROVINCE_BY_KEY.get('ISTANBUL');
  if (key.includes('ANKARA')) return TR_PROVINCE_BY_KEY.get('ANKARA');
  if (key.includes('IZMIR')) return TR_PROVINCE_BY_KEY.get('IZMIR');
  if (key.includes('AFYON')) return TR_PROVINCE_BY_KEY.get('AFYONKARAHISAR');
  if (key.includes('MARAS')) return TR_PROVINCE_BY_KEY.get('KAHRAMANMARAS');
  if (key.includes('URFA')) return TR_PROVINCE_BY_KEY.get('SANLIURFA');
  if (key.includes('ANTEP')) return TR_PROVINCE_BY_KEY.get('GAZIANTEP');
  if (key.includes('ICEL')) return TR_PROVINCE_BY_KEY.get('MERSIN');
  return null;
}

function haversineKm(a, b) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLon * sinLon;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Computes distance, travel mode, annual round-trip travel estimate, and
 * home-vs-away living impact for a program relative to the student's Home City.
 */
export function computeHomeCityImpact(program, homeCityName) {
  const home = resolveProvince(homeCityName);
  const dest = resolveProvince(program?.city);
  if (!home || !dest) return null;

  if (home.key === dest.key) {
    const yearlySavedLow = Math.round(dest.monthlyLivingTry * 0.45 * 9);
    const yearlySavedHigh = Math.round(dest.monthlyLivingTry * 0.72 * 9);
    return {
      isHomeCity: true,
      homeName: home.name,
      destName: dest.name,
      roadKm: 0,
      isFlight: false,
      travelMode: 'Ev Şehri (Günlük Ulaşım)',
      annualTravelTry: 0,
      yearlySavedLow,
      yearlySavedHigh,
      summary: `Ev şehrinde (${home.name}) — aile yanında barınma ile yılda tahmini ${yearlySavedLow.toLocaleString('tr-TR')} – ${yearlySavedHigh.toLocaleString('tr-TR')} ₺ yurt/kira tasarrufu.`,
    };
  }

  const airKm = haversineKm(home, dest);
  const isKktc = dest.key === 'KKTC' || home.key === 'KKTC';
  const roadKm = Math.round(isKktc ? airKm : airKm * 1.24);
  const isFlight = isKktc || roadKm >= 650;
  const singleTripTry = isKktc
    ? 3200
    : isFlight
      ? Math.round(1800 + Math.min(1600, roadKm * 0.9))
      : Math.round(320 + roadKm * 1.35);
  // ~5 round trips per academic year (start/end, sömestr, 2 bayram, 1 ara ziyaret) = 10 single trips
  const annualTravelTry = Math.round((singleTripTry * 10) / 500) * 500;
  const annualDormExtraTry = Math.round(dest.monthlyLivingTry * 0.55 * 9);

  return {
    isHomeCity: false,
    homeName: home.name,
    destName: dest.name,
    roadKm,
    isFlight,
    travelMode: isKktc ? 'Uçak (KKTC)' : isFlight ? 'Uçak / Uzun Mesafe' : roadKm <= 260 ? 'YHT / Otobüs (Yakın)' : 'Otobüs / YHT',
    annualTravelTry,
    annualDormExtraTry,
    summary: `${home.name} → ${dest.name} (~${roadKm.toLocaleString('tr-TR')} km · ${isFlight ? 'uçak' : 'kara yolu'}): yılda ~5 gidiş-dönüş yol (~${annualTravelTry.toLocaleString('tr-TR')} ₺) + şehir dışı barınma farkı (~${annualDormExtraTry.toLocaleString('tr-TR')} ₺/yıl).`,
  };
}

export function renderHomeCityImpactBannerHtml(program, homeCityName, escapeHtml) {
  const imp = computeHomeCityImpact(program, homeCityName);
  if (!imp) return '';
  if (imp.isHomeCity) {
    return `<div class="home-city-impact is-home">
      <div class="hci-head">
        <span class="hci-badge is-home sf-inline-lbl">${SF_SYM.home} Ev Şehrinde · ${escapeHtml(imp.homeName)}</span>
        <strong class="tabular">~${Math.round(imp.yearlySavedLow / 1000)}K–${Math.round(imp.yearlySavedHigh / 1000)}K ₺/yıl avantaj</strong>
      </div>
      <div class="hci-text">${escapeHtml(imp.summary)}</div>
    </div>`;
  }
  return `<div class="home-city-impact is-away">
    <div class="hci-head">
      <span class="hci-badge is-away sf-inline-lbl">${imp.isFlight ? SF_SYM.plane : SF_SYM.bus} Şehir Dışı · ${escapeHtml(imp.homeName)} → ${escapeHtml(imp.destName)} (~${imp.roadKm.toLocaleString('tr-TR')} km)</span>
      <strong class="tabular">+~${imp.annualTravelTry.toLocaleString('tr-TR')} ₺/yıl yol</strong>
    </div>
    <div class="hci-text">${escapeHtml(imp.summary)}</div>
  </div>`;
}

// Clean, geographically accurate vector silhouettes projected in the exact same LON/LAT coordinate system
const ANATOLIA_GEO = [
  [41.45, 29.1], [41.18, 30.7], [41.55, 32.0], [42.02, 33.4], [42.05, 35.15],
  [41.42, 36.1], [41.15, 37.3], [40.98, 38.4], [41.02, 39.75], [41.18, 40.9],
  [41.52, 41.55], [41.45, 42.6], [41.05, 43.45], [40.1, 44.35], [39.65, 44.8],
  [39.0, 44.2], [38.0, 44.35], [37.2, 44.75], [37.1, 42.8], [37.15, 41.2],
  [36.75, 39.0], [36.8, 37.0], [36.05, 36.05], [36.65, 35.5], [36.65, 34.4],
  [36.1, 33.3], [36.1, 32.3], [36.85, 30.8], [36.2, 29.8], [36.6, 28.9],
  [36.7, 27.4], [37.4, 27.2], [38.2, 26.4], [38.7, 26.75], [39.5, 26.35],
  [40.1, 26.2], [40.42, 27.2], [40.42, 28.6], [40.75, 29.4], [41.02, 29.05],
];

const THRACE_GEO = [
  [41.98, 27.98], [41.95, 26.6], [41.65, 26.35], [40.7, 26.05],
  [40.15, 26.35], [40.55, 26.95], [40.98, 27.6], [41.0, 28.92], [41.28, 28.95],
];

const CYPRUS_GEO = [
  [35.68, 34.58], [35.35, 33.95], [35.33, 33.15], [35.15, 32.32],
  [34.68, 32.95], [34.95, 34.05],
];

function geoPolyToSvgPath(coords) {
  return (
    coords
      .map(([lat, lon], i) => {
        const { x, y } = projectGeo(lat, lon);
        return `${i === 0 ? 'M' : 'L'}${x} ${y}`;
      })
      .join(' ') + ' Z'
  );
}

const ANATOLIA_PATH = geoPolyToSvgPath(ANATOLIA_GEO);
const THRACE_PATH = geoPolyToSvgPath(THRACE_GEO);
const CYPRUS_PATH = geoPolyToSvgPath(CYPRUS_GEO);

function rankHeatColor(bestRank) {
  if (!Number.isFinite(bestRank) || bestRank <= 0) return '#94a3b8';
  if (bestRank <= 25000) return '#007aff';
  if (bestRank <= 100000) return '#5856d6';
  if (bestRank <= 300000) return '#0ea5e9';
  return '#34c759';
}

/**
 * Aggregates all matching YÖK Atlas programs by Turkish province.
 */
export function aggregateProgramsByProvince(atlas, { scoreType = 'ALL', dept = 'ALL' } = {}) {
  const byKey = new Map();
  const list = atlas?.programs || [];
  const pt = String(scoreType || 'ALL').toUpperCase();
  const deptNorm = String(dept || 'ALL');

  let totalMatched = 0;
  for (let i = 0; i < list.length; i += 1) {
    const p = list[i];
    if (pt !== 'ALL' && p.scoreType !== pt) continue;
    if (deptNorm !== 'ALL' && p.deptGroup !== deptNorm) continue;
    const prov = resolveProvince(p.city);
    if (!prov) continue;
    totalMatched += 1;

    let bucket = byKey.get(prov.key);
    if (!bucket) {
      bucket = {
        province: prov,
        count: 0,
        devletCount: 0,
        vakifCount: 0,
        bestRank: Infinity,
        ranks: [],
        topPrograms: [],
      };
      byKey.set(prov.key, bucket);
    }
    bucket.count += 1;
    const ut = String(p.universityType || p.uniType || '').toLocaleUpperCase('tr');
    if (ut === 'DEVLET') bucket.devletCount += 1;
    else bucket.vakifCount += 1;

    const r = Number(p.latestRank || p.rank2026);
    if (Number.isFinite(r) && r > 0) {
      if (r < bucket.bestRank) bucket.bestRank = r;
      bucket.ranks.push(r);
    }
    bucket.topPrograms.push(p);
  }

  for (const bucket of byKey.values()) {
    bucket.ranks.sort((a, b) => a - b);
    bucket.medianRank = bucket.ranks.length ? bucket.ranks[Math.floor(bucket.ranks.length / 2)] : null;
    if (!Number.isFinite(bucket.bestRank)) bucket.bestRank = null;
    bucket.topPrograms.sort((a, b) => (a.latestRank || a.rank2026 || 9e9) - (b.latestRank || b.rank2026 || 9e9));
    bucket.topPrograms = bucket.topPrograms.slice(0, 10);
  }

  return { byKey, totalMatched };
}

export function renderTurkeyRankMapViewHtml({
  atlas,
  scoreType = 'EA',
  dept = 'ALL',
  selectedCityKey = 'ISTANBUL',
  homeCity = '',
  savedCodes = new Set(),
  escapeHtml,
} = {}) {
  if (!atlas || !atlas.programs?.length) {
    return `<div class="panel empty-state">
      <h3>21.493 Programlık Türkiye Haritası Yükleniyor…</h3>
      <p class="muted">YÖK Atlas verisi hazır olduğunda 81 il sıralama haritası anında görünecektir.</p>
    </div>`;
  }

  // Build available popular department groups for this score type
  const pt = String(scoreType || 'ALL').toUpperCase();
  const deptCounts = new Map();
  for (const p of atlas.programs) {
    if (pt !== 'ALL' && p.scoreType !== pt) continue;
    const dg = p.deptGroup || p.department;
    if (!dg) continue;
    deptCounts.set(dg, (deptCounts.get(dg) || 0) + 1);
  }
  const topDepts = [...deptCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 80);

  const effectiveDept = dept !== 'ALL' && deptCounts.has(dept) ? dept : 'ALL';
  const { byKey, totalMatched } = aggregateProgramsByProvince(atlas, { scoreType: pt, dept: effectiveDept });
  const maxCityCount = Math.max(1, ...[...byKey.values()].map((b) => b.count));

  const sortedCities = [...byKey.values()].sort((a, b) => b.count - a.count || (a.bestRank || 9e9) - (b.bestRank || 9e9));
  const resolvedSelectedKey = byKey.has(selectedCityKey)
    ? selectedCityKey
    : sortedCities[0]?.province.key || 'ISTANBUL';
  const selectedBucket = byKey.get(resolvedSelectedKey) || null;
  const homeProv = resolveProvince(homeCity);
  const selProv = selectedBucket?.province || TR_PROVINCE_BY_KEY.get(resolvedSelectedKey);

  // Travel arc between Home City and Selected City
  let arcSvg = '';
  let arcDistanceLabel = '';
  if (homeProv && selProv && homeProv.key !== selProv.key) {
    const mx = ((homeProv.x + selProv.x) / 2).toFixed(1);
    const distPx = Math.hypot(selProv.x - homeProv.x, selProv.y - homeProv.y);
    const lift = Math.min(72, Math.max(18, distPx * 0.22));
    const my = (Math.min(homeProv.y, selProv.y) - lift).toFixed(1);
    const imp = computeHomeCityImpact({ city: selProv.name }, homeProv.name);
    arcDistanceLabel = imp ? `~${imp.roadKm.toLocaleString('tr-TR')} km` : '';
    arcSvg = `
      <path class="trmap-arc" d="M ${homeProv.x} ${homeProv.y} Q ${mx} ${my} ${selProv.x} ${selProv.y}" fill="none" />
      ${arcDistanceLabel ? `<text class="trmap-arc-lbl" x="${mx}" y="${Math.max(16, Number(my) + 4)}" text-anchor="middle">${escapeHtml(arcDistanceLabel)}</text>` : ''}
    `;
  }

  const scoreTypes = [
    { id: 'ALL', label: 'Tümü' },
    { id: 'EA', label: 'EA' },
    { id: 'SAY', label: 'SAY' },
    { id: 'SÖZ', label: 'SÖZ' },
    { id: 'DİL', label: 'DİL' },
    { id: 'TYT', label: 'TYT' },
  ];

  const homeImpact = selProv && homeProv ? computeHomeCityImpact({ city: selProv.name }, homeProv.name) : null;

  return `<section class="trmap-shell">
    <div class="panel trmap-card">
      <div class="trmap-header">
        <div>
          <div class="trmap-title-row">
            <h2>Türkiye Sıralama Haritası</h2>
            <span class="pill pill-accent tabular">${totalMatched.toLocaleString('tr-TR')} program · ${byKey.size} il</span>
          </div>
          <p class="trmap-sub">Bir şehre dokunarak o ildeki en iyi taban sıralamaları, programları ve ev şehrinden uzaklığını gör.</p>
        </div>
        <div class="trmap-controls">
          <div class="trmap-pt-bar" role="tablist" aria-label="Harita puan türü">
            ${scoreTypes
              .map(
                (st) =>
                  `<button type="button" class="trmap-pt-btn ${pt === st.id ? 'active' : ''}" data-trmap-pt="${st.id}">${st.label}</button>`,
              )
              .join('')}
          </div>
          <div class="trmap-select-row">
            <select class="select trmap-dept-select" id="trMapDeptSelect" aria-label="Bölüm seç">
              <option value="ALL" ${effectiveDept === 'ALL' ? 'selected' : ''}>Tüm Bölümler (${totalMatched.toLocaleString('tr-TR')})</option>
              ${topDepts
                .map(
                  ([dName, cnt]) =>
                    `<option value="${escapeHtml(dName)}" ${effectiveDept === dName ? 'selected' : ''}>${escapeHtml(dName)} (${cnt})</option>`,
                )
                .join('')}
            </select>
            <select class="select trmap-home-select" id="trMapHomeCitySelect" aria-label="Ev şehrim">
              <option value="">Ev Şehri Seç…</option>
              ${TR_PROVINCES.filter((p) => p.key !== 'KKTC')
                .map(
                  (p) =>
                    `<option value="${escapeHtml(p.name)}" ${homeProv?.key === p.key ? 'selected' : ''}>Ev: ${escapeHtml(p.name)}</option>`,
                )
                .join('')}
            </select>
          </div>
        </div>
      </div>

      <div class="trmap-stage">
        <svg class="trmap-svg" viewBox="0 0 960 440" role="img" aria-label="Türkiye 81 il YKS sıralama yoğunluk haritası">
          <defs>
            <linearGradient id="trLandGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f5f7fc" />
              <stop offset="100%" stop-color="#e8eef9" />
            </linearGradient>
            <filter id="trNodeGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0,122,255,0.28)" />
            </filter>
          </defs>

          <g class="trmap-land">
            <path d="${THRACE_PATH}" fill="url(#trLandGrad)" stroke="#c7d4ea" stroke-width="1.6" stroke-linejoin="round" />
            <path d="${ANATOLIA_PATH}" fill="url(#trLandGrad)" stroke="#c7d4ea" stroke-width="1.6" stroke-linejoin="round" />
            <path d="${CYPRUS_PATH}" fill="url(#trLandGrad)" stroke="#c7d4ea" stroke-width="1.4" stroke-linejoin="round" />
          </g>

          ${arcSvg}

          <g class="trmap-nodes">
            ${TR_PROVINCES.map((prov) => {
              const b = byKey.get(prov.key);
              const isSelected = prov.key === resolvedSelectedKey;
              const isHome = homeProv?.key === prov.key;
              if (!b) {
                return `<g class="trmap-node is-empty ${isHome ? 'is-home' : ''}" data-trmap-city="${prov.key}">
                  <circle cx="${prov.x}" cy="${prov.y}" r="${isHome ? 5.5 : 3}" fill="${isHome ? '#ff9500' : '#cbd5e1'}" />
                  ${isHome ? `<text class="trmap-lbl is-home" x="${prov.x}" y="${prov.y - 9}" text-anchor="middle">${escapeHtml(prov.name)} (Ev)</text>` : ''}
                </g>`;
              }
              const norm = Math.sqrt(b.count / maxCityCount);
              const r = (5.2 + norm * 11.5).toFixed(1);
              const color = rankHeatColor(b.bestRank);
              const showLabel = isSelected || isHome || prov.majorHub;
              return `<g class="trmap-node ${isSelected ? 'is-selected' : ''} ${isHome ? 'is-home' : ''}" data-trmap-city="${prov.key}" role="button" tabindex="0" aria-label="${escapeHtml(prov.name)}: ${b.count} program">
                ${isSelected ? `<circle class="trmap-pulse" cx="${prov.x}" cy="${prov.y}" r="${(Number(r) + 6).toFixed(1)}" fill="${color}" opacity="0.22" />` : ''}
                <circle cx="${prov.x}" cy="${prov.y}" r="${r}" fill="${color}" fill-opacity="${isSelected ? '1' : '0.84'}" stroke="${isHome ? '#ff9500' : '#ffffff'}" stroke-width="${isSelected ? '2.6' : isHome ? '2.2' : '1.4'}" ${isSelected ? 'filter="url(#trNodeGlow)"' : ''} />
                ${showLabel ? `<text class="trmap-lbl ${isSelected ? 'is-selected' : ''}" x="${prov.x}" y="${(prov.y - Number(r) - 4).toFixed(1)}" text-anchor="middle">${escapeHtml(prov.name)}${isHome ? ' · Ev' : ''}</text>` : ''}
              </g>`;
            }).join('')}
          </g>
        </svg>

        <div class="trmap-legend">
          <span><i style="background:#007aff"></i>İlk 25K</span>
          <span><i style="background:#5856d6"></i>25K–100K</span>
          <span><i style="background:#0ea5e9"></i>100K–300K</span>
          <span><i style="background:#34c759"></i>300K+</span>
          <span><i style="background:#ff9500"></i>Ev Şehri</span>
        </div>
      </div>

      <div class="trmap-quick-cities" aria-label="En yoğun şehirler">
        ${sortedCities
          .slice(0, 16)
          .map(
            (b) => `<button type="button" class="trmap-city-chip ${b.province.key === resolvedSelectedKey ? 'active' : ''}" data-trmap-city="${b.province.key}">
              <span class="sf-inline-lbl">${homeProv?.key === b.province.key ? SF_SYM.home : ''}${escapeHtml(b.province.name)}</span>
              <strong class="tabular">${b.count}</strong>
            </button>`,
          )
          .join('')}
      </div>
    </div>

    ${
      selectedBucket
        ? `<div class="panel trmap-detail-card">
            <div class="trmap-detail-head">
              <div>
                <div class="trmap-detail-title">
                  <h3>${escapeHtml(selectedBucket.province.name)}</h3>
                  <span class="pill pill-accent">${escapeHtml(selectedBucket.province.region)}</span>
                  <span class="pill tabular">${selectedBucket.count} program · ${selectedBucket.devletCount} Devlet · ${selectedBucket.vakifCount} Vakıf</span>
                </div>
                <div class="trmap-detail-kpis tabular">
                  <span>En İyi Taban: <strong>${selectedBucket.bestRank ? `#${selectedBucket.bestRank.toLocaleString('tr-TR')}` : '—'}</strong></span>
                  <span>Medyan Sıra: <strong>${selectedBucket.medianRank ? `#${selectedBucket.medianRank.toLocaleString('tr-TR')}` : '—'}</strong></span>
                  <span>Aylık Öğrenci Yaşam: <strong>~${selectedBucket.province.monthlyLivingTry.toLocaleString('tr-TR')} ₺</strong></span>
                </div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="trMapOpenInAtlasBtn" data-trmap-open-city="${escapeHtml(selectedBucket.province.name)}" data-trmap-open-pt="${escapeHtml(pt)}" data-trmap-open-dept="${escapeHtml(effectiveDept)}">
                Atlas’ta Tümünü Gör →
              </button>
            </div>

            ${homeImpact ? renderHomeCityImpactBannerHtml({ city: selectedBucket.province.name }, homeProv.name, escapeHtml) : ''}

            <div class="trmap-prog-list">
              ${selectedBucket.topPrograms
                .map((p) => {
                  const isSaved = savedCodes.has(p.code);
                  return `<div class="trmap-prog-row" data-trmap-open-code="${escapeHtml(p.code)}">
                    <div class="trmap-prog-main">
                      <strong>${escapeHtml(p.department)}</strong>
                      <span class="muted">${escapeHtml(p.university)} · ${escapeHtml(p.scoreType)}${p.scholarship ? ` · ${escapeHtml(p.scholarship)}` : ''}</span>
                    </div>
                    <div class="trmap-prog-right tabular">
                      <span class="trmap-prog-rank">${(p.latestRank || p.rank2026) ? `#${(p.latestRank || p.rank2026).toLocaleString('tr-TR')}` : 'Yeni'}</span>
                      <button type="button" class="btn btn-sm ${isSaved ? 'btn-soft' : 'btn-primary'}" data-trmap-add-code="${escapeHtml(p.code)}" ${isSaved ? 'disabled' : ''}>
                        ${isSaved ? '✓ Listede' : '+ Ekle'}
                      </button>
                    </div>
                  </div>`;
                })
                .join('')}
            </div>
          </div>`
        : ''
    }
  </section>`;
}
