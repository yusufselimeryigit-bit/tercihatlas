import { SF_SYM } from './sf-symbols.js?v=176';

/**
 * TercihAtlas — v107 Kampüs Konumu, Resmi Üniversite Yurt Tarifeleri & Gerçek Aylık Öğrenci Yaşam Maliyeti
 * 2025–2026 / 2026–2027 resmi üniversite yurt sayfaları, KYK Tip 1–6 tarifeleri,
 * İETT/EGO/İzmirim öğrenci abonmanları ve yemekhane verileriyle hazırlanmıştır.
 */

import { getUolpGuideForProgram } from './uolp-tuition-guide.js?v=235';
import { applyTuitionVerification, getVerifiedAnnualTry, getKnownAdditionalFee, isJointDegree } from './tuition-2026.js?v=35';

function foldTr(s) {
  return String(s || '')
    .toLocaleLowerCase('tr')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/\s+/g, ' ')
    .trim();
}

const fmtTl = (v) => {
  if (!Number.isFinite(Number(v))) return '—';
  const n = Math.round(Number(v));
  if (n === 0) return '0 ₺';
  return `${n.toLocaleString('tr-TR')} ₺`;
};

const fmtTlCompact = (v) => {
  if (!Number.isFinite(Number(v))) return '—';
  const n = Math.round(Number(v));
  if (n === 0) return '0 ₺';
  if (n >= 1000000) return `${(n / 1000000).toFixed(2).replace('.', ',')}M ₺`;
  return `${n.toLocaleString('tr-TR')} ₺`;
};

// Resmi 2026–2027 KYK Yurt Tarifeleri (GSB Aylık)
export const KYK_OFFICIAL_TIERS = [
  { label: 'KYK Tip 1 (6–8 kişilik)', monthly: 750, note: 'En ekonomik devlet yurdu' },
  { label: 'KYK Tip 2–3 (4–6 kişilik)', monthly: 850, note: 'Standart devlet yurdu' },
  { label: 'KYK Tip 4 (3–4 kişilik)', monthly: 1050, note: 'Orta konfor' },
  { label: 'KYK Tip 5 (2–3 kişilik)', monthly: 1150, note: 'Yüksek konfor' },
  { label: 'KYK Tip 6 (1–3 kişilik banyolu)', monthly: 1250, note: 'En yeni tip KYK' },
];

// Şehir bazlı 2026–2027 aylık gerçekçi öğrenci yaşam profilleri (TL/ay)
const CITY_LIVING_PROFILES = {
  istanbul: {
    tier: 'Metropol (En Yüksek)',
    transitLabel: 'İETT Öğrenci Mavi Kart (2026)',
    transitMonthly: 653,
    privateDormMonthly: 23500,
    privateDormRange: '16.500 – 34.000 ₺/ay',
    sharedRentMonthly: 21500,
    sharedRentRange: '15.000 – 28.000 ₺/ay (oda + fatura)',
    foodHomeMonthly: 5500,
    foodAwayStateMonthly: 10500,
    foodAwayVakifMonthly: 13500,
    socialMonthly: 4200,
    cafeteriaState: '70–90 ₺/öğün',
    cafeteriaVakif: '250–290 ₺/öğün',
    livingNote: 'İstanbul\'da barınma ve özel yurt gideri Türkiye ortalamasının ~%45–60 üzerindedir; aile evinde kalmak 4 yılda 1M+ ₺ avantaj sağlar.',
  },
  ankara: {
    tier: 'Büyükşehir (Dengeli Öğrenci Şehri)',
    transitLabel: 'EGO Sınırsız Öğrenci Abonman (2026)',
    transitMonthly: 650,
    privateDormMonthly: 16500,
    privateDormRange: '12.000 – 24.000 ₺/ay',
    sharedRentMonthly: 14500,
    sharedRentRange: '10.500 – 19.500 ₺/ay (oda + fatura)',
    foodHomeMonthly: 4800,
    foodAwayStateMonthly: 8800,
    foodAwayVakifMonthly: 11500,
    socialMonthly: 3400,
    cafeteriaState: '50–75 ₺/öğün',
    cafeteriaVakif: '230–265 ₺/öğün',
    livingNote: 'Ankara metro/Ankaray ağı, EGO sınırsız abonmanı ve güçlü kampüs yemekhaneleriyle büyükşehirler arasında fiyat/performans lideridir.',
  },
  izmir: {
    tier: 'Büyükşehir (Sahil & Kampüs)',
    transitLabel: 'Genç İzmirim Kart (17,50 ₺ / abonman)',
    transitMonthly: 620,
    privateDormMonthly: 17000,
    privateDormRange: '12.500 – 25.000 ₺/ay',
    sharedRentMonthly: 15500,
    sharedRentRange: '11.000 – 21.000 ₺/ay (oda + fatura)',
    foodHomeMonthly: 4800,
    foodAwayStateMonthly: 9000,
    foodAwayVakifMonthly: 11800,
    socialMonthly: 3600,
    cafeteriaState: '50–70 ₺/öğün',
    cafeteriaVakif: '235–270 ₺/öğün',
    livingNote: 'Bornova, Buca ve Balçova öğrenci yoğunluğu yüksektir; metro/İZBAN hattı üstünde ulaşım rahattır.',
  },
  eskisehir: {
    tier: 'Öğrenci Başkenti (Ekonomik)',
    transitLabel: 'EsKart Öğrenci Tramvay/Otobüs',
    transitMonthly: 420,
    privateDormMonthly: 12500,
    privateDormRange: '9.500 – 17.500 ₺/ay',
    sharedRentMonthly: 11000,
    sharedRentRange: '8.000 – 14.500 ₺/ay (oda + fatura)',
    foodHomeMonthly: 4200,
    foodAwayStateMonthly: 7600,
    foodAwayVakifMonthly: 9500,
    socialMonthly: 2900,
    cafeteriaState: '40–55 ₺/öğün',
    cafeteriaVakif: '180–220 ₺/öğün',
    livingNote: 'Yürüme + tramvay mesafeleri, uygun kiralar ve yüksek öğrenci yaşam kalitesiyle Türkiye\'nin en ekonomik üst düzey öğrenci şehridir.',
  },
  antalya: {
    tier: 'Turizm Büyükşehir',
    transitLabel: 'AntalyaKart Öğrenci',
    transitMonthly: 520,
    privateDormMonthly: 15500,
    privateDormRange: '11.500 – 22.000 ₺/ay',
    sharedRentMonthly: 14500,
    sharedRentRange: '10.500 – 19.500 ₺/ay (oda + fatura)',
    foodHomeMonthly: 4600,
    foodAwayStateMonthly: 8600,
    foodAwayVakifMonthly: 11000,
    socialMonthly: 3400,
    cafeteriaState: '45–60 ₺/öğün',
    cafeteriaVakif: '220–260 ₺/öğün',
    livingNote: 'Konyaaltı/Kültür mahallesi kampüse yakındır; yaz sezonunda kira baskısı nedeniyle erken ev/yurt anlaşması kritiktir.',
  },
  bursa: {
    tier: 'Büyükşehir (Marmara)',
    transitLabel: 'BursaKart Öğrenci Abonman',
    transitMonthly: 500,
    privateDormMonthly: 13500,
    privateDormRange: '10.000 – 19.000 ₺/ay',
    sharedRentMonthly: 12000,
    sharedRentRange: '8.500 – 16.000 ₺/ay (oda + fatura)',
    foodHomeMonthly: 4300,
    foodAwayStateMonthly: 7900,
    foodAwayVakifMonthly: 10000,
    socialMonthly: 3000,
    cafeteriaState: '45–60 ₺/öğün',
    cafeteriaVakif: '200–240 ₺/öğün',
    livingNote: 'Görükle öğrenci yerleşimi BursaRay ile doğrudan kampüse bağlanır; İstanbul\'a feribot/otobüsle ~2 saat mesafededir.',
  },
  kktc: {
    tier: 'KKTC (Ada · Uçak + Döviz Etkisi)',
    transitLabel: 'Kampüs Ring / Minibüs',
    transitMonthly: 900,
    privateDormMonthly: 18500,
    privateDormRange: '13.000 – 27.000 ₺/ay (dönemlik USD/TL)',
    sharedRentMonthly: 17500,
    sharedRentRange: '12.500 – 24.000 ₺/ay (elektrik/su yüksek)',
    foodHomeMonthly: 6500,
    foodAwayStateMonthly: 11500,
    foodAwayVakifMonthly: 13000,
    socialMonthly: 4000,
    cafeteriaState: '140–200 ₺/öğün',
    cafeteriaVakif: '200–280 ₺/öğün',
    livingNote: 'KKTC\'de elektrik/su faturaları, market fiyatları ve yılda 4–6 kez Türkiye uçak bileti (~18.000–30.000 ₺/yıl) mutlaka bütçeye eklenmelidir. KKTC KYK yurdu 1.600 ₺/ay.',
    isKktc: true,
  },
  anadolu: {
    tier: 'Anadolu Şehirleri (Ekonomik)',
    transitLabel: 'Şehir İçi Öğrenci Kartı',
    transitMonthly: 420,
    privateDormMonthly: 11800,
    privateDormRange: '8.500 – 16.500 ₺/ay',
    sharedRentMonthly: 10200,
    sharedRentRange: '7.500 – 14.000 ₺/ay (oda + fatura)',
    foodHomeMonthly: 4000,
    foodAwayStateMonthly: 7200,
    foodAwayVakifMonthly: 9200,
    socialMonthly: 2700,
    cafeteriaState: '36–55 ₺/öğün',
    cafeteriaVakif: '180–220 ₺/öğün',
    livingNote: 'İstanbul ve Ankara\'ya kıyasla barınma ve günlük yaşam maliyetleri %35–50 daha düşüktür.',
  },
};

