/**
 * TercihAtlas — ÇAP / Yandal, Yatay Geçiş (Ek Madde-1 & GNO) & Career Pathways Guide (v164)
 * Offline, zero-dependency domain intelligence covering all 21,493 SAY / EA / SÖZ / DİL / TYT programs.
 */

const PROFILES = [
  {
    id: 'cs-ai',
    match: /bilgisayar\s*müh|yazılım\s*müh|yapay\s*zeka|veri\s*bilimi|siber\s*güvenlik|bilişim\s*sistemleri\s*müh/i,
    cap: ['Endüstri Mühendisliği', 'Elektrik-Elektronik Müh.', 'Matematik', 'Ekonomi / İşletme'],
    yandal: ['Veri Bilimi / İstatistik', 'Finans / Girişimcilik', 'Robotik & Kontrol'],
    privateRoles: ['Yazılım & Yapay Zeka Mühendisi', 'Bulut / DevOps Mimarı', 'Ürün Yöneticisi (PM)', 'Siber Güvenlik Uzmanı'],
    publicExams: 'SAVUNMA SANAYİİ (ASELSAN/TUSAŞ/HAVELSAN), TÜBİTAK, KPSS-B Mühendis, ALES + YDS (Akademi)',
    transferNote: 'Mühendislik fakültesi içi (Elektrik-Elektronik, Endüstri, Yazılım) kurum içi GNO geçişi ve Ek Madde-1 en esnek alanlardandır.',
    globalNote: 'Yüksek uluslararası uzaktan çalışma (remote) ve yurt dışı yüksek lisans/kariyer hareketliliği; MÜDEK akreditasyonu + İngilizce müfredat büyük avantaj sağlar.',
  },
  {
    id: 'eee',
    match: /elektrik|elektronik|haberleşme|mekatronik|kontrol\s*ve\s*otomasyon/i,
    cap: ['Bilgisayar Mühendisliği', 'Makine Mühendisliği', 'Fizik / Matematik', 'Endüstri Mühendisliği'],
    yandal: ['Gömülü Sistemler / Yazılım', 'Enerji Sistemleri', 'İşletme'],
    privateRoles: ['Gömülü Sistem & Donanım Mühendisi', 'Otomasyon / Robotik Mühendisi', 'Enerji & Şebeke Mühendisi', 'Telekom / Ar-Ge Uzmanı'],
    publicExams: 'Savunma Sanayii Ar-Ge, TEİAŞ / EÜAŞ / TCDD (KPSS), TÜBİTAK, ALES',
    transferNote: 'Bilgisayar, Yazılım ve Makine Mühendisliği ile 1. sınıf ortak ders oranı çok yüksek olduğu için kurum içi geçişte ders saydırmak kolaydır.',
    globalNote: 'Yarı iletken, otomotiv, savunma ve yenilenebilir enerji sektörlerinde Avrupa ve Körfez ülkelerinde yüksek talep görür.',
  },
  {
    id: 'industrial',
    match: /endüstri\s*müh|işletme\s*müh/i,
    cap: ['Bilgisayar Mühendisliği', 'Ekonomi / İktisat', 'İşletme', 'Matematik / İstatistik'],
    yandal: ['Veri Analitiği', 'Finans Mühendisliği', 'Tedarik Zinciri'],
    privateRoles: ['İş Analisti & Veri Bilimci', 'Tedarik Zinciri / Operasyon Yöneticisi', 'Yönetim Danışmanı (MBB/Big4)', 'Ürün & Büyüme Yöneticisi'],
    publicExams: 'Merkez Bankası / SPK / BDDK Uzmanlıkları, KPSS Mühendis, ALES (MBA / YL)',
    transferNote: 'Hem mühendislik hem İİBF fakülteleriyle güçlü ÇAP köprüsü kurabilen en çok yönlü bölümlerden biridir.',
    globalNote: 'Danışmanlık, e-ticaret, lojistik ve fintech şirketlerinde global rotasyon ve MBA programlarına kabul oranı yüksektir.',
  },
  {
    id: 'mech-aero',
    match: /makine\s*müh|otomotiv|havacılık|uzay\s*müh|uçak\s*müh|gemi\s*inşaat|enerji\s*sistemleri/i,
    cap: ['Endüstri Mühendisliği', 'Elektrik-Elektronik Müh.', 'Metalurji ve Malzeme Müh.', 'Bilgisayar Müh.'],
    yandal: ['Mekatronik / Robotik', 'Enerji Yönetimi', 'İşletme'],
    privateRoles: ['Ar-Ge & CAD/CAE Tasarım Mühendisi', 'Üretim & Kalite Mühendisi', 'Havacılık / Otomotiv Sistem Mühendisi', 'Enerji Proje Yöneticisi'],
    publicExams: 'TUSAŞ / TEI / ROKETSAN / Baykar, TCDD / DSİ / BOTAŞ (KPSS), ALES',
    transferNote: 'Mühendislik temel dersleri (Statik, Termodinamik, Matematik) ortak olduğundan üniversiteler arası GNO yatay geçişinde yüksek ders uyumu vardır.',
    globalNote: 'Almanya başta olmak üzere Avrupa otomotiv, savunma ve makine sanayisinde MÜDEK akreditasyonlu diplomalar doğrudan tanınır.',
  },
  {
    id: 'civil-arch',
    match: /inşaat\s*müh|mimarlık|iç\s*mimar|şehir\s*ve\s*bölge|peyzaj|harita\s*müh/i,
    cap: ['İnşaat Mühendisliği ↔ Mimarlık', 'Endüstriyel Tasarım', 'Şehir ve Bölge Planlama', 'İşletme'],
    yandal: ['Gayrimenkul Değerleme', 'Sürdürülebilir Yapı / BIM', 'Kentsel Tasarım'],
    privateRoles: ['Proje & Tasarım Mimarı / Mühendisi', 'BIM & Dijital İkiz Uzmanı', 'Şantiye / İnşaat Proje Yöneticisi', 'Gayrimenkul Geliştirme Uzmanı'],
    publicExams: 'Çevre Şehircilik / Karayolları / DSİ / Belediyeler (KPSS), SPK Değerleme Lisansı',
    transferNote: 'Mimarlık için 250.000, Mühendislik için 300.000 ÖSYM başarı sırası barajı yatay geçişte (Ek Madde-1 dahil) de aranır.',
    globalNote: 'BIM (Revit) + İngilizce portfolyo ile uluslararası taahhüt firmaları ve Avrupa tasarım stüdyolarında geniş iş alanı bulunur.',
  },
  {
    id: 'medicine',
    match: /^tıp\b|tıp\s*\(/i,
    cap: ['Tıp yoğun klinik programı nedeniyle ÇAP nadirdir', 'MD-PhD (Bütünleşik Doktora)'],
    yandal: ['Biyoinformatik / Sağlık Yönetimi (seçili fakülteler)'],
    privateRoles: ['Uzman Hekim (Özel Hastane / Klinik)', 'Akademisyen & Klinik Araştırmacı', 'İlaç / MedTech Medikal Direktör'],
    publicExams: 'DHY (Mecburi Hizmet), TUS (Tıpta Uzmanlık Sınavı), YDUS, USMLE / PLAB / FSP (Yurt Dışı)',
    transferNote: 'Tıp fakültelerinde ilk 50.000 barajı zorunludur; klinik öncesi dönemde (1–3. sınıf) kurumlar arası yatay geçiş daha uygundur.',
    globalNote: 'TEPDAD / WFME akreditasyonuna sahip fakülteler ABD (ECFMG/USMLE), İngiltere (PLAB) ve Almanya denklik süreçlerinde kritik avantaj sağlar.',
  },
  {
    id: 'dent-pharm',
    match: /diş\s*hekimliği|eczacılık/i,
    cap: ['Biyoloji / Kimya (seçili üniversiteler)', 'İşletme (Eczacılık için)'],
    yandal: ['Biyoteknoloji', 'Sağlık Yönetimi', 'Kozmetoloji / Farmakoloji'],
    privateRoles: ['Serbest Diş Hekimi / Klinik Sahibi veya Eczacı', 'İlaç Ar-Ge & Ruhsatlandırma Uzmanı', 'Klinik Araştırma Koordinatörü'],
    publicExams: 'DUS (Diş Hekimliği Uzmanlık) / EUS (Eczacılık Uzmanlık), Sağlık Bakanlığı Atamaları',
    transferNote: 'Diş Hekimliği (80.000) ve Eczacılık (100.000) ÖSYM barajları yatay geçişte de geçerlidir; uygulama yoğunluğu nedeniyle 2. sınıf geçişi idealdir.',
    globalNote: 'İlaç sanayii (Ar-Ge, medikal işler, ruhsatlandırma) uluslararası şirketlerde İngilizce bilen mezunlar için çok güçlü bir kariyer hattıdır.',
  },
  {
    id: 'health-lisans',
    match: /hemşirelik|ebelik|fizyoterapi|beslenme|diyetetik|odyoloji|ergoterapi|dil\s*ve\s*konuşma|veteriner/i,
    cap: ['Sağlık Yönetimi', 'Psikoloji', 'Beslenme ↔ Fizyoterapi (uygun fakülteler)'],
    yandal: ['Sağlık Kurumları İşletmeciliği', 'Spor Bilimleri', 'Çocuk Gelişimi'],
    privateRoles: ['Klinik Uzman / Özel Hastane Kadroları', 'Danışmanlık & Rehabilitasyon Merkezi', 'Medikal Ürün / Klinik Eğitim Uzmanı'],
    publicExams: 'KPSS Sağlık Lisans Atamaları (Yüksek kadro hacmi), ALES (Yüksek Lisans / Uzmanlık)',
    transferNote: 'Sağlık Bilimleri Fakültesi içinde benzer müfredatlı bölümler arası GNO yatay geçişi ve Ek Madde-1 sıkça kullanılır.',
    globalNote: 'Hemşirelik, Fizyoterapi ve Veterinerlik alanlarında Almanya, İngiltere ve Kuzey Avrupa’da dil yeterliliğiyle yüksek istihdam açığı bulunur.',
  },
  {
    id: 'law',
    match: /^hukuk\b|hukuk\s*\(/i,
    cap: ['Ekonomi / İktisat', 'Uluslararası İlişkiler', 'Siyaset Bilimi', 'İşletme'],
    yandal: ['Bilişim & Teknoloji Hukuku', 'Felsefe / Sosyoloji', 'Finans'],
    privateRoles: ['Kurumsal / Şirketler & M&A Avukatı', 'Bilişim, KVKK & Rekabet Hukuku Danışmanı', 'Serbest Avukat & Arabulucu'],
    publicExams: 'HMGS (Hukuk Mesleklerine Giriş Sınavı — Zorunlu!), Hakimlik & Savcılık, Kaymakamlık, KPSS-A',
    transferNote: 'Hukuk için 100.000 ÖSYM barajı yatay geçişte de geçerlidir; mevzuat dersleri ortak olduğu için fakülteler arası geçişte kredi kaybı azdır.',
    globalNote: 'Uluslararası tahkim, ticaret ve teknoloji hukukunda İngilizce + LL.M (yurt dışı yüksek lisans) çok yüksek gelir potansiyeli yaratır.',
  },
  {
    id: 'econ-biz',
    match: /işletme|iktisat|ekonomi|maliye|uluslararası\s*ticaret|finans|bankacılık|sigortacılık|lojistik\s*yönetimi|çalışma\s*ekonomisi/i,
    cap: ['İktisat ↔ İşletme', 'Yönetim Bilişim Sistemleri (YBS)', 'Endüstri Mühendisliği', 'Hukuk / Uluslararası İlişkiler'],
    yandal: ['Veri Bilimi / İstatistik', 'Finansal Piyasalar', 'Psikoloji / Pazarlama'],
    privateRoles: ['Yönetim Danışmanı / Strateji Uzmanı', 'Yatırım Bankacılığı & Kurumsal Finans', 'Denetim & Vergi (Big4) · Marka / Ürün Yöneticisi', 'İş & Veri Analisti'],
    publicExams: 'KPSS-A (TCMB, SPK, BDDK, Hazine, Sayıştay, Müfettişlik), SMMM, SPK Düzey 3, CFA',
    transferNote: 'İİBF ortak havuz dersleri sayesinde 2. sınıfta üniversite içi ÇAP yapmak ve başka bir üniversiteye GNO ile geçmek en rahat alanlardan biridir.',
    globalNote: 'AACSB / EQUIS akreditasyonu, İngilizce/Almanca/Fransızca eğitim ve Erasmus + çift diploma (UOLP) global şirketlerde büyük fark yaratır.',
  },
  {
    id: 'mis',
    match: /yönetim\s*bilişim|bilgisayar\s*ve\s*öğretim|bilişim\s*sistemleri\s*ve\s*teknolojileri/i,
    cap: ['İşletme / Ekonomi', 'İstatistik / Veri Bilimi', 'Endüstri Mühendisliği (uygun vakıflar)'],
    yandal: ['Yazılım Geliştirme', 'Dijital Pazarlama & UX', 'Finans'],
    privateRoles: ['İş & Sistem Analisti', 'Yazılım / Full-Stack Geliştirici', 'Ürün Yöneticisi (Product Manager)', 'BI / Veri Analisti & ERP Danışmanı'],
    publicExams: 'KPSS-B Bilişim Kadroları, Banka MT & BT Uzmanlığı Sınavları, ALES',
    transferNote: 'EA puanıyla teknoloji sektörüne açılan en hızlı köprüdür; İİBF bölümlerinden Ek Madde-1 veya GNO ile geçiş talebi yüksektir.',
    globalNote: 'İş bilgisi + yazılım hibrit profili sayesinde Avrupa ve ABD teknoloji şirketlerinde PM / Business Analyst rollerine doğrudan geçiş yapılabilir.',
  },
  {
    id: 'psych-pdr',
    match: /psikoloji|rehberlik\s*ve\s*psikolojik|sosyoloji|felsefe|sosyal\s*hizmet/i,
    cap: ['Sosyoloji / Felsefe', 'İşletme (İK & Pazarlama)', 'Hukuk', 'Çocuk Gelişimi / PDR'],
    yandal: ['Nörobilim / Bilişsel Bilimler', 'İnsan Kaynakları', 'Veri & Araştırma Yöntemleri'],
    privateRoles: ['Klinik / Uzman Psikolog (YL sonrası)', 'İnsan Kaynakları & Yetenek Yönetimi (HRBP)', 'UX Araştırmacısı & Tüketici Davranış Analisti'],
    publicExams: 'KPSS (Sağlık / Aile Bakanlığı / MEB Rehber Öğretmenlik), ALES (Klinik Psikoloji YL şartı)',
    transferNote: 'Psikoloji için lisans sonrası yüksek lisans (özellikle Klinik/Endüstriyel) kritik olduğundan akredite (TPD) ve araştırma odaklı bölüm seçimi önemlidir.',
    globalNote: 'Kullanıcı deneyimi (UX Research) ve örgütsel psikoloji alanları İngilizce bilen mezunlar için küresel ölçekte hızla büyümektedir.',
  },
  {
    id: 'ir-pol',
    match: /uluslararası\s*ilişkiler|siyaset\s*bilimi|kamu\s*yönetimi/i,
    cap: ['Ekonomi / İktisat', 'Hukuk', 'Tarih / Sosyoloji', 'İşletme'],
    yandal: ['Avrupa Birliği Çalışmaları', 'Veri & Politika Analizi', 'Medya ve İletişim'],
    privateRoles: ['Kurumsal İlişkiler & Kamu Politikaları Uzmanı', 'Uluslararası STK / BM / AB Proje Koordinatörü', 'Risk & Strateji Analisti'],
    publicExams: 'Dışişleri Bakanlığı (Meslek Memurluğu), Kaymakamlık, İdari Hakimlik, KPSS-A Uzmanlıkları, YDS',
    transferNote: 'İİBF içi ortak 1. sınıf dersleri nedeniyle İktisat ve İşletme ile ÇAP yapmak oldukça yaygındır.',
    globalNote: 'İkinci yabancı dil (Fransızca, Almanca, İspanyolca) + Erasmus deneyimi diplomasi ve uluslararası kuruluşlarda belirleyicidir.',
  },
  {
    id: 'teaching',
    match: /öğretmenliği|özel\s*eğitim/i,
    cap: ['Psikoloji / PDR', 'Türkçe / Edebiyat / Tarih', 'Okul Öncesi ↔ Özel Eğitim'],
    yandal: ['Eğitim Teknolojileri', 'Çocuk Gelişimi', 'Özel Eğitim Destek'],
    privateRoles: ['Özel Okul & Kolej Öğretmeni', 'Eğitim İçeriği / EdTech Tasarımcısı', 'Özel Eğitim & Rehabilitasyon Uzmanı'],
    publicExams: 'MEB-AGS (Akademi Giriş Sınavı) / KPSS Öğretmenlik Atamaları, ALES',
    transferNote: 'Öğretmenlik programlarında 300.000 ÖSYM başarı sırası barajı (Ek Madde-1 yatay geçiş dahil) zorunludur.',
    globalNote: 'Özellikle İngilizce, Özel Eğitim ve Okul Öncesi öğretmenlikleri uluslararası okullarda ve çevrim içi eğitim platformlarında yüksek talep görür.',
  },
  {
    id: 'media-gastro',
    match: /iletişim|radyo|sinema|televizyon|halkla\s*ilişkiler|reklamcılık|gazetecilik|yeni\s*medya|gastronomi|turizm/i,
    cap: ['İşletme / Pazarlama', 'Sosyoloji / Psikoloji', 'Görsel İletişim Tasarımı'],
    yandal: ['Dijital Pazarlama', 'Girişimcilik', 'Veri & Medya Analitiği'],
    privateRoles: ['Dijital Pazarlama & Marka Yöneticisi', 'İçerik, Prodüksiyon & Kreatif Direktör', 'Şef / F&B Yöneticisi (Gastronomi) · Kurumsal İletişim'],
    publicExams: 'TRT / İletişim Başkanlığı / Kültür Bakanlığı (KPSS), ALES',
    transferNote: 'SÖZ puan türünde staj ağı, stüdyo/mutfak altyapısı ve büyük şehir sektörel bağlantıları geçiş kararında en kritik faktörlerdir.',
    globalNote: 'Portfolyo ve dil odaklı sektörler olduğu için uluslararası ajanslar, otel zincirleri ve global içerik stüdyolarına geçiş yüksektir.',
  },
  {
    id: 'lang',
    match: /dili\s*ve\s*edebiyatı|mütercim|tercümanlık|dilbilim|çeviribilim|turizm\s*rehberliği|amerikan\s*kültürü/i,
    cap: ['Uluslararası İlişkiler', 'İşletme / Turizm', 'İkinci Bir Yabancı Dil / Edebiyat', 'İletişim'],
    yandal: ['Dijital Yerelleştirme (Localization)', 'Pedagojik Formasyon', 'Pazarlama'],
    privateRoles: ['Lokalizasyon & Oyun/Yazılım Çeviri Uzmanı', 'Uluslararası İletişim & Dış Ticaret Uzmanı', 'Konferans Tercümanı & Eğitmen'],
    publicExams: 'YDS / YÖKDİL, MEB Öğretmenlik (Formasyon/AGS), Dışişleri / Bakanlık Tercümanlık (KPSS)',
    transferNote: 'DİL puan türünde ikinci yabancı dil seçmeli havuzu geniş olan üniversitelere geçiş yapmak kariyer değerini katlar.',
    globalNote: 'Yüksek dil hakimiyetiyle yurt dışı yüksek lisans, uluslararası müşteri başarı yönetimi (CSM) ve global içerik rollerine hızlı geçiş sağlanır.',
  },
  {
    id: 'tyt-tech',
    match: /bilgisayar\s*programcılığı|bilişim\s*güvenliği|web\s*tasarımı|yapay\s*zeka\s*operatör|elektrik\s*\(|mekatronik|makine\s*\(|otomotiv\s*teknolojisi|sivil\s*havacılık|uçak\s*teknolojisi/i,
    cap: ['Aynı MYO içindeki diğer teknik önlisans programlarıyla sınırlı ÇAP'],
    yandal: ['Önlisansta asıl dikey yükselme yolu: DGS ile 4 Yıllık Mühendislik / YBS'],
    privateRoles: ['Yazılım / Teknik Destek & Saha Teknikeri', 'CNC, Otomasyon & Bakım Teknikeri', 'Havacılık / Kabin & Yer Hizmetleri Uzmanı'],
    publicExams: 'DGS (Dikey Geçiş Sınavı — Mühendislik/YBS), KPSS Önlisans (Çift yıllarda), SHGM Sertifikaları',
    transferNote: '2 yıllık önlisans programları arası Ek Madde-1 ile geçiş mümkündür; 4 yıllık lisansa geçmek için DGS (veya yeniden YKS) gerekir.',
    globalNote: 'Uygulamalı teknik sertifikalar ve yabancı dil ile Avrupa’da nitelikli tekniker (Ausbildung / Blue Card) geçiş yolları oldukça açıktır.',
  },
  {
    id: 'tyt-health',
    match: /ilk\s*ve\s*acil|anestezi|tıbbi\s*görüntüleme|ağız\s*ve\s*diş|eczane\s*hizmetleri|ameliyathane|diyaliz|fizyoterapi\s*\(|optisyenlik|tıbbi\s*laboratuvar|radyoterapi|patoloji/i,
    cap: ['MYO içi sınırlı önlisans ÇAP imkanı'],
    yandal: ['DGS ile Hemşirelik, Acil Yardım ve Afet Yönetimi veya Sağlık Yönetimi (4 Yıllık)'],
    privateRoles: ['Paramedik / Anestezi / Görüntüleme Teknikeri', 'Özel Hastane & Tanı Merkezi Sağlık Teknikeri', 'Optisyen / Eczane Teknikeri'],
    publicExams: 'KPSS Önlisans Sağlık Atamaları (Yüksek kadro), DGS (4 Yıllık Sağlık Lisansına Geçiş)',
    transferNote: 'MYO Sağlık programları arasında Ek Madde-1 ile geçiş yapılabilir; 4 yıllık Hemşirelik/FTR için DGS kullanılır.',
    globalNote: 'Hızlı mezuniyet (2 yıl) + klinik staj deneyimiyle iş gücü piyasasına en erken giriş sağlayan alanlardandır.',
  },
];

function resolveCareerProfile(p) {
  const dept = String(p?.department || '');
  const group = String(p?.deptGroup || '');
  const hay = `${dept} ${group}`;
  for (const prof of PROFILES) {
    if (prof.match.test(hay)) return prof;
  }

  const pt = String(p?.scoreType || '').toUpperCase();
  const isTyt = pt === 'TYT' || p?.isOnlisans;
  if (isTyt) {
    return {
      cap: ['Aynı Meslek Yüksekokulu (MYO) içindeki uyumlu önlisans programları'],
      yandal: ['Önlisansta temel yükselme yolu: DGS ile 4 yıllık lisans tamamlama'],
      privateRoles: ['Alan Teknikeri & Operasyon Uzmanı', 'Özel Sektör Uygulama / Saha Personeli', 'Kendi İşini Kurma & Mesleki Sertifikasyon'],
      publicExams: 'KPSS Önlisans (Çift yıllarda), DGS (4 Yıllık Lisansa Dikey Geçiş)',
      transferNote: 'TYT puanıyla diğer önlisans programlarına Ek Madde-1 yatay geçişi yapılabilir; 4 yıllık lisansa geçmek için DGS gerekir.',
      globalNote: '2 yılda uygulamalı meslek edinip erken iş deneyimi kazanma ve isterken DGS ile lisans tamamlama avantajı sunar.',
    };
  }
  if (pt === 'SAY') {
    return {
      cap: ['Matematik / İstatistik', 'Bilgisayar veya Endüstri Mühendisliği', 'İşletme / Ekonomi'],
      yandal: ['Veri Analitiği', 'Proje Yönetimi', 'Yabancı Dil / Akademik Araştırma'],
      privateRoles: ['Ar-Ge & Analiz Uzmanı', 'Sektörel Mühendis / Uzman', 'Proje & Kalite Yönetimi'],
      publicExams: 'KPSS-B Lisans, TÜBİTAK / Bakanlık Uzmanlıkları, ALES (Yüksek Lisans)',
      transferNote: 'Sayısal temel derslerin ortaklığı sayesinde 1. sınıf sonunda kurum içi GNO geçişi ve Ek Madde-1 oldukça esnektir.',
      globalNote: 'İngilizce yeterliliği ve proje/staj portfolyosu ile uluslararası Ar-Ge ve yüksek lisans programlarına kabul şansı yüksektir.',
    };
  }
  if (pt === 'SÖZ') {
    return {
      cap: ['Tarih / Sosyoloji / Edebiyat', 'İletişim & Yeni Medya', 'Halkla İlişkiler'],
      yandal: ['Dijital İçerik & Medya', 'Kültür Yönetimi', 'Eğitim / Formasyon'],
      privateRoles: ['İçerik, Editörlük & Yayıncılık', 'Kurumsal İletişim & Medya Uzmanı', 'Kültür, Sanat & Eğitim Kurumları'],
      publicExams: 'KPSS Lisans, MEB-AGS (Formasyon uygunluğuna göre), Kültür/Basın Kurumları, ALES',
      transferNote: 'Sözel fakülteler arası ortak ders yapısı sayesinde GNO veya Ek Madde-1 ile geçişte ders uyumu yüksektir.',
      globalNote: 'Yabancı dil + dijital medya/üretim yetkinliği ile uluslararası yayıncılık, akademi ve medya kuruluşlarında alan açılır.',
    };
  }
  return {
    cap: ['İşletme / İktisat', 'Uluslararası İlişkiler', 'Yönetim Bilişim Sistemleri', 'Psikoloji / Sosyoloji'],
    yandal: ['Veri Analizi', 'Finans / Pazarlama', 'Yabancı Dil & İletişim'],
    privateRoles: ['Kurumsal Uzman & İş Analisti', 'Pazarlama, Finans veya İK Uzmanı', 'Danışmanlık & Proje Yönetimi'],
    publicExams: 'KPSS-A / KPSS-B, Banka & Kurum Müfettişlikleri, ALES + YDS',
    transferNote: 'Fakülte içi ortak dersler sayesinde 2. sınıfta ÇAP/Yandal ve Ek Madde-1 yatay geçiş seçenekleri geniştir.',
    globalNote: 'Yabancı dilde eğitim + Erasmus ve staj deneyimi mezuniyet sonrası kurumsal kariyer hızını doğrudan belirler.',
  };
}

export function renderCareerAndTransferCardHtml(p, { escapeHtml, formatScore }) {
  if (!p) return '';
  const prof = resolveCareerProfile(p);
  const pt = String(p.scoreType || 'EA').toUpperCase();
  const isTyt = pt === 'TYT' || p.isOnlisans;
  const scoreText = p.latestScore ? (formatScore ? formatScore(p.latestScore) : String(p.latestScore)) : null;
  const lang = String(p.language || 'Türkçe');
  const isForeignLang = !/türkçe/i.test(lang);
  const accred = p.accreditation ? String(p.accreditation) : '';

  const ekMaddeHint = scoreText
    ? `Bu bölüme yerleştiğinde YKS puanın <strong>${escapeHtml(scoreText)}</strong> ve altında kalan diğer ${isTyt ? 'önlisans' : 'lisans'} programlarına (baraj şartını sağladığın sürece) <strong>not ortalamasına bakılmaksızın 1 kez Ek Madde-1 yatay geçiş</strong> hakkın olur.`
    : `Yerleştiğin yılki YKS puanın, geçmek istediğin bölümün o yılki taban puanına eşit veya yüksekse <strong>not ortalamasına bakılmaksızın 1 kez Ek Madde-1 yatay geçiş</strong> hakkın vardır.`;

  return `
    <section class="detail-section career-transfer-card" id="careerTransferCard" aria-label="ÇAP, Yatay Geçiş ve Kariyer Rehberi">
      <div class="ct-head">
        <div>
          <h4 class="ct-title">ÇAP, Yatay Geçiş &amp; Kariyer Yolları</h4>
          <p class="ct-sub">${isTyt ? 'Önlisans geçiş kuralları ve mezuniyet sonrası kariyer haritası' : 'Çift Anadal (ÇAP), Yandal, Ek Madde-1 yatay geçiş ve kariyer özeti'}</p>
        </div>
        <span class="pill pill-accent">${escapeHtml(pt)}</span>
      </div>

      <div class="ct-tabs" role="tablist" aria-label="Kariyer ve geçiş sekmeleri">
        <button type="button" class="ct-tab-btn is-active" data-ct-tab="cap">${isTyt ? 'Dikey & Yan Alan' : 'ÇAP & Yandal'}</button>
        <button type="button" class="ct-tab-btn" data-ct-tab="transfer">Yatay Geçiş</button>
        <button type="button" class="ct-tab-btn" data-ct-tab="career">Kariyer &amp; Sınav</button>
      </div>

      <div class="ct-pane is-active" data-ct-pane="cap">
        <div class="ct-block">
          <div class="ct-label">${isTyt ? 'Önlisans Seçenekleri' : 'En Uygun Çift Anadal (ÇAP) Kombinasyonları'}</div>
          <div class="ct-chips">
            ${prof.cap.map((c) => `<span class="ct-chip ct-chip-blue">${escapeHtml(c)}</span>`).join('')}
          </div>
        </div>
        <div class="ct-block">
          <div class="ct-label">${isTyt ? '4 Yıllığa Yükselme' : 'Önerilen Yandal Alanları'}</div>
          <div class="ct-chips">
            ${prof.yandal.map((y) => `<span class="ct-chip">${escapeHtml(y)}</span>`).join('')}
          </div>
        </div>
        <div class="ct-rule-note">
          ${isTyt
            ? '<strong>YÖK Kuralı:</strong> 2 yıllık önlisans programlarından 4 yıllık lisansa geçmek için mezuniyet yılı <strong>DGS</strong> kullanılır; ÇAP imkanı aynı MYO içindeki programlarla sınırlıdır.'
            : '<strong>Genel YÖK ÇAP/Yandal Şartı:</strong> ÇAP için genellikle 3. veya 5. yarıyıl başında <strong>min. 3.00–3.25 GNO</strong> ve sınıfın ilk <strong>%20</strong>’sinde olmak; Yandal için <strong>min. 2.50 GNO</strong> gerekir (üniversite senatosuna göre değişebilir).'}
        </div>
      </div>

      <div class="ct-pane" data-ct-pane="transfer">
        <div class="ct-info-row">
          <span class="ct-badge ct-badge-green">Ek Madde-1</span>
          <div>
            <strong>Merkezi Yerleştirme Puanıyla Yatay Geçiş</strong>
            <p>${ekMaddeHint}</p>
          </div>
        </div>
        <div class="ct-info-row">
          <span class="ct-badge ct-badge-blue">GNO İle</span>
          <div>
            <strong>Kurum İçi / Kurumlar Arası Başarı Geçişi</strong>
            <p>${escapeHtml(prof.transferNote)}</p>
          </div>
        </div>
      </div>

      <div class="ct-pane" data-ct-pane="career">
        <div class="ct-block">
          <div class="ct-label">Öne Çıkan Kariyer Rolleri</div>
          <div class="ct-chips">
            ${prof.privateRoles.map((r) => `<span class="ct-chip ct-chip-green">${escapeHtml(r)}</span>`).join('')}
          </div>
        </div>
        <div class="ct-info-row">
          <span class="ct-badge ct-badge-amber">Sınav / Kamu</span>
          <div>
            <strong>Mezuniyet Sonrası Sınavlar &amp; Kamu</strong>
            <p>${escapeHtml(prof.publicExams)}</p>
          </div>
        </div>
        <div class="ct-info-row">
          <span class="ct-badge ct-badge-purple">Global</span>
          <div>
            <strong>Dil &amp; Uluslararası Avantaj${accred ? ` · ${escapeHtml(accred)}` : ''}${isForeignLang ? ` · ${escapeHtml(lang)}` : ''}</strong>
            <p>${escapeHtml(prof.globalNote)}</p>
          </div>
        </div>
      </div>
    </section>
  `;
}
