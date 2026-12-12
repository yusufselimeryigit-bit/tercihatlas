/**
 * TercihAtlas — v115 Üniversite Kampüs Ulaşım, Hazırlık Muafiyet (IELTS/TOEFL),
 * ÇAP/Yandal & Erasmus Değişim Bilgi Kartı
 * 32+ önde gelen Türk üniversitesinin güncel ulaşım hatları, resmi İngilizce/Fransızca/Almanca
 * hazırlık muafiyet puanları, ÇAP/Yandal esnekliği ve Erasmus ortaklık ölçeği.
 */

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

const UNI_LIFE_DB = [
  {
    match: ['koc universitesi'],
    transit: 'M2 Hacıosman Metro → 154 İETT / Kampüs Ringi (18 dk)',
    transitNote: 'Rumelifeneri ana kampüs; Taksim & Hacıosman düzenli shuttle',
    prep: 'KUEPE 60+ · TOEFL iBT 80 · IELTS 6.5 (W:6.0)',
    prepNote: 'İngilizce yeterlik belgesiyle doğrudan 1. sınıftan başlanır',
    cap: 'En yüksek ÇAP/Yandal oranı (EA↔SAY serbest, GNO ≥ 3.00)',
    erasmus: '250+ küresel ortak · 50+ ülke (Erasmus + Global Exchange)',
  },
  {
    match: ['sabanci universitesi'],
    transit: 'M4 Sabancı/Tuzla yönü + 130Ş İETT / Kadıköy & Taksim Ring',
    transitNote: 'Tuzla kampüs içi yaşam ağırlıklı; şehre düzenli ücretli shuttle',
    prep: 'ELAE C+ · TOEFL iBT 78 · IELTS 6.5 · YDS 85',
    prepNote: 'Fakülte seçmeli ortak 1. yıl sistemi; hazırlık 1–2 dönem',
    cap: 'Türkiye\'nin en esnek ÇAP/Yandal & program değiştirme sistemi',
    erasmus: '280+ Erasmus & küresel değişim ortağı (Avrupa, ABD, Asya)',
  },
  {
    match: ['bilkent universitesi', 'ihsan dogramaci bilkent'],
    transit: 'M2 Bilkent Metro + Ücretsiz Tunus / Sıhhiye / Kampüs Ringi',
    transitNote: 'Merkez ve Doğu Kampüs arası sık ücretsiz ring seferleri',
    prep: 'PAE C+ · TOEFL iBT 87 · IELTS 6.5 (her bölüm ≥ 5.5)',
    prepNote: 'Yüksek İngilizce standardı; yoğun hazırlık programı',
    cap: 'Yandal yaygın · ÇAP kontenjanlı ve seçici (GNO ≥ 3.00)',
    erasmus: '200+ Erasmus & ABD/Kanada/Asya değişim anlaşması',
  },
  {
    match: ['bogazici universitesi'],
    transit: 'M6 Boğaziçi Üni./Hisarüstü Metro — Güney & Kuzey Kampüs kapısı',
    transitNote: 'M2 Levent aktarmalı metro doğrudan kampüs girişine çıkar',
    prep: 'BÜYES (C+) · TOEFL iBT 79 (W:22) · IELTS 6.5 (W:6.5)',
    prepNote: 'Hazırlık Kilyos Sarıtepe Kampüsü\'nde; muafiyetle doğrudan Hisarüstü',
    cap: 'Bölümler arası güçlü ÇAP (GNO ≥ 3.00) · İİBF içi geçişler popüler',
    erasmus: '200+ Erasmus + ABD/Avrupa/Uzak Doğu ikili değişim',
  },
  {
    match: ['istanbul teknik universitesi'],
    transitByDept: (dept) =>
      /isletme|ekonomi|iktisat/.test(dept)
        ? 'M2 Osmanbey / Kabataş Füniküler → Maçka Kampüsü (8–10 dk yürüyüş)'
        : 'M2 İTÜ–Ayazağa Metro İstasyonu — doğrudan ana kampüs girişi',
    transit: 'M2 İTÜ–Ayazağa Metro & Maçka İşletme Kampüsü (Şişli/Beşiktaş)',
    transitNote: 'İşletme Fakültesi merkezi Maçka\'da; yurt/spor olanakları Ayazağa\'da',
    prep: 'İTÜ Prof 60+ · TOEFL iBT 65 · PTE Academic 58',
    prepNote: 'UOLP programlarında SUNY dil eşiği (TOEFL iBT 70–80) ayrıca aranır',
    cap: 'Mühendislik + İşletme/Ekonomi çapraz ÇAP & Yandal (GNO ≥ 3.00)',
    erasmus: '180+ Avrupa Erasmus ortağı + SUNY (ABD) Çift Diploma ağı',
  },
  {
    match: ['orta dogu teknik universitesi'],
    transitByDept: (dept, city) =>
      /kktc|kuzey kibris/.test(dept) || /kibris|kktc|guzelyurt/.test(city)
        ? 'Kalkanlı (Güzelyurt) kampüs içi yürüme · Lefkoşa/Girne düzenli otobüs'
        : 'M2 ODTÜ Metro (A1 Kapısı) + Ücretsiz kampüs içi ring hatları',
    transit: 'M2 ODTÜ Metro (A1 Kapısı) + Ücretsiz kampüs içi ring',
    transitNote: 'Kampüs içi bisiklet ve ücretsiz ringlerle tüm fakültelere kolay erişim',
    prep: 'ODTÜ İYS (EPE) 60+ · TOEFL iBT 79 · IELTS 6.5',
    prepNote: 'Binghamton UOLP için ABD geçişinden önce TOEFL iBT 80+ gerekir',
    cap: 'Köklü Yandal & ÇAP geleneği (İİBF↔Mühendislik, GNO ≥ 3.00)',
    erasmus: '220+ Avrupa Erasmus ortağı + SUNY Binghamton çift diploma',
  },
  {
    match: ['galatasaray universitesi'],
    transit: 'Ortaköy Sahil — T1 Kabataş / M2 Mecidiyeköy → 22, 25E, 40T otobüs',
    transitNote: 'Boğaz kıyısında tek kompakt tarihi kampüs; ulaşım sahil hattından',
    prep: 'Fransızca DELF B2 / DALF C1 veya GSÜ Fransızca Muafiyet Sınavı',
    prepNote: 'Fransızca bilmeyenler 1 yıl (+ gerekirse 1 yıl) yoğun Fransızca hazırlık okur',
    cap: 'Küçük kontenjan avantajıyla Hukuk/İşletme/İktisat/SBUİ ÇAP & Yandal',
    erasmus: 'Fransa ağırlıklı 80+ prestijli ortak (Sciences Po, Sorbonne, Dauphine)',
  },
  {
    match: ['turk-alman universitesi', 'turk alman universitesi'],
    transit: 'Beykoz Şahinkaya Kampüsü — 15TA / 15TY / 136B İETT (Kavacık & Üsküdar)',
    transitNote: 'Beykoz yeşil doğa kampüsü; Kavacık aktarma üzerinden metro/Metrobüs bağlantısı',
    prep: 'Almanca TestDaF (4×4) · DSH-2 · DSD II · Goethe C1 veya TAÜ İYS',
    prepNote: 'Almanca bilmeyenler için 1 yıl yoğun Almanca hazırlık (DAAD destekli)',
    cap: 'İktisat/İşletme/Hukuk/SBUİ arası ÇAP & Yandal · Küçük sınıf avantajı',
    erasmus: 'DAAD Alman Üniversiteleri Konsorsiyumu · 38+ partner Alman üniversitesi',
  },
  {
    match: ['ozyegin universitesi'],
    transit: 'M5 Çekmeköy Metro → 14S / 522B + Ücretsiz Altunizade/Üsküdar Ring',
    transitNote: 'Çekmeköy yeşil kampüs; İstanbul\'un birçok noktasından kampüs servisi',
    prep: 'TRACE 65+ · TOEFL iBT 80 · IELTS 6.5 · CPE/CAE',
    prepNote: 'Uluslararası akredite ScOLa hazırlık okulu',
    cap: 'Çok esnek ÇAP & Yandal (İşletme↔Endüstri/YBS/Hukuk, GNO ≥ 2.72)',
    erasmus: '200+ ortak üniversite · 35+ ülke (AACSB akreditasyonlu İşletme)',
  },
  {
    match: ['tobb ekonomi ve teknoloji'],
    transit: 'Söğütözü — M2 Söğütözü / Ankaray AŞTİ yakınında + Kampüs Ringi',
    transitNote: 'Ankara merkez Söğütözü lokasyonu; metroya 10 dk yürüme/ring',
    prep: 'TOEFL ITP 500 / iBT 61 (Ortak Eğitim öncesi 2. dil destekli)',
    prepNote: 'Yılda 3 dönem sistemi — 3 kez zorunlu ücretli Ortak Eğitim (staj)',
    cap: 'Fakülteler arası aktif ÇAP & Yandal (GNO ≥ 3.00)',
    erasmus: '100+ Erasmus ortağı + 3.500+ kurumla Ortak Eğitim staj ağı',
  },
  {
    match: ['bahcesehir universitesi'],
    transit: 'Beşiktaş Sahil (Güney) — Vapur, T1 Kabataş, M7 Yıldız + Galata/Future',
    transitNote: 'Merkezi Beşiktaş kampüsü; Kemerburgaz Future Kampüsü\'ne düzenli ring',
    prep: 'BAU Proficiency 60+ · TOEFL iBT 72 · YDS/e-YDS 75',
    prepNote: 'İsteğe bağlı BAU Global (Berlin, Washington D.C., Toronto) dönemleri',
    cap: 'Geniş ÇAP & Yandal + CO-OP markalı ders/staj entegrasyonu',
    erasmus: '150+ Erasmus ortağı + BAU Global yurt dışı kampüs ağı',
  },
  {
    match: ['istanbul bilgi universitesi'],
    transit: 'santralistanbul (Eyüpsultan) — T5 Alibeyköy Tramvay + Ücretsiz Kabataş/Mecidiyeköy Ring',
    transitNote: 'Haliç kıyısında santralistanbul kampüsü; gün boyu ücretsiz shuttle',
    prep: 'BİLET 70+ · TOEFL iBT 75 · IELTS 6.0 · FCE/CAE',
    prepNote: 'Arizona State University iş birliği ve İngilizce destekli müfredat',
    cap: 'Sosyal bilimler & İşletme/YBS/Hukuk arası esnek ÇAP & Yandal',
    erasmus: '200+ Avrupa Erasmus ortağı + ASU küresel sertifika programları',
  },
  {
    match: ['yeditepe universitesi'],
    transit: 'M8 Bostancı–Dudullu (Kayışdağı/İçerenköy) + 19F / 14KS İETT',
    transitNote: '26 Ağustos Yerleşimi geniş orman kampüsü; kampüs içi ücretsiz ring',
    prep: 'Yeditepe Proficiency 60+ · TOEFL iBT 79 · YDS 80',
    prepNote: 'İngilizce, Almanca ve Fransızca bölümlere özel ayrı hazırlık okulları',
    cap: '13 fakülte arasında geniş ÇAP & Yandal olanağı (GNO ≥ 3.00)',
    erasmus: '220+ Avrupa Erasmus ortağı (Almanya, Fransa, İtalya yoğun)',
  },
  {
    match: ['kadir has universitesi'],
    transit: 'T5 Cibali Tramvay İstasyonu — doğrudan Cibali Tarihi Kampüs kapısı',
    transitNote: 'Haliç kıyısında Eminönü/Unkapanı\'na birkaç dakika mesafede',
    prep: 'KHAS İYS 60+ · TOEFL iBT 78 · YDS 80',
    prepNote: 'Çekirdek Program (Core) + Proje Tabanlı Eğitim modeli',
    cap: 'İşletme/Ekonomi/YBS/SBUİ/Hukuk arası güçlü ÇAP & Yandal',
    erasmus: '160+ Avrupa Erasmus ortağı',
  },
  {
    match: ['hacettepe universitesi'],
    transit: 'M2 Beytepe Metro → 550 EGO Ring (10 dk) · Sıhhiye (M1/Ankaray)',
    transitNote: 'İİBF ve Hukuk Beytepe ana kampüsünde; metro bağlantılı yoğun ring',
    prep: 'Hacettepe Muafiyet 60+ · TOEFL iBT 72 · YDS 75',
    prepNote: '%100 ve %30 İngilizce/Almanca/Fransızca program seçenekleri',
    cap: 'Fakülte içi/dışı ÇAP & Yandal (GNO ≥ 3.00, kontenjanlı)',
    erasmus: '180+ Erasmus anlaşması (Avrupa\'nın en köklü devlet ağlarından)',
  },
  {
    match: ['yildiz teknik universitesi'],
    transit: 'M1A Davutpaşa–YTÜ Metro — doğrudan kampüs girişi (Beşiktaş Yıldız: M7)',
    transitNote: 'İİBF Davutpaşa ana kampüsünde; metro kapıdan + kampüs içi ücretsiz ring',
    prep: 'YTÜ İYS 60+ · TOEFL iBT 72 · YDS 70',
    prepNote: '%30 ve %100 İngilizce bölümlerde 1 yıl hazırlık veya muafiyet',
    cap: 'İşletme/İktisat/SBUİ↔Mühendislik arası aktif ÇAP & Yandal',
    erasmus: '190+ Avrupa Erasmus ortağı',
  },
  {
    match: ['marmara universitesi'],
    transit: 'M4 Maltepe/Gülsuyu + Marmaray Süreyya Plajı → RTE Külliyesi Ring / Göztepe (M4)',
    transitNote: 'Göztepe ve yeni Maltepe RTE Külliyesi raylı sistem bağlantılı',
    prep: 'Marmara Yeterlik 60+ · TOEFL iBT 72 · YDS 70 (Almanca/Fransızca ayrı)',
    prepNote: 'İngilizce, Almanca ve Fransızca İşletme/SBUİ seçenekleriyle öne çıkar',
    cap: 'Geniş fakülte yelpazesiyle ÇAP & Yandal (GNO ≥ 3.00)',
    erasmus: '200+ Erasmus ortağı (Almanya ve Fransa anlaşmaları çok güçlü)',
  },
  {
    match: ['istanbul universitesi'],
    transit: 'T1 Beyazıt–Kapalıçarşı Tramvay · M2 Vezneciler Metro (3 dk yürüyüş)',
    transitNote: 'Tarihi Beyazıt Merkez Kampüsü (Hukuk, İktisat, SBF) ve Avcılar İşletme (Metrobüs)',
    prep: 'İÜ Yeterlik 60+ · YDS 70 · TOEFL iBT 72',
    prepNote: 'Avcılar İşletme Fakültesi AACSB akredite; Hamburg UOLP Almanca hazırlıklı',
    cap: 'Hukuk, İktisat, SBF ve İşletme arası ÇAP & Yandal (GNO ≥ 3.00)',
    erasmus: '250+ Avrupa Erasmus ortağı + Hamburg Üniversitesi UOLP',
  },
  {
    match: ['ankara universitesi'],
    transit: 'Ankaray Kurtuluş / Kolej (Cebeci SBF & Hukuk · 5 dk yürüyüş)',
    transitNote: 'Mülkiye (SBF) ve Hukuk Cebeci merkez yerleşkesinde; metro/Ankaray yürüyüş mesafesi',
    prep: 'AÜ Yabancı Dil Muafiyet 60+ · YDS 70 · TOEFL iBT 72',
    prepNote: 'İngilizce programlarda hazırlık muafiyeti Gölbaşı/Cebeci biriminde',
    cap: 'SBF & Hukuk bünyesinde köklü ÇAP/Yandal (GNO ≥ 3.00)',
    erasmus: '220+ Erasmus ortağı',
  },
  {
    match: ['ted universitesi'],
    transit: 'Ankaray Kolej / M1–M2 Kızılay — Kolej şehir içi merkez kampüs (3 dk yürüyüş)',
    transitNote: 'Ankara tam merkezinde; ulaşım süresi en kısa vakıf üniversitelerinden',
    prep: 'TEDÜ EPE 70+ · TOEFL iBT 79 · IELTS 6.5',
    prepNote: '%100 İngilizce eğitim ve Liberal Arts ortak çekirdek müfredat',
    cap: 'Çok kolay ÇAP/Yandal & ikincil alan (Secondary Field) sistemi',
    erasmus: '110+ Avrupa Erasmus ortağı',
  },
  {
    match: ['cankaya universitesi'],
    transit: 'M2 Koru Metro → 590/595 EGO + Ücretsiz Eskişehir Yolu Kampüs Ringi',
    transitNote: 'Merkez Kampüs (Turkuaz) ve Balgat Kampüsü arası düzenli servis',
    prep: 'Çankaya Hazırlık Muafiyet 60+ · TOEFL iBT 72 · YDS 70',
    prepNote: 'İngilizce ağırlıklı müfredat; muafiyetle doğrudan 1. sınıf',
    cap: 'Hukuk/İİBF/Mühendislik arası ÇAP & Yandal (GNO ≥ 3.00)',
    erasmus: '90+ Erasmus ortağı',
  },
  {
    match: ['baskent universitesi'],
    transit: 'M2 Koru Metro + Ücretsiz Bağlıca Kampüs Ringi (Sıhhiye/Bahçelievler/Kızılay)',
    transitNote: 'Bağlıca geniş kampüs; sabah–akşam ücretsiz öğrenci otobüs ağı',
    prep: 'Başkent Prof 60+ · TOEFL iBT 72 · YDS 70',
    prepNote: 'Türkçe ve %100 İngilizce program seçenekleri',
    cap: 'Fakülteler arası ÇAP & Yandal (GNO ≥ 3.00)',
    erasmus: '100+ Avrupa Erasmus ortağı',
  },
  {
    match: ['atilim universitesi'],
    transit: 'İncek Kampüsü — Kızılay / Tunus / Ümitköy düzenli kampüs servisleri',
    transitNote: 'İncek yerleşkesine metro aktarmalı EGO ve öğrenci servisleri',
    prep: 'Atılım Prof 60+ · TOEFL iBT 72 · YDS 70',
    prepNote: '%100 İngilizce işletme/ekonomi/hukuk seçenekleri',
    cap: 'ÇAP & Yandal yaygın (GNO ≥ 3.00)',
    erasmus: '110+ Avrupa Erasmus ortağı',
  },
  {
    match: ['izmir ekonomi universitesi'],
    transit: 'M1 Fahrettin Altay / Balçova Metro (5 dk yürüyüş) + ESHOT hatları',
    transitNote: 'Balçova\'da metroya yürüme mesafesinde modern şehir kampüsü',
    prep: 'İEÜ Proficiency 65+ · TOEFL iBT 79 · YDS 75',
    prepNote: '%100 İngilizce + ikinci yabancı dil dersleri (Almanca/Fransızca/İspanyolca)',
    cap: 'İzmir Ticaret Odası destekli ÇAP, Yandal & staj garantili projeler',
    erasmus: '150+ Avrupa Erasmus ortağı',
  },
  {
    match: ['yasar universitesi'],
    transit: 'M1 Bölge Metro İstasyonu — doğrudan Selçuk Yaşar Kampüsü kapısı',
    transitNote: 'Bornova\'da metro çıkışında; ulaşımı en pratik İzmir vakıf kampüsü',
    prep: 'Yaşar FLAT 65+ · TOEFL iBT 79 · YDS 75',
    prepNote: '%100 İngilizce eğitim + ikinci yabancı dil imkânı',
    cap: 'İşletme/Ekonomi/YBS/Hukuk arası esnek ÇAP & Yandal',
    erasmus: '140+ Avrupa Erasmus ortağı',
  },
  {
    match: ['ege universitesi'],
    transit: 'M1 Ege Üniversitesi Metro İstasyonu — doğrudan Bornova ana kampüs içi',
    transitNote: 'İzmir metrosunun kampüs içine girdiği en büyük devlet kampüsü',
    prep: 'Ege Muafiyet 60+ · YDS 70 · TOEFL iBT 72',
    prepNote: 'Türkçe ve %30/%100 İngilizce programlar',
    cap: 'Geniş fakülte havuzuyla ÇAP & Yandal (GNO ≥ 3.00)',
    erasmus: '250+ Avrupa Erasmus ortağı',
  },
  {
    match: ['dokuz eylul universitesi'],
    transit: 'Tınaztepe (Buca) & Dokuzçeşmeler — İZBAN Şirinyer + 171/412/878 ESHOT',
    transitNote: 'Buca İİBF ve Tınaztepe Hukuk/İşletme kampüslerine sık ESHOT hatları',
    prep: 'DEÜ Yeterlik 60+ · YDS 70 · TOEFL iBT 72',
    prepNote: 'İngilizce İşletme Fakültesi (Tınaztepe) ayrı güçlü İngilizce programlı',
    cap: 'İİBF & İşletme/Hukuk arası ÇAP & Yandal',
    erasmus: '200+ Avrupa Erasmus ortağı',
  },
  {
    match: ['anadolu universitesi'],
    transit: 'EsTram Yunus Emre Kampüsü Tramvay — doğrudan kampüs girişi',
    transitNote: 'Eskişehir yürüyüş & bisiklet dostu ana kampüs; şehrin tam kalbinde',
    prep: 'Anadolu Muafiyet 60+ · YDS 70 · TOEFL iBT 72',
    prepNote: 'İngilizce programlarda Yabancı Diller Yüksekokulu hazırlık eğitimi',
    cap: 'Örgün bölümler arası aktif ÇAP & Yandal',
    erasmus: '180+ Avrupa Erasmus ortağı',
  },
  {
    match: ['istanbul medipol universitesi'],
    transit: 'Kavacık Güney/Kuzey — 15BK/121A İETT + Üsküdar/Ümraniye/M2 Ring',
    transitNote: 'FSM Köprüsü çıkışında Kavacık kampüsleri; Avrupa yakasına hızlı geçiş',
    prep: 'Medipol Prof 60+ · TOEFL iBT 72 · YDS 70',
    prepNote: '%100 ve %30 İngilizce İşletme/YBS/Hukuk seçenekleri',
    cap: 'Burs kesilmeden aktif ÇAP & Yandal imkânı (GNO ≥ 3.00)',
    erasmus: '120+ Avrupa Erasmus ortağı',
  },
  {
    match: ['mef universitesi'],
    transit: 'M2 İTÜ–Ayazağa Metro (Maslak) — 5 dk yürüyüş mesafesinde',
    transitNote: 'Maslak iş merkezinin tam göbeğinde; Flipped Learning eğitim modeli',
    prep: 'MEF Proficiency 65+ · TOEFL iBT 79 · IELTS 6.5',
    prepNote: '%100 İngilizce eğitim (Hukuk %30 İngilizce)',
    cap: 'Esnek ÇAP/Yandal + Coursera/Mikro-Kredi entegrasyonu',
    erasmus: '90+ Avrupa & uluslararası değişim ortağı',
  },
  {
    match: ['isik universitesi'],
    transit: 'Şile Kampüsü (Üsküdar/Altunizade/Ümraniye ücretsiz/düzenli ring) + Maslak',
    transitNote: 'Doğa içi Şile ana kampüsü; İstanbul merkezinden düzenli shuttle',
    prep: 'Işık Prof 60+ · TOEFL iBT 72 · YDS 70',
    prepNote: '%100 İngilizce programlarda hazırlık muafiyeti',
    cap: 'İşletme/YBS/Psikoloji/Mühendislik arası ÇAP & Yandal',
    erasmus: '100+ Avrupa Erasmus ortağı',
  },
  {
    match: ['istinye universitesi'],
    transit: 'Vadi İstanbul (M2 Seyrantepe + F3 Havaray) & Topkapı (T1/Metrobüs)',
    transitNote: 'İki ana şehir kampüsü de doğrudan raylı sistem üzerinde',
    prep: 'İstinye Prof 60+ · TOEFL iBT 72 · YDS 70',
    prepNote: 'Türkçe ve %100 İngilizce seçenekler',
    cap: 'Fakülteler arası ÇAP & Yandal (GNO ≥ 3.00)',
    erasmus: '100+ Avrupa Erasmus ortağı',
  },
  {
    match: ['acibadem mehmet ali aydinlar', 'acibadem universitesi'],
    transit: 'M8 Kayışdağı/İçerenköy Metro + Ataşehir İETT hatları',
    transitNote: 'Ataşehir Kerem Aydınlar modern tek kampüs',
    prep: 'Acıbadem Prof 60+ · TOEFL iBT 79 · YDS 75',
    prepNote: 'Psikoloji İngilizce programında hazırlık muafiyeti geçerli',
    cap: 'Psikoloji & Sağlık/Yönetim alanlarında Yandal & ÇAP',
    erasmus: '80+ Avrupa Erasmus ortağı',
  },
];