// Resmi üniversite kampüs lokasyonu + 2025–2026 / 2026–2027 yurt tarifeleri veritabanı
const UNIVERSITY_CAMPUS_DB = [
  {
    match: ['koc universitesi'],
    campusName: 'Rumelifeneri Kampüsü (Sarıyer)',
    locationTier: 'Şehir Dışı Kampüs',
    locationTone: 'amber',
    commute: 'Hacıosman Metro (M2) + 150/ring otobüsü (~25–35 dk). Şehir merkezinden uzak olduğu için kampüs içi yurt yaşamı çok yaygındır.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Resmi (KDV Dahil · Yıllık)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 272000, // 2 kişilik bazalı standart
    minAnnualDorm: 188500,
    maxAnnualDorm: 610000,
    mealsIncluded: 'Yemek hariç (kampüs yemekhane & kafeler ayrı ücretli)',
    deposit: 'Yıllık kayıt alınır (Güz+Bahar tek paket)',
    scholarshipPerk: 'Tam Burslu / Anadolu Bursiyerleri programlarında İstanbul dışından gelen öğrencilere ücretsiz yurt ve aylık cep harçlığı destekleri verilir.',
    officialUrl: 'https://dorms.ku.edu.tr',
    rooms: [
      { type: '5 Kişilik Ranzalı Oda', price: '188.500 ₺ / yıl', annual: 188500 },
      { type: '2 veya 3 Kişilik Ranzalı', price: '198.500 ₺ / yıl', annual: 198500 },
      { type: '4 Kişilik Bazalı (Standart / S Yurdu)', price: '201.000 – 259.000 ₺ / yıl', annual: 201000 },
      { type: '3 Kişilik Bazalı (Ortak / Banyolu)', price: '228.000 – 352.500 ₺ / yıl', annual: 228000 },
      { type: '2 Kişilik Bazalı (Ortak / Banyolu)', price: '272.000 – 398.000 ₺ / yıl', annual: 272000 },
      { type: 'Tek Kişilik Bazalı (Ortak / Banyolu)', price: '372.000 – 513.000 ₺ / yıl', annual: 372000 },
      { type: 'Henry Ford Binası Banyolu (3 / 2 / 1 Kişilik)', price: '424.000 / 505.500 / 610.000 ₺ / yıl', annual: 505500 },
    ],
  },
  {
    match: ['sabanci universitesi'],
    campusName: 'Tuzla Kampüsü (Orta Mahalle)',
    locationTier: 'Şehir Dışı Kampüs',
    locationTone: 'amber',
    commute: 'Kadıköy / 4. Levent / Pendik kampüs servisleri (~45–75 dk). Öğrencilerin büyük çoğunluğu kampüs içi yurtlarda kalır.',
    hasOwnDorm: true,
    dormYear: '2025–2026 Resmi (KDV Dahil · Yıllık 2 Dönem)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 282000,
    minAnnualDorm: 226000,
    maxAnnualDorm: 282000,
    mealsIncluded: 'Yemek hariç (kampüs yemekhane & mutfak ortak alanları mevcut)',
    deposit: 'Dönemlik ödeme (Güz + Bahar ayrı tahsil edilir; 2026–2027 enflasyon güncellemesi uygulanır)',
    scholarshipPerk: 'YKS derece burslarında (Tam Burslu / Sakıp Sabancı) 2 kişilik ücretsiz yurt + 9 ay nakit cep harçlığı sağlanır.',
    officialUrl: 'https://www.sabanciuniv.edu/tr/yurtlar',
    rooms: [
      { type: '4 Kişilik Oda (Kişi Başı)', price: '113.000 ₺ / dönem (~226.000 ₺ / yıl)', annual: 226000 },
      { type: '2 Kişilik Oda (Kişi Başı)', price: '141.000 ₺ / dönem (~282.000 ₺ / yıl)', annual: 282000 },
    ],
  },
  {
    match: ['bilkent', 'ihsan dogramaci bilkent'],
    campusName: 'Bilkent Merkez & Doğu Kampüsü (Çankaya)',
    locationTier: 'Yarı Merkez · Kampüs',
    locationTone: 'blue',
    commute: 'Ücretsiz Bilkent ringleri (Tunus / Sıhhiye / Bilkent Metro ~15–25 dk). Ankara\'nın en düzenli kampüs içi yurt sistemidir.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Güz Resmi (%10 KDV Dahil)',
    dormPeriod: 'semester',
    defaultAnnualDorm: 205600, // 2 kişilik standart x2 dönem
    minAnnualDorm: 99600,
    maxAnnualDorm: 205600,
    mealsIncluded: 'Yemek hariç (yurt mutfakları + çok uygun kampüs yemekhanesi mevcut)',
    deposit: 'Yarıyıllık ödenir; Bahar dönemi Ocak ayında güncellenir (yıllık tutar 2 dönem tahmini)',
    scholarshipPerk: 'Kapsamlı Burs (ilk derece dilimi) kazananlara 2 kişilik standart odada ücretsiz yurt + aylık nakit destek verilir.',
    officialUrl: 'https://w3.bilkent.edu.tr/www/yurt-ucretleri/',
    rooms: [
      { type: '4 Kişilik Oda (Doğu / Merkez)', price: '49.800 – 51.600 ₺ / dönem (~100K–103K ₺/yıl)', annual: 103200 },
      { type: '3 Kişilik Oda (Doğu / Merkez)', price: '72.500 – 75.800 ₺ / dönem (~145K–152K ₺/yıl)', annual: 151600 },
      { type: '2 Kişilik Ranzalı (Doğu / Merkez)', price: '87.500 – 89.300 ₺ / dönem (~175K–179K ₺/yıl)', annual: 178600 },
      { type: '2 Kişilik Standart (Doğu / Merkez)', price: '99.700 – 102.800 ₺ / dönem (~199K–206K ₺/yıl)', annual: 205600 },
    ],
  },
  {
    match: ['ozyegin universitesi'],
    campusName: 'Çekmeköy Kampüsü (Nişantepe)',
    locationTier: 'Şehir Dışı Kampüs',
    locationTone: 'amber',
    commute: 'M5 Çekmeköy Metro + kampüs ringi (~20 dk) veya Altunizade / Kadıköy / Beşiktaş servisleri.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Resmi (Yıllık Güz+Bahar)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 265000,
    minAnnualDorm: 137900,
    maxAnnualDorm: 480000,
    mealsIncluded: 'Yemek hariç (ortak mutfak + yemekhane ayrı)',
    deposit: 'İade edilebilir güvenlik depozitosu (~15.000 ₺)',
    scholarshipPerk: 'İlk derece tam burslulara İstanbul dışından gelme şartıyla ücretsiz yurt ve yemek destek paketleri sunulur.',
    officialUrl: 'https://www.ozyegin.edu.tr/tr/yurtlar',
    rooms: [
      { type: '4 Kişilik Ranzalı Oda', price: '137.900 ₺ / yıl', annual: 137900 },
      { type: 'Standart 2–3 Kişilik / Süit Odalar', price: '220.000 – 340.000 ₺ / yıl', annual: 265000 },
      { type: 'Tek Kişilik Stüdyo / Mutfaklı Oda', price: '480.000 ₺ / yıl\'a kadar', annual: 480000 },
    ],
  },
  {
    match: ['tobb ekonomi ve teknoloji', 'tobb etu'],
    campusName: 'Söğütözü Kampüsü (Çankaya)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'Söğütözü Metro (M2) yürüme mesafesi (~10 dk) · Ankara merkezi iş ve ulaşım aksının tam üstünde.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Resmi (3 Dönem Sistemi!)',
    dormPeriod: 'trimester',
    defaultAnnualDorm: 475000, // Güz 160 + Bahar 160 + Yaz 155
    minAnnualDorm: 320000,
    maxAnnualDorm: 475000,
    mealsIncluded: 'Yemek hariç (Konukevi içinde restoran/mutfak imkanı)',
    deposit: 'TOBB ETÜ 3 dönemli (Güz+Bahar+Yaz) eğitim verir; ortak eğitim döneminde kampüste olunmayan dönem ödenmez.',
    scholarshipPerk: 'YKS ilk derece burslarında ücretsiz konukevi ve nakit cep harçlığı desteği sağlanır.',
    officialUrl: 'https://www.etu.edu.tr/tr/ogrenci-konukevi',
    rooms: [
      { type: '2 Kişilik Konukevi — Güz Dönemi', price: '160.000 ₺ / dönem', annual: 160000 },
      { type: '2 Kişilik Konukevi — Bahar Dönemi', price: '160.000 ₺ / dönem', annual: 160000 },
      { type: '2 Kişilik Konukevi — Yaz Dönemi', price: '155.000 ₺ / dönem (3 dönem toplam 475.000 ₺)', annual: 475000 },
    ],
  },
  {
    match: ['yeditepe universitesi'],
    campusName: '26 Ağustos Yerleşimi (Kayışdağı / Ataşehir)',
    locationTier: 'Yarı Merkez · Kampüs',
    locationTone: 'blue',
    commute: 'M8 Bostancı–Dudullu Metro + ring / 19F İETT (~20–30 dk Kadıköy/Bostancı).',
    hasOwnDorm: true,
    dormYear: '2025–2026 / 2026–2027 Referans (Yıllık)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 210000,
    minAnnualDorm: 85000,
    maxAnnualDorm: 310000,
    mealsIncluded: 'Yemek hariç (kampüs yemekhanesi & sosyal tesisler ayrı)',
    deposit: '500 USD karşılığı TL güvence bedeli',
    scholarshipPerk: 'Dereceyle tam burslu yerleşen öğrencilere yurt bursu kontenjanı tanınır.',
    officialUrl: 'https://www.yeditepe.edu.tr/tr/kampuste-yasam/yurtlar',
    rooms: [
      { type: 'Çok Kişilik Standart Odalar', price: '~85.000 – 160.000 ₺ / yıl', annual: 120000 },
      { type: 'Çift Kişilik Banyolu Oda', price: '~185.000 – 240.000 ₺ / yıl', annual: 210000 },
      { type: 'Tek Kişilik Özel Oda', price: '~260.000 – 310.000 ₺ / yıl', annual: 285000 },
    ],
  },
  {
    match: ['kadir has universitesi'],
    campusName: 'Cibali Kampüsü (Haliç / Fatih)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'T5 Cibali Tramvayı tam kapıda · Haliç Metro (M2) ve Eminönü\'ne 10 dk yürüme.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Resmi (Yıllık)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 320000,
    minAnnualDorm: 297000,
    maxAnnualDorm: 355000,
    mealsIncluded: 'Yemek hariç (merkezi konumda kampüs ve çevre imkanları geniş)',
    deposit: 'Kayıt döneminde ayrı depozito',
    scholarshipPerk: 'YKS derece burslarında konaklama desteği kontenjanı mevcuttur.',
    officialUrl: 'https://www.khas.edu.tr',
    rooms: [
      { type: '3 Kişilik Oda', price: '297.000 ₺ / yıl', annual: 297000 },
      { type: '2 Kişilik Oda', price: '320.000 ₺ / yıl', annual: 320000 },
      { type: '1 Kişilik Oda', price: '355.000 ₺ / yıl', annual: 355000 },
    ],
  },
  {
    match: ['medipol universitesi'],
    campusName: 'Kavacık Güney & Kuzey Kampüsleri (Beykoz)',
    locationTier: 'Yarı Merkez · Kampüs',
    locationTone: 'blue',
    commute: 'FSM Köprüsü Kavacık çıkışı · Ümraniye, Kadıköy ve 4. Levent\'ten direkt İETT / servis.',
    hasOwnDorm: true,
    dormYear: '2025–2026 / 2026–2027 TESA Vakfı (Kahvaltı Dahil)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 335000,
    minAnnualDorm: 282000,
    maxAnnualDorm: 462000,
    mealsIncluded: 'Sabah kahvaltısı yurt ücretine dahil',
    deposit: '10.000 ₺ iade edilebilir depozito',
    scholarshipPerk: 'İlk derece tam burslulara ücretsiz yurt desteği sağlanır.',
    officialUrl: 'https://www.medipol.edu.tr/kampuste-yasam/yurtlar',
    rooms: [
      { type: '4 Kişilik Oda (Kahvaltı Dahil)', price: '300.000 – 310.000 ₺ / yıl', annual: 305000 },
      { type: '3 Kişilik Oda (Kahvaltı Dahil)', price: '~335.000 ₺ / yıl', annual: 335000 },
      { type: '2 veya 1 Kişilik Oda (Kahvaltı Dahil)', price: '282.000 – 462.000 ₺ / yıl', annual: 390000 },
    ],
  },
  {
    match: ['acibadem'],
    campusName: 'Kerem Aydınlar Kampüsü (Ataşehir)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'M8 İçerenköy / Küçükbakkalköy Metro hattına yakın · Ataşehir merkezi iş bölgesinde.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Resmi (Yıllık)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 384000,
    minAnnualDorm: 312000,
    maxAnnualDorm: 558000,
    mealsIncluded: 'Daire konsepti (ortak mutfaklı; yemek hariç)',
    deposit: 'Kayıt esnasında iade edilebilir depozito',
    scholarshipPerk: 'YKS derece burslularına ücretsiz yurt önceliği tanınır.',
    officialUrl: 'https://www.acibadem.edu.tr',
    rooms: [
      { type: '4 Kişilik Oda', price: '312.000 ₺ / yıl', annual: 312000 },
      { type: '2 Kişilik Daire Odası', price: '348.000 – 420.000 ₺ / yıl', annual: 384000 },
      { type: 'Tek Kişilik Daire Odası', price: '456.000 – 558.000 ₺ / yıl', annual: 500000 },
    ],
  },
  {
    match: ['isik universitesi'],
    campusName: 'Şile Kampüsü (Yurtlu) & Maslak Kampüsü',
    locationTier: 'Şehir Dışı Kampüs',
    locationTone: 'amber',
    commute: 'Şile kampüsü doğa içinde tam kampüs yaşamı sunar; İstanbul merkezine üniversite servisleri (~60 dk) çalışır.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Resmi (Yıllık Peşin / Yemekli Paket)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 153000,
    minAnnualDorm: 101000,
    maxAnnualDorm: 519000,
    mealsIncluded: 'Yalnız konaklama veya Yemek Dahil paket seçeneği var',
    deposit: 'Kayıt depozitosu ayrı',
    scholarshipPerk: 'Yüksek sıralamalı tam burslu öğrencilere yurt indirimi / bursu verilir.',
    officialUrl: 'https://www.isikun.edu.tr/kampuste-yasam/yurtlar',
    rooms: [
      { type: '3 Kişilik Ranzalı / Standart (Yalnız Konaklama)', price: '101.000 – 153.000 ₺ / yıl', annual: 135000 },
      { type: '1 Kişilik Balkonlu/Banyolu (Yalnız Konaklama)', price: '291.000 – 325.000 ₺ / yıl', annual: 308000 },
      { type: '1 Kişilik Lüks + Yemekli Paket (Taksitli)', price: '460.000 – 519.000 ₺ / yıl', annual: 485000 },
    ],
  },
  {
    match: ['yasar universitesi'],
    campusName: 'Selçuk Yaşar Kampüsü (Bornova / İzmir)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'İzmir Metro Bölge & Sanayi istasyonlarına yürüme mesafesi · Bornova merkezde.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Resmi (KDV & 7 Gün Kahvaltı Dahil)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 272500,
    minAnnualDorm: 236000,
    maxAnnualDorm: 272500,
    mealsIncluded: 'Haftanın 7 günü sabah kahvaltısı dahil',
    deposit: '30.500 ₺ iade edilebilir depozito',
    scholarshipPerk: 'Derece burslularına ücretsiz yurt imkânı sunulabilir.',
    officialUrl: 'https://yurt.yasar.edu.tr',
    rooms: [
      { type: '3 Kişilik Oda (Kahvaltı Dahil)', price: '236.000 ₺ / yıl', annual: 236000 },
      { type: '2 Kişilik Oda (Kahvaltı Dahil)', price: '272.500 ₺ / yıl', annual: 272500 },
    ],
  },
  {
    match: ['cankaya universitesi'],
    campusName: 'Merkez Kampüs (Eskişehir Yolu 29. km) & Balgat',
    locationTier: 'Şehir Dışı Kampüs',
    locationTone: 'amber',
    commute: 'Kızılay / Koru Metro / Balgat\'tan düzenli üniversite servisleri (~30–40 dk).',
    hasOwnDorm: true,
    dormYear: '2025–2026 Resmi (KDV & 7 Gün Kahvaltı Dahil)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 184358,
    minAnnualDorm: 165922,
    maxAnnualDorm: 289701,
    mealsIncluded: 'Hafta sonları dahil sabah kahvaltısı fiyata dahil',
    deposit: 'Peşin ödemede ~%10 indirim uygulanır + depozito',
    scholarshipPerk: 'YKS derece burslarında yurt indirimi sağlanır.',
    officialUrl: 'https://www.cankaya.edu.tr',
    rooms: [
      { type: '3 Kişilik Oda (Peşin / Taksitli)', price: '165.922 ₺ / 184.358 ₺ (yıl)', annual: 175000 },
      { type: '1 Kişilik Oda (Peşin / Taksitli)', price: '260.731 ₺ / 289.701 ₺ (yıl)', annual: 275000 },
    ],
  },
  {
    match: ['bahcesehir universitesi'],
    campusName: 'Beşiktaş Güney / Kuzey & Future (Kemerburgaz)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'Beşiktaş vapur iskelesinin tam yanında (İİBF/İşletme Beşiktaş & Galata; hazırlık Future kampüsünde).',
    hasOwnDorm: false,
    dormYear: '2026–2027 Anlaşmalı / Partner Apartlar',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 282000, // 31.350 x 9 ay
    minAnnualDorm: 240000,
    maxAnnualDorm: 450000,
    mealsIncluded: 'Partner apartlar (BAU Ortaköy Aparts / UniHall / Republika) çoğunlukla yemeksiz mutfaklıdır',
    deposit: 'Anlaşmalı işletme sözleşmesine göre değişir',
    scholarshipPerk: 'Kendi kampüs yurdu yoktur; Beşiktaş/Ortaköy partner apartlarında BAU öğrenci indirimi uygulanır.',
    officialUrl: 'https://bau.edu.tr',
    rooms: [
      { type: 'BAU Ortaköy Aparts (3 Kişilik Başlangıç)', price: '~31.350 ₺ / ay (~282.000 ₺ / 9 ay)', annual: 282000 },
      { type: 'Beşiktaş / Ortaköy Partner Özel Yurtlar (1–2 Kişilik)', price: '~35.000 – 50.000 ₺ / ay', annual: 380000 },
    ],
  },
  {
    match: ['istanbul bilgi universitesi'],
    campusName: 'Santralistanbul (Eyüpsultan) & Kuştepe / Dolapdere',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'T5 Tramvay + M7 Alibeyköy / Mecidiyeköy ücretsiz ring servisleri (~15 dk).',
    hasOwnDorm: false,
    dormYear: '2026–2027 Anlaşmalı Çevre Yurtları',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 185000,
    minAnnualDorm: 135000,
    maxAnnualDorm: 360000,
    mealsIncluded: 'Kendi kampüs yurdu yok; Eyüpsultan/Kağıthane/Şişli anlaşmalı yurtları (Konforist vb.) kullanılır.',
    deposit: 'Özel yurt sözleşmesine göre',
    scholarshipPerk: 'Anlaşmalı çevre yurtlarında Bilgi öğrencilerine dönemsel indirim anlaşmaları bulunur.',
    officialUrl: 'https://www.bilgi.edu.tr',
    rooms: [
      { type: 'Eyüp / Kağıthane Anlaşmalı Yurt (3–4 Kişilik)', price: '~15.000 – 20.000 ₺ / ay (~150K–180K ₺/9 ay)', annual: 165000 },
      { type: 'Şişli / Santral Özel Rezidans (1–2 Kişilik)', price: '~24.000 – 38.000 ₺ / ay', annual: 270000 },
    ],
  },
  {
    match: ['mef universitesi'],
    campusName: 'Maslak Kampüsü (Sarıyer)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'M2 İTÜ-Ayazağa Metro istasyonuna 3 dk yürüme · İstanbul finans/iş merkezinin tam göbeğinde.',
    hasOwnDorm: false,
    dormYear: '2026–2027 Anlaşmalı Maslak Rezidans/Yurtları',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 250000,
    minAnnualDorm: 190000,
    maxAnnualDorm: 420000,
    mealsIncluded: 'Kendi kampüs yurdu yok; Republika Maslak, MyDome ve Academia Residence ile anlaşmalı.',
    deposit: 'Anlaşmalı işletme politikasına göre',
    scholarshipPerk: 'Maslak\'taki anlaşmalı yurtlarda MEF öğrencilerine özel indirim tanımlanır.',
    officialUrl: 'https://www.mef.edu.tr',
    rooms: [
      { type: 'Maslak / Ayazağa Anlaşmalı Yurt (2–3 Kişilik)', price: '~22.000 – 30.000 ₺ / ay', annual: 234000 },
      { type: 'Maslak Residence (Tek Kişilik Stüdyo)', price: '~36.000 – 48.000 ₺ / ay', annual: 378000 },
    ],
  },
  {
    match: ['istinye universitesi'],
    campusName: 'Topkapı & Vadi Kampüsü (Sarıyer / Zeytinburnu)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'Topkapı Metrobüs/Tramvay & Vadistanbul Havaray/M2 bağlantısı.',
    hasOwnDorm: false,
    dormYear: '2026–2027 İndirim Anlaşmalı Özel Yurtlar',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 195000,
    minAnnualDorm: 145000,
    maxAnnualDorm: 340000,
    mealsIncluded: 'Kendi resmi yurdu yok; KonforİST, DormHouse Haliç, MyDome, Academia Viva ile indirim anlaşmalı.',
    deposit: 'Özel yurt sözleşmesine göre',
    scholarshipPerk: 'Anlaşmalı özel yurtlarda İstinye öğrencilerine indirim uygulanır.',
    officialUrl: 'https://www.istinye.edu.tr',
    rooms: [
      { type: 'Anlaşmalı Özel Yurtlar (3–4 Kişilik)', price: '~16.000 – 22.000 ₺ / ay', annual: 171000 },
      { type: 'Anlaşmalı Özel Yurtlar (1–2 Kişilik)', price: '~25.000 – 36.000 ₺ / ay', annual: 270000 },
    ],
  },
  {
    match: ['ted universitesi'],
    campusName: 'Kolej Kampüsü (Çankaya / Ankara)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'Ankaray Kolej İstasyonu\'na 2 dk yürüme · Kızılay\'a 1 durak (tam şehir merkezi).',
    hasOwnDorm: true,
    dormYear: '2026–2027 TEDÜ Yurtları (Kahvaltı + Akşam Yemeği)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 215000,
    minAnnualDorm: 175000,
    maxAnnualDorm: 290000,
    mealsIncluded: 'Kolej & Maltepe TEDÜ yurtlarında kahvaltı + akşam yemeği hizmeti sunulur',
    deposit: 'Dönem başı depozito',
    scholarshipPerk: 'Ankara dışından tam burslu kazanan derece öğrencilerine belirli şartlarda ücretsiz yurt bursu verilir.',
    officialUrl: 'https://www.tedu.edu.tr',
    rooms: [
      { type: 'TEDÜ Kız/Erkek Yurdu (Paylaşımlı · Yemekli)', price: '~175.000 – 230.000 ₺ / yıl', annual: 205000 },
      { type: 'TEDÜ Yurdu (1–2 Kişilik · Yemekli)', price: '~250.000 – 295.000 ₺ / yıl', annual: 270000 },
    ],
  },
  {
    match: ['baskent universitesi'],
    campusName: 'Bağlıca Kampüsü (Etimesgut / Ankara)',
    locationTier: 'Şehir Dışı Kampüs',
    locationTone: 'amber',
    commute: 'Koru Metro (M2) + ücretsiz/düzenli Başkent ringleri (~20–30 dk).',
    hasOwnDorm: true,
    dormYear: '2026–2027 Bağlıca Kampüs Yurtları',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 165000,
    minAnnualDorm: 130000,
    maxAnnualDorm: 230000,
    mealsIncluded: 'Yalnız konaklama, internet ve temizlik dahil (yemek ayrı)',
    deposit: 'Kayıt esnasında depozito alınır',
    scholarshipPerk: 'Derece burslu öğrencilere kampüs yurt önceliği sağlanır.',
    officialUrl: 'https://yurt.baskent.edu.tr',
    rooms: [
      { type: '2–3 Kişilik Kampüs Yurdu (Yemeksiz)', price: '~130.000 – 185.000 ₺ / yıl', annual: 160000 },
      { type: '1–2 Kişilik Özel Oda (Yemeksiz)', price: '~195.000 – 235.000 ₺ / yıl', annual: 215000 },
    ],
  },
  {
    match: ['atilim universitesi'],
    campusName: 'İncek Kampüsü (Gölbaşı / Ankara)',
    locationTier: 'Şehir Dışı Kampüs',
    locationTone: 'amber',
    commute: 'Kızılay / Tunus / Koru servis ağı (~30–40 dk).',
    hasOwnDorm: false,
    dormYear: '2025–2026 Tavsiye Edilen Partner Yurt (USD Bazlı · Yemek+Servis)',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 255000,
    minAnnualDorm: 225000,
    maxAnnualDorm: 295000,
    mealsIncluded: 'Önerilen yakın yurtlarda kahvaltı, akşam yemeği ve kampüs servisi dahil',
    deposit: 'Yıllık sözleşme (USD kura bağlı değişebilir)',
    scholarshipPerk: 'Kampüs çevresi özel yurt seçenekleri yaygın.',
    officialUrl: 'https://www.atilim.edu.tr',
    rooms: [
      { type: '4 Kişilik (Kahvaltı + Akşam + Servis)', price: '~6.200 USD / yıl (~230.000 ₺)', annual: 230000 },
      { type: '2 Kişilik (Kahvaltı + Akşam + Servis)', price: '~7.200 USD / yıl (~266.000 ₺)', annual: 266000 },
      { type: '1 Kişilik (Kahvaltı + Akşam + Servis)', price: '~7.700 USD / yıl (~285.000 ₺)', annual: 285000 },
    ],
  },
  {
    match: ['izmir ekonomi universitesi'],
    campusName: 'Balçova Kampüsü (İzmir)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'Fahrettin Altay / Balçova Metro hattına çok yakın · Teleferik / AVM aksında.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Kampüs İçi Yurtlar',
    dormPeriod: 'yearly',
    defaultAnnualDorm: 185000,
    minAnnualDorm: 155000,
    maxAnnualDorm: 245000,
    mealsIncluded: 'Odalarda özel banyo + buzdolabı mevcut (yemek hariç)',
    deposit: 'Kayıt döneminde depozito',
    scholarshipPerk: 'YKS derece (ilk 2.500 / 10.000) tam burslu öğrencilere ücretsiz kampüs yurdu hakkı tanınır.',
    officialUrl: 'https://yurt.ieu.edu.tr',
    rooms: [
      { type: '2 Kişilik Banyolu Kampüs Odası', price: '~175.000 – 235.000 ₺ / yıl', annual: 195000 },
    ],
  },
  // === DEVLET ÜNİVERSİTELERİ (RESMİ KAMPÜS YURTLARI) ===
  {
    match: ['bogazici universitesi'],
    campusName: 'Güney & Kuzey Kampüs (Bebek / Hisarüstü)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'M6 Boğaziçi Üniversitesi / Hisarüstü Metrosu tam kampüs kapısında · Bebek sahile 5 dk.',
    hasOwnDorm: true,
    dormYear: '2025–2026 / 2026–2027 Resmi (Aylık)',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 46800, // ~5.200 x 9 ay
    minAnnualDorm: 25200,
    maxAnnualDorm: 60300,
    mealsIncluded: 'Yemek hariç (kampüs yemekhanesi ~75 ₺/öğün — çok ekonomik)',
    deposit: '1 aylık aidat tutarında depozito',
    scholarshipPerk: 'İlk 100 / ilk 1.000 derece öğrencilerine BÜVAK yurt önceliği ve ek başarı bursu verilir.',
    officialUrl: 'https://yurtlar.bogazici.edu.tr',
    rooms: [
      { type: 'Kandilli / Anadolu Hisarı (4–8 Kişilik)', price: '~2.800 ₺ / ay (~25.200 ₺ / 9 ay)', annual: 25200 },
      { type: 'Theodorus Yurdu (Güney Kampüs)', price: '2.800 – 5.900 ₺ / ay (~25K–53K ₺ / 9 ay)', annual: 40500 },
      { type: '1., 3. ve 4. Kuzey Yurtları', price: '4.000 – 6.700 ₺ / ay (~36K–60K ₺ / 9 ay)', annual: 48600 },
    ],
  },
  {
    match: ['istanbul teknik universitesi'],
    campusNameByFaculty: (p) =>
      /isletme/i.test(foldTr(`${p.faculty} ${p.department}`))
        ? 'Maçka Kampüsü (Beşiktaş / Nişantaşı — Merkez!)'
        : 'Ayazağa (Maslak) Kampüsü',
    campusName: 'Ayazağa (Maslak) & Maçka Kampüsü',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commuteByFaculty: (p) =>
      /isletme/i.test(foldTr(`${p.faculty} ${p.department}`))
        ? 'İTÜ İşletme Fakültesi şehir merkezindeki Maçka Kampüsü\'ndedir! Osmanbey (M2), Beşiktaş ve Taksim\'e yürüme/5 dk mesafede (Yurtlar Ayazağa veya Gümüşsuyu\'nda).'
        : 'M2 İTÜ-Ayazağa Metrosu kampüs kapısında · Maslak iş merkezinin tam yanında.',
    commute: 'M2 İTÜ-Ayazağa Metrosu kampüs kapısında.',
    hasOwnDorm: true,
    dormYear: '2025–2026 / 2026–2027 Resmi İTÜ Yurtları (Aylık)',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 40500, // 4.500 x 9 ay
    minAnnualDorm: 20700,
    maxAnnualDorm: 160200,
    mealsIncluded: 'Yemek hariç (İTÜ yemekhanesi ~65–85 ₺/öğün)',
    deposit: 'Kayıtta iade edilebilir yurt depozitosu',
    scholarshipPerk: 'YKS ilk 1.000 derece öğrencilerine İTÜ yurtlarında ücretsiz barınma + nakit başarı bursu verilir.',
    officialUrl: 'https://yurtburs.itu.edu.tr',
    rooms: [
      { type: 'İMKB (Vadi) Erkek Yurdu (Tip 1–2)', price: '2.300 – 2.950 ₺ / ay (~21K–27K ₺ / 9 ay)', annual: 23850 },
      { type: 'Verda Üründül / Ayazağa Standart Odalar', price: '3.850 – 4.500 ₺ / ay (~35K–41K ₺ / 9 ay)', annual: 37800 },
      { type: 'Gümüşsuyu (Merkez!) & Gök Yurtları (1–3 Kişilik)', price: '5.000 – 6.600 ₺ / ay (~45K–59K ₺ / 9 ay)', annual: 52200 },
      { type: 'Gölet Yurtları & Özel Suit Odalar', price: '7.450 – 17.800 ₺ / ay (~67K–160K ₺ / 9 ay)', annual: 90000 },
    ],
  },
  {
    match: ['orta dogu teknik universitesi'],
    campusName: 'ODTÜ Ankara Kampüsü (Eskişehir Yolu / Çankaya)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'M2 ODTÜ Metrosu A1 kapısında · Kampüs içi ücretsiz kahverengi/sarı ringlerle yurtlardan bölüme 5–10 dk.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Resmi (Aylık %30 Güncelleme Dahil)',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 49500, // ~5.500 x 9 ay
    minAnnualDorm: 27000,
    maxAnnualDorm: 126000,
    mealsIncluded: 'Yemek hariç (ODTÜ yemekhanesi Türkiye\'nin en ekonomik ve kaliteli devlet yemekhanelerindendir)',
    deposit: 'Dönem başı depozito (ODTÜ KKK yurtları ayrıdır: 147.000–226.000 ₺/yıl)',
    scholarshipPerk: 'İlk 1.000 derece öğrencilerine ODTÜ yurt önceliği ve ODTÜ Geliştirme Vakfı bursu verilir.',
    officialUrl: 'https://yurtlar.metu.edu.tr',
    rooms: [
      { type: 'Standart Kampüs Yurtları (1.–9. ve Doğu Yurtları)', price: '~3.000 – 5.500 ₺ / ay (~27K–50K ₺ / 9 ay)', annual: 45000 },
      { type: '19. Yurt / Refika Aksoy / İsa Demiray (Yeni Tip)', price: '~6.500 – 9.500 ₺ / ay (~58K–85K ₺ / 9 ay)', annual: 72000 },
      { type: 'Faika Demiray / Konukevleri', price: '~10.000 – 14.000 ₺ / ay (~90K–126K ₺ / 9 ay)', annual: 108000 },
    ],
  },
  {
    match: ['hacettepe universitesi'],
    campusName: 'Beytepe Kampüsü (Çankaya / Eskişehir Yolu)',
    locationTier: 'Yarı Merkez · Kampüs',
    locationTone: 'blue',
    commute: 'M2 Beytepe Metro + 550 ring otobüsü (~15 dk kampüs içine). İİBF/EA bölümleri yeşil Beytepe kampüsündedir.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Resmi SKS Tarifesi (Aylık)',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 24300, // 2.700 x 9 ay standart
    minAnnualDorm: 24300,
    maxAnnualDorm: 225000,
    mealsIncluded: 'Yemek hariç (Beytepe yemekhanesi devlet tarifesinde çok uygun)',
    deposit: '1 aylık depozito',
    scholarshipPerk: 'Standart devlet yurdu + Beytepe Öğrenci Evleri olmak üzere iki ayrı konfor seviyesi vardır.',
    officialUrl: 'https://sksdb.hacettepe.edu.tr',
    rooms: [
      { type: 'Beytepe / Sıhhiye Standart Yurt (4 Kişilik)', price: '2.700 ₺ / ay (~24.300 ₺ / 9 ay)', annual: 24300 },
      { type: 'Beytepe Öğrenci Evleri (2 Kişilik)', price: '8.600 – 10.200 ₺ / ay (~77K–92K ₺ / 9 ay)', annual: 84600 },
      { type: 'Konukevleri (1–2 Kişilik)', price: '15.000 – 18.000 ₺ / ay (~135K–162K ₺ / 9 ay)', annual: 148500 },
      { type: 'Beytepe Öğrenci Evleri (1+1 Stüdyo)', price: '25.000 ₺ / ay (~225.000 ₺ / 9 ay)', annual: 225000 },
    ],
  },
  {
    match: ['galatasaray universitesi'],
    campusName: 'Ortaköy Kampüsü (Beşiktaş — Boğaz Kıyısı)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'Beşiktaş–Ortaköy sahil hattının tam üstünde (Boğaz manzaralı tarihi yalı kampüsü).',
    hasOwnDorm: false,
    dormYear: 'Kendi Devlet Yurdu Yok · GEV Desteği / KYK',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 11250, // KYK Tip 6 baz (veya özel yurt modunda gerçek İstanbul)
    minAnnualDorm: 6750,
    maxAnnualDorm: 240000,
    mealsIncluded: 'Devlet yemekhanesi mevcut (~70 ₺/öğün)',
    deposit: 'KYK veya özel yurt kurallarına tabi',
    scholarshipPerk: 'GSÜ\'nün kendi kampüs yurdu yoktur; Galatasaray Eğitim Vakfı (GEV) başarılı/ihtiyaç sahibi öğrencilere yurt destek bursu verir.',
    officialUrl: 'https://gsu.edu.tr',
    rooms: [
      { type: 'KYK Yurtları (Tip 1 – Tip 6)', price: '750 – 1.250 ₺ / ay (6.750 – 11.250 ₺ / 9 ay)', annual: 10350 },
      { type: 'Beşiktaş / Ortaköy Çevresi Özel Yurtlar', price: '~22.000 – 34.000 ₺ / ay', annual: 240000 },
    ],
  },
  {
    match: ['yildiz teknik universitesi'],
    campusName: 'Davutpaşa Kampüsü (Esenler) & Yıldız (Beşiktaş)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'M1A Davutpaşa-YTÜ Metrosu tam kampüs kapısında · İİBF (İşletme/İktisat) Davutpaşa\'dadır.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Kampüs Yurtları & KYK',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 11250,
    minAnnualDorm: 6750,
    maxAnnualDorm: 45000,
    mealsIncluded: 'Yemek hariç (YTÜ yemekhanesi ~90 ₺/öğün)',
    deposit: 'KYK veya vakıf yurt depozitosu',
    scholarshipPerk: 'Davutpaşa kampüsü içinde büyük KYK ve vakıf (ÇYDD vb.) yurtları bulunur.',
    officialUrl: 'https://sks.yildiz.edu.tr',
    rooms: [
      { type: 'Davutpaşa Kampüs KYK Yurtları (Tip 1–6)', price: '750 – 1.250 ₺ / ay (6.750 – 11.250 ₺ / 9 ay)', annual: 10350 },
      { type: 'Kampüs İçi Vakıf / SKS Yurtları', price: '~3.000 – 5.000 ₺ / ay (~27K–45K ₺ / 9 ay)', annual: 36000 },
    ],
  },
  {
    match: ['marmara universitesi'],
    campusName: 'Mehmet Genç Külliyesi (Dragos / Maltepe) & RTE Külliyesi',
    locationTier: 'Yarı Merkez · Kampüs',
    locationTone: 'blue',
    commute: 'Marmaray Cevizli / Maltepe ve M4 Metro + ring hatları (Anadolu Yakası).',
    hasOwnDorm: true,
    dormYear: '2026–2027 Dragos Kampüs Yurtları & KYK',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 11250,
    minAnnualDorm: 6750,
    maxAnnualDorm: 38000,
    mealsIncluded: 'Yemek hariç (devlet yemekhanesi ~65–80 ₺/öğün)',
    deposit: 'SKS / KYK yönetmeliğine göre',
    scholarshipPerk: 'Dragos kampüsünde üniversiteye ait kız/erkek yurtları + İstanbul geneli KYK seçenekleri vardır.',
    officialUrl: 'https://sks.marmara.edu.tr',
    rooms: [
      { type: 'KYK Yurtları (Tip 1–6)', price: '750 – 1.250 ₺ / ay (6.750 – 11.250 ₺ / 9 ay)', annual: 10350 },
      { type: 'Marmara Dragos SKS Yurtları', price: '~2.500 – 4.200 ₺ / ay (~23K–38K ₺ / 9 ay)', annual: 30000 },
    ],
  },
  {
    match: ['istanbul universitesi'],
    campusName: 'Beyazıt Merkez Kampüsü (Fatih) & Avcılar',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'T1 Beyazıt Tramvay & M2 Vezneciler Metrosu tam tarihi kapının yanında (İktisat/Hukuk/SBF Beyazıt; İşletme Avcılar).',
    hasOwnDorm: true,
    dormYear: '2026–2027 İÜ SKS Yurtları & KYK',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 11250,
    minAnnualDorm: 6750,
    maxAnnualDorm: 36000,
    mealsIncluded: 'Yemek hariç (İÜ yemekhanesi 2026–2027 resmi 70 ₺/öğün)',
    deposit: 'SKS / KYK mevzuatı',
    scholarshipPerk: 'Fatih/Vezneciler/Avcılar bölgelerinde hem İÜ yurtları hem KYK yurtları bulunur.',
    officialUrl: 'https://sks.istanbul.edu.tr',
    rooms: [
      { type: 'KYK Yurtları (Tip 1–6)', price: '750 – 1.250 ₺ / ay (6.750 – 11.250 ₺ / 9 ay)', annual: 10350 },
      { type: 'İÜ Öğrenci Yurtları / Konukevleri', price: '~2.500 – 4.000 ₺ / ay (~23K–36K ₺ / 9 ay)', annual: 29000 },
    ],
  },
  {
    match: ['ankara universitesi'],
    campusName: 'Cebeci (SBF/Hukuk) & Tandoğan / Gölbaşı',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'Ankaray Kurtuluş / Dikimevi yürüme mesafesi · SBF (Mülkiye) ve Hukuk tam merkezdedir.',
    hasOwnDorm: true,
    dormYear: '2026–2027 AÜ Yurtları & KYK',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 10350,
    minAnnualDorm: 6750,
    maxAnnualDorm: 32000,
    mealsIncluded: 'Yemek hariç (2026–2027 öğle 50 ₺ / akşam 100 ₺)',
    deposit: 'KYK / SKS mevzuatı',
    scholarshipPerk: 'Cebeci ve Tandoğan çevresinde çok sayıda KYK ve üniversite yurdu yer alır.',
    officialUrl: 'https://sks.ankara.edu.tr',
    rooms: [
      { type: 'KYK Yurtları (Tip 1–6)', price: '750 – 1.250 ₺ / ay (6.750 – 11.250 ₺ / 9 ay)', annual: 10350 },
      { type: 'Ankara Üni. Öğrenci Evleri', price: '~2.200 – 3.600 ₺ / ay (~20K–32K ₺ / 9 ay)', annual: 26000 },
    ],
  },
  {
    match: ['ege universitesi'],
    campusName: 'Bornova Kampüsü (İzmir)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'İzmir Metro Ege Üniversitesi durağı doğrudan kampüsün içinde · Bornova Küçükpark\'a 5 dk yürüme.',
    hasOwnDorm: true,
    dormYear: '2026–2027 Öğrenci Köyü & KYK',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 11250,
    minAnnualDorm: 6750,
    maxAnnualDorm: 36000,
    mealsIncluded: 'Yemek hariç (devlet yemekhanesi ~50–65 ₺/öğün)',
    deposit: 'SKS / KYK yönetmeliği',
    scholarshipPerk: 'Ege Öğrenci Köyü kampüs içinde en sevilen devlet yurt komplekslerinden biridir.',
    officialUrl: 'https://sks.ege.edu.tr',
    rooms: [
      { type: 'KYK Yurtları (Tip 1–6)', price: '750 – 1.250 ₺ / ay (6.750 – 11.250 ₺ / 9 ay)', annual: 10350 },
      { type: 'Ege Üniversitesi Öğrenci Köyü', price: '~2.500 – 4.000 ₺ / ay (~23K–36K ₺ / 9 ay)', annual: 29000 },
    ],
  },
  {
    match: ['anadolu universitesi'],
    campusName: 'Yunus Emre Kampüsü (Tepebaşı / Eskişehir)',
    locationTier: 'Merkez / Metro Üstü',
    locationTone: 'green',
    commute: 'EsTram tramvay kapıda · Eskişehir merkez ve Bağlar öğrenci mahallesine yürüme mesafesi.',
    hasOwnDorm: true,
    dormYear: '2026–2027 KYK & SKS Yurtları',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 9450,
    minAnnualDorm: 6750,
    maxAnnualDorm: 11250,
    mealsIncluded: 'Yemek hariç (kampüs yemekhanesi çok ekonomik ~40–55 ₺/öğün)',
    deposit: 'KYK mevzuatı',
    scholarshipPerk: 'Eskişehir\'de KYK yerleştirme oranı yüksek ve yaşam maliyeti çok uygundur.',
    officialUrl: 'https://www.anadolu.edu.tr',
    rooms: [
      { type: 'KYK Yurtları (Tip 1–6)', price: '750 – 1.250 ₺ / ay (6.750 – 11.250 ₺ / 9 ay)', annual: 9450 },
    ],
  },
];

export function getCityLivingProfile(city, universityType = '') {
  const c = foldTr(city);
  const ut = String(universityType || '').toUpperCase();
  if (ut === 'KKTC' || c.includes('lefkosa') || c.includes('gazimagusa') || c.includes('girne') || c.includes('kktc') || c.includes('guzelyurt')) {
    return { key: 'kktc', cityName: city || 'KKTC', ...CITY_LIVING_PROFILES.kktc };
  }
  if (c.includes('istanbul')) return { key: 'istanbul', cityName: 'İstanbul', ...CITY_LIVING_PROFILES.istanbul };
  if (c.includes('ankara')) return { key: 'ankara', cityName: 'Ankara', ...CITY_LIVING_PROFILES.ankara };
  if (c.includes('izmir')) return { key: 'izmir', cityName: 'İzmir', ...CITY_LIVING_PROFILES.izmir };
  if (c.includes('eskisehir')) return { key: 'eskisehir', cityName: 'Eskişehir', ...CITY_LIVING_PROFILES.eskisehir };
  if (c.includes('antalya')) return { key: 'antalya', cityName: 'Antalya', ...CITY_LIVING_PROFILES.antalya };
  if (c.includes('bursa')) return { key: 'bursa', cityName: 'Bursa', ...CITY_LIVING_PROFILES.bursa };
  return { key: 'anadolu', cityName: city || 'Türkiye', ...CITY_LIVING_PROFILES.anadolu };
}