export function getUniLifeGuide(program) {
  if (!program) return null;
  const uniFold = foldTr(program.university);
  const deptFold = foldTr(program.department);
  const cityFold = foldTr(program.city);
  const langLower = String(program.language || '').toLocaleLowerCase('tr');
  const isForeignLang = /ingilizce|almanca|fransızca|rusça|arapça/.test(langLower);

  const hit = UNI_LIFE_DB.find((item) => item.match.some((m) => uniFold.includes(m)));
  if (hit) {
    const transitText = typeof hit.transitByDept === 'function' ? hit.transitByDept(deptFold, cityFold) : hit.transit;
    return {
      verified: true,
      transit: transitText,
      transitNote: hit.transitNote,
      prep: isForeignLang ? hit.prep : `Türkçe program (Hazırlık zorunlu değil · İsteğe bağlı dil desteği)`,
      prepNote: isForeignLang ? hit.prepNote : `Üniversite muafiyet standardı: ${hit.prep}`,
      cap: hit.cap,
      erasmus: hit.erasmus,
    };
  }

  // Clean general fallback for other Turkish universities
  const cityCap = program.city || 'Şehir merkezi';
  return {
    verified: false,
    transit: `${cityCap} belediye otobüsü / öğrenci kartı ve kampüs ring hatları`,
    transitNote: 'Kampüs yerleşkesi fakülte bazında üniversite web sitesinden teyit edilebilir',
    prep: isForeignLang
      ? 'Üniversite Yabancı Dil Muafiyet Sınavı · YDS 70+ / TOEFL iBT 72+'
      : 'Türkçe eğitim (Zorunlu yabancı dil hazırlığı bulunmaz)',
    prepNote: isForeignLang
      ? 'Muafiyet sınavını geçenler 1 yıllık hazırlığı atlayıp doğrudan 1. sınıfa geçer'
      : 'İsteğe bağlı hazırlık ve Erasmus dil kursları mevcuttur',
    cap: 'YÖK standart ÇAP & Yandal hakkı (Genellikle GNO ≥ 3.00 ve ilk %20 başarı şartı)',
    erasmus: 'Erasmus+ KA131 Avrupa değişim programı ve yurt dışı staj hibesi',
  };
}