export function getCampusProfileForProgram(program) {
  const uniFold = foldTr(program?.university || '');
  const cityProf = getCityLivingProfile(program?.city, program?.universityType);
  const isVakif = String(program?.universityType || '').toUpperCase() === 'VAKIF';
  const isKktc = cityProf.isKktc;

  // Avoid matching ODTÜ KKK with Ankara ODTÜ
  const isOdtuKkk = uniFold.includes('orta dogu teknik') && (uniFold.includes('kibris') || isKktc);
  if (isOdtuKkk) {
    return {
      matched: true,
      campusName: 'ODTÜ Kuzey Kıbrıs Kampüsü (Kalkanlı / Güzelyurt)',
      locationTier: 'Ada Kampüsü (KKTC)',
      locationTone: 'amber',
      commute: 'Kampüs içi tam yaşam + Lefkoşa/Girne servisleri (~45 dk).',
      hasOwnDorm: true,
      dormYear: '2026–2027 Resmi ODTÜ KKK (KDV Dahil · Yıllık)',
      dormPeriod: 'yearly',
      defaultAnnualDorm: 186000,
      minAnnualDorm: 147000,
      maxAnnualDorm: 226000,
      mealsIncluded: 'Yemek hariç (kampüs yemekhanesi & kafeteryalar)',
      deposit: 'Yıllık kayıt + depozito',
      scholarshipPerk: 'YKS derece burslarında ücretsiz yurt imkânı sağlanır.',
      officialUrl: 'https://ncc.metu.edu.tr',
      rooms: [
        { type: '4 Kişilik Oda (KDV Dahil)', price: '147.000 ₺ / yıl', annual: 147000 },
        { type: '2 Kişilik Oda (KDV Dahil)', price: '226.000 ₺ / yıl', annual: 226000 },
      ],
      cityProfile: cityProf,
    };
  }

  for (const entry of UNIVERSITY_CAMPUS_DB) {
    if (entry.match.some((m) => uniFold.includes(m))) {
      return {
        matched: true,
        ...entry,
        campusName: typeof entry.campusNameByFaculty === 'function' ? entry.campusNameByFaculty(program) : entry.campusName,
        commute: typeof entry.commuteByFaculty === 'function' ? entry.commuteByFaculty(program) : entry.commute,
        cityProfile: cityProf,
      };
    }
  }

  // Fallback for all other Devlet / Vakıf / KKTC universities
  const districtTxt = program?.district ? ` (${program.district})` : '';
  if (isVakif || isKktc) {
    const estAnnualPrivate = cityProf.privateDormMonthly * 9;
    return {
      matched: false,
      campusName: `${program?.city || ''}${districtTxt} Kampüsü`,
      locationTier: cityProf.tier,
      locationTone: 'blue',
      commute: `${cityProf.transitLabel} (~${fmtTl(cityProf.transitMonthly)}/ay) · Kampüs ve çevre yurt servisleri.`,
      hasOwnDorm: false,
      dormYear: isKktc ? '2026–2027 KKTC Kampüs/Özel Yurt Bandı' : `2026–2027 ${cityProf.cityName} Özel/Anlaşmalı Yurt Bandı`,
      dormPeriod: 'monthly',
      defaultAnnualDorm: estAnnualPrivate,
      minAnnualDorm: Math.round(estAnnualPrivate * 0.75),
      maxAnnualDorm: Math.round(estAnnualPrivate * 1.45),
      mealsIncluded: 'Çoğu özel yurtta kahvaltı dahil / yemek opsiyonel (yemekhane ' + cityProf.cafeteriaVakif + ')',
      deposit: 'Üniversite veya özel yurt sözleşmesine göre',
      scholarshipPerk: isKktc
        ? 'KKTC KYK yurtları 1.600 ₺/ay; özel/kampüs yurtları dönemsel ücretlidir.'
        : 'Tam burslu öğrenciler de vakıf üniversitelerinde şehir dışından geliyorsa KYK yurtlarına başvurabilir (750–1.250 ₺/ay).',
      officialUrl: null,
      rooms: [
        ...(isKktc
          ? [{ type: 'KKTC KYK Yurdu (Resmi Aylık)', price: '1.600 ₺ / ay (14.400 ₺ / 9 ay)', annual: 14400 }]
          : [{ type: 'Devlet KYK Yurdu (Tip 1–6 · Vakıf Burslu Başvurabilir)', price: '750 – 1.250 ₺ / ay (6.750 – 11.250 ₺ / 9 ay)', annual: 10350 }]),
        { type: `${cityProf.cityName} Özel / Anlaşmalı Yurtlar`, price: `${cityProf.privateDormRange}`, annual: estAnnualPrivate },
      ],
      cityProfile: cityProf,
    };
  }

  // Standard Devlet university fallback with exact official 2026–2027 KYK Tip 1–6 table
  return {
    matched: false,
    campusName: `${program?.city || ''}${districtTxt} Yerleşkesi`,
    locationTier: cityProf.tier,
    locationTone: 'green',
    commute: `${cityProf.transitLabel} (${fmtTl(cityProf.transitMonthly)}/ay) · Devlet kampüsü toplu taşıma bağlantılı.`,
    hasOwnDorm: false,
    dormYear: '2026–2027 Resmi GSB KYK Yurt Tarifesi',
    dormPeriod: 'monthly',
    defaultAnnualDorm: 9450, // KYK Tip 4 (1.050 x 9 ay)
    minAnnualDorm: 6750,
    maxAnnualDorm: 11250,
    mealsIncluded: `Devlet yemekhanesi ${cityProf.cafeteriaState} + KYK beslenme desteği`,
    deposit: '1 defaya mahsus iade edilebilir KYK güvence bedeli',
    scholarshipPerk: 'Devlet üniversitesi öğrencileri KYK Tip 1–6 yurtlarına (750–1.250 ₺/ay) başvurabilir.',
    officialUrl: 'https://kygm.gsb.gov.tr',
    rooms: KYK_OFFICIAL_TIERS.map((t) => ({
      type: t.label,
      price: `${fmtTl(t.monthly)} / ay (${fmtTl(t.monthly * 9)} / 9 ay)`,
      annual: t.monthly * 9,
    })),
    cityProfile: cityProf,
  };
}

/**
 * Seçilen barınma moduna ('family' | 'dorm' | 'private') ve süreye (4 veya 5 yıl) göre
 * gerçekçi aylık yaşam gideri + yıllık + toplam 4/5 yıllık maliyeti hesaplar.
 */
export function computeCampusLivingCost(program, { mode = 'dorm', includePrep = null, eurTry = 39 } = {}) {
  const campus = getCampusProfileForProgram(program);
  const city = campus.cityProfile;
  program=applyTuitionVerification({...program});
  const uolp = getUolpGuideForProgram(program);
  const isVakif = String(program?.universityType || '').toUpperCase() === 'VAKIF';
  const isEnglish = /ingilizce|fransizca|almanca|arapca|rusca/i.test(foldTr(`${program?.language} ${program?.department}`));
  const degreeYears=Number(program.durationYears)||(program.scoreType==='TYT'?2:4);
  const years=degreeYears+(includePrep===null?Number(isEnglish):Number(Boolean(includePrep)));
  const activeMonthsPerYear = 9; // Akademik yıl (Ekim–Haziran)

  // 1. Okul yıllık ücreti (TL) + UOLP yurt dışı yılları
  let annualTuition = 0;
  let tuitionLabel = 'Devlet / Tam Burslu (0 ₺)';
  let totalTuition = 0;
  let trLivingYears = years;
  let abroadLivingTotal = 0;

  if (uolp && !uolp.projectionUnavailable) {
    const rate =
      uolp.abroadCurrency === 'EUR'
        ? eurTry
        : uolp.abroadCurrency === 'CAD'
          ? Math.round(eurTry * 0.67)
          : uolp.abroadCurrency === 'TRY'
            ? 1
            : Math.round(eurTry * 0.92);
    const trAnnual = Number(uolp.trTuitionAnnual)||0;
    const trPrep = Number(uolp.trPrepTuition ?? trAnnual)||0;
    const abroadAnnualTry = Math.round((Number(uolp.abroadTuitionAnnual) || 0) * rate);
    const abroadLivingAnnualTry = Math.round((Number(uolp.abroadLivingAnnual) || 0) * rate);
    const trYrs = Number(uolp.trYears) || 2;
    const abYrs = Number(uolp.abroadYears) || 2;
    const prepYrs=years>degreeYears?1:0;
    const prepAbroad = (uolp.prepSide==='abroad'||Number(uolp.abroadPrepTuition)>0) && prepYrs;
    const feeYears=uolp.trFeeYears??trYrs;
    totalTuition = trAnnual*feeYears + (Number(uolp.registrationFeeAnnual)||0)*feeYears + (prepAbroad?(Number(uolp.abroadPrepTuition)||0)*rate:trPrep*prepYrs) + abroadAnnualTry*abYrs;
    annualTuition = Math.round(totalTuition / years);
    trLivingYears=trYrs+(prepAbroad?0:prepYrs);
    abroadLivingTotal=abroadLivingAnnualTry*(abYrs+(prepAbroad?1:0));
    tuitionLabel = `UOLP (${trYrs}y TR + ${abYrs}y ${uolp.country || 'Yurt Dışı'})`;
  } else {
    annualTuition=isJointDegree(program)?null:getVerifiedAnnualTry(program,eurTry);
    totalTuition=annualTuition===null?null:(annualTuition+getKnownAdditionalFee(program))*years;
    tuitionLabel=annualTuition===null?'Ücret doğrulanmadı':annualTuition>0?`2026–27 (${fmtTl(annualTuition)}/yıl)`:'Ücretsiz / Tam burslu (0 ₺)';
  }

  // 2. Barınma (9 aylık akademik yıl)
  let housingMonthly = 0;
  let housingLabel = 'Aile Evi';
  if (mode === 'family') {
    housingMonthly = 0;
    housingLabel = 'Aile Evi (0 ₺)';
  } else if (mode === 'dorm') {
    housingMonthly = Math.round((campus.defaultAnnualDorm || 9450) / activeMonthsPerYear);
    housingLabel = campus.hasOwnDorm ? 'Üniversite Yurdu (Ort.)' : city.isKktc ? 'KKTC Yurt / KYK' : 'KYK / Anlaşmalı Yurt';
  } else {
    // private dorm / shared flat
    housingMonthly = Math.round((city.privateDormMonthly + city.sharedRentMonthly) / 2);
    housingLabel = `${city.cityName} Özel Yurt / Paylaşımlı Ev`;
  }

  // 3. Yemek, Ulaşım, Sosyal/Kitap
  const foodMonthly = mode === 'family'
    ? city.foodHomeMonthly
    : isVakif
      ? city.foodAwayVakifMonthly
      : city.foodAwayStateMonthly;
  const transitMonthly = city.transitMonthly;
  const socialMonthly = city.socialMonthly;
  const flightAnnual = city.isKktc && mode !== 'family' ? 24000 : 0;

  const monthlyLiving = housingMonthly + foodMonthly + transitMonthly + socialMonthly;
  const annualLiving = monthlyLiving * activeMonthsPerYear + flightAnnual;
  const totalLiving = Math.round(annualLiving * trLivingYears + abroadLivingTotal);
  const grandTotal = totalTuition===null?null:totalTuition+totalLiving;

  // 4. Akıllı Kıyaslama: "Bu bölüm Aile Evinde" vs "Ankara Devlet + Özel Yurt / KYK"
  const ankCity = CITY_LIVING_PROFILES.ankara;
  const ankStateKykTotal = (1050 + ankCity.foodAwayStateMonthly + ankCity.transitMonthly + ankCity.socialMonthly) * activeMonthsPerYear * years;
  const ankStatePrivTotal = (Math.round((ankCity.privateDormMonthly + ankCity.sharedRentMonthly) / 2) + ankCity.foodAwayStateMonthly + ankCity.transitMonthly + ankCity.socialMonthly) * activeMonthsPerYear * years;

  let strategicInsight = '';
  if (totalTuition===null) { strategicInsight='Öğrenim ücreti doğrulanmadığından toplam bütçe hesaplanmadı. Yaşam gideri ayrı tahmindir.'; }
  else if (mode === 'family' && totalTuition > 0) {
    const diffVsAnkPriv = grandTotal - ankStatePrivTotal;
    if (diffVsAnkPriv <= 150000) {
      strategicInsight = `Aile evinde bu ücretli/indirimli bölüm (${fmtTlCompact(grandTotal)}), Ankara'da devlet + özel yurt/ev maliyetine (${fmtTlCompact(ankStatePrivTotal)}) ${diffVsAnkPriv <= 0 ? `${fmtTlCompact(Math.abs(diffVsAnkPriv))} daha ekonomik!` : `çok yakın (+${fmtTlCompact(diffVsAnkPriv)}).`}`;
    } else {
      strategicInsight = `Aile evinde kalarak barınmadan ~${fmtTlCompact(city.privateDormMonthly * activeMonthsPerYear * years)} tasarruf ediyorsun; yine de Ankara devlet + KYK (${fmtTlCompact(ankStateKykTotal)}) toplamda ${fmtTlCompact(grandTotal - ankStateKykTotal)} daha ekonomik kalıyor.`;
    }
  } else if (mode !== 'family' && totalTuition === 0) {
    strategicInsight = `Okul ücreti 0 ₺ olduğu için ${years} yıllık toplam maliyetin tamamen barınma ve ${city.cityName} yaşam giderlerinden (${fmtTlCompact(monthlyLiving)}/ay) oluşuyor.`;
  } else if (mode === 'dorm' && campus.hasOwnDorm && campus.defaultAnnualDorm >= 150000) {
    strategicInsight = `Kampüs içi yurt (~${fmtTl(campus.defaultAnnualDorm)}/yıl) ${years} yılda toplam ${fmtTlCompact(campus.defaultAnnualDorm * years)} tutuyor — aile eviyle arasında ${fmtTlCompact(campus.defaultAnnualDorm * years)} fark oluşur.`;
  } else {
    strategicInsight = `${city.livingNote}`;
  }

  return {
    campus,
    city,
    mode,
    years,
    activeMonthsPerYear,
    annualTuition,
    totalTuition,
    tuitionLabel,
    housingMonthly,
    housingLabel,
    foodMonthly,
    transitMonthly,
    socialMonthly,
    flightAnnual,
    monthlyLiving,
    annualLiving,
    totalLiving,
    grandTotal,
    strategicInsight,
  };
}