export function renderUniLifeGuideCardHtml(program, { escapeHtml = (s) => String(s || '') } = {}) {
  const info = getUniLifeGuide(program);
  if (!info) return '';

  return `<section class="drawer-section uni-life-card" aria-label="Kampüs ulaşım, hazırlık muafiyet, ÇAP ve Erasmus">
    <div class="section-heading">
      <span>Ulaşım · Hazırlık · ÇAP &amp; Erasmus</span>
      <span class="pill ${info.verified ? 'pill-accent' : ''}">${info.verified ? 'Kurumsal Profil' : 'Genel Rehber'}</span>
    </div>
    <div class="uni-life-grid">
      <div class="uni-life-tile">
        <div class="uni-life-kicker">🚇 Kampüs Ulaşım Hattı</div>
        <strong>${escapeHtml(info.transit)}</strong>
        <small>${escapeHtml(info.transitNote)}</small>
      </div>
      <div class="uni-life-tile">
        <div class="uni-life-kicker">🎓 Hazırlık Muafiyet (IELTS / TOEFL)</div>
        <strong>${escapeHtml(info.prep)}</strong>
        <small>${escapeHtml(info.prepNote)}</small>
      </div>
      <div class="uni-life-tile">
        <div class="uni-life-kicker">📚 ÇAP &amp; Yandal Esnekliği</div>
        <strong>${escapeHtml(info.cap)}</strong>
      </div>
      <div class="uni-life-tile">
        <div class="uni-life-kicker">🌍 Erasmus &amp; Değişim Ağı</div>
        <strong>${escapeHtml(info.erasmus)}</strong>
      </div>
    </div>
  </section>`;
}