export function renderCampusAndLivingCardHtml(program, { mode = 'dorm', includePrep = null, eurTry = 39, escapeHtml } = {}) {
  const esc = escapeHtml || ((s) => String(s ?? ''));
  const calc = computeCampusLivingCost(program, { mode, includePrep, eurTry });
  const { campus, city } = calc;

  const toneCls =
    campus.locationTone === 'green'
      ? 'cl-tone-green'
      : campus.locationTone === 'amber'
        ? 'cl-tone-amber'
        : 'cl-tone-blue';

  const roomsHtml = (campus.rooms || [])
    .map(
      (r) => `<div class="cl-room-row">
        <span class="cl-room-type">${esc(r.type)}</span>
        <strong class="cl-room-price tabular">${esc(r.price)}</strong>
      </div>`,
    )
    .join('');

  return `<section class="drawer-section cl-card" id="campusLivingCard" data-cl-code="${esc(program?.code || '')}">
    <div class="section-heading">
      <span>Kampüs Konumu, Yurt Ücretleri &amp; Yaşam Maliyeti</span>
      <span class="cl-loc-pill ${toneCls}">${esc(campus.locationTier)}</span>
    </div>

    <div class="cl-campus-box">
      <div class="cl-campus-head">
        <div class="cl-campus-title sf-inline-lbl">${SF_SYM.pin} ${esc(campus.campusName)}</div>
        ${campus.officialUrl
          ? `<a class="cl-ext-link" href="${esc(campus.officialUrl)}" target="_blank" rel="noopener">Resmi Yurt Sayfası ↗</a>`
          : ''}
      </div>
      <div class="cl-campus-commute">${esc(campus.commute)}</div>
      <div class="cl-quick-meta">
        <span class="sf-inline-lbl">${SF_SYM.bus} ${esc(city.transitLabel)}: <strong>${fmtTl(city.transitMonthly)}/ay</strong></span>
        <span class="sf-inline-lbl">${SF_SYM.utensils} Yemekhane: <strong>${esc(String(program?.universityType || '').toUpperCase() === 'VAKIF' ? city.cafeteriaVakif : city.cafeteriaState)}</strong></span>
      </div>
    </div>

    <div class="cl-dorm-box">
      <div class="cl-dorm-head">
        <strong class="sf-inline-lbl">${SF_SYM.bed} ${esc(campus.dormYear)}</strong>
        ${campus.hasOwnDorm
          ? `<span class="cl-dorm-badge is-own">Üniversite Yurdu Var</span>`
          : `<span class="cl-dorm-badge">KYK / Anlaşmalı Yurt</span>`}
      </div>
      <div class="cl-rooms-list">${roomsHtml}</div>
      <div class="cl-dorm-notes">
        <div><strong>Yemek &amp; Depozito:</strong> ${esc(campus.mealsIncluded)} · ${esc(campus.deposit)}</div>
        ${campus.scholarshipPerk ? `<div><strong>Burs / Yurt Desteği:</strong> ${esc(campus.scholarshipPerk)}</div>` : ''}
      </div>
    </div>

    <div class="cl-calc-box">
      <div class="cl-calc-controls">
        <div class="segmented cl-mode-seg" role="tablist" aria-label="Barınma tercihi">
          <button type="button" class="seg-btn seg-btn-sm ${mode === 'family' ? 'active' : ''}" data-cl-mode="family">${SF_SYM.home} Aile Evi</button>
          <button type="button" class="seg-btn seg-btn-sm ${mode === 'dorm' ? 'active' : ''}" data-cl-mode="dorm">${SF_SYM.bed} ${campus.hasOwnDorm ? 'Üni Yurdu' : 'KYK / Yurt'}</button>
          <button type="button" class="seg-btn seg-btn-sm ${mode === 'private' ? 'active' : ''}" data-cl-mode="private">${SF_SYM.building} Özel Yurt / Ev</button>
        </div>
        <div class="segmented cl-years-seg" role="tablist" aria-label="Eğitim süresi">
          <button type="button" class="seg-btn seg-btn-sm ${calc.years === 4 ? 'active' : ''}" data-cl-prep="0">4 Yıl</button>
          <button type="button" class="seg-btn seg-btn-sm ${calc.years === 5 ? 'active' : ''}" data-cl-prep="1">4+1 Haz.</button>
        </div>
      </div>

      <div class="cl-breakdown-grid tabular">
        <div class="cl-bk-tile">
          <span>Barınma (${esc(calc.housingLabel)})</span>
          <strong>${fmtTl(calc.housingMonthly)} / ay</strong>
        </div>
        <div class="cl-bk-tile">
          <span>Yemek &amp; Market</span>
          <strong>${fmtTl(calc.foodMonthly)} / ay</strong>
        </div>
        <div class="cl-bk-tile">
          <span>Ulaşım + Sosyal/Kitap</span>
          <strong>${fmtTl(calc.transitMonthly + calc.socialMonthly)} / ay</strong>
        </div>
        <div class="cl-bk-tile is-total">
          <span>Aylık Toplam Yaşam</span>
          <strong>${fmtTl(calc.monthlyLiving)} / ay</strong>
        </div>
      </div>

      <div class="cl-summary-bar tabular">
        <div class="cl-sum-col">
          <span>${calc.years} Yıllık Okul</span>
          <strong>${calc.totalTuition===null?'Bilinmiyor':fmtTlCompact(calc.totalTuition)}</strong>
        </div>
        <div class="cl-sum-plus">+</div>
        <div class="cl-sum-col">
          <span>${calc.years} Yıllık Yaşam (9 ay/yıl)</span>
          <strong>${fmtTlCompact(calc.totalLiving)}</strong>
        </div>
        <div class="cl-sum-eq">=</div>
        <div class="cl-sum-col is-grand">
          <span>${calc.years} Yıllık Tahmini Toplam</span>
          <strong>${calc.grandTotal===null?'Hesaplanmadı':fmtTlCompact(calc.grandTotal)}</strong>
        </div>
      </div>

      <div class="cl-insight sf-inline-lbl">${SF_SYM.bulb} <span>${esc(calc.strategicInsight)}</span></div>
    </div>
  </section>`;
}

export function getCompactDormSummary(program) {
  const campus = getCampusProfileForProgram(program);
  if (campus.hasOwnDorm && campus.minAnnualDorm && campus.maxAnnualDorm) {
    const lo = fmtTlCompact(campus.minAnnualDorm);
    const hi = fmtTlCompact(campus.maxAnnualDorm);
    return {
      campus: campus.campusName,
      tier: campus.locationTier,
      dormLine: lo === hi ? `${lo}/yıl` : `${lo} – ${hi}/yıl`,
      detail: campus.dormYear,
    };
  }
  return {
    campus: campus.campusName,
    tier: campus.locationTier,
    dormLine: campus.hasOwnDorm ? `${fmtTlCompact(campus.defaultAnnualDorm)}/yıl` : 'KYK 750–1.250 ₺/ay · Özel ' + campus.cityProfile.privateDormRange,
    detail: campus.dormYear,
  };
}
