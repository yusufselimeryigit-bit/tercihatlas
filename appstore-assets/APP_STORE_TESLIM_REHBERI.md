# TercihAtlas — App Store Connect Teslim & Yayın Rehberi (`v1.0.0`)

Yarın amcanın Apple Developer hesabıyla App Store Connect’e girerken **kopyala-yapıştır** yaparak 10–15 dakikada yayına gönderebileceğin tüm resmi bilgiler, görseller ve inceleme notları burada hazır.

---

## 1. Hızlı Kontrol Listesi (Red Yememek İçin Hepsi Hazır)

- [x] **Bundle ID:** `com.tercihatlas.app` *(App Store Connect’te meşgulse `com.tercihatlas.yks` yapabilirsin)*
- [x] **Sürüm / Build:** `1.0.0` (Build `1`) · `CAPACITOR_DEBUG = false` (Release)
- [x] **Native iOS Özellikleri (Guideline 4.2):** 21.493 bölüm cihaz içi çevrimdışı veritabanı, **Native Swift `WidgetKit` Ana Ekran & Kilit Ekranı YKS 2027 Geri Sayım Widget'ı**, gerçek Taptic Engine (`@capacitor/haptics`), Native iOS Paylaşım Ekranı (`@capacitor/share`), `SFSafariViewController` (`@capacitor/browser`), Yerel YKS 2027 Bildirimleri (`@capacitor/local-notifications`), ÖSYM Deneme Kronometresi, Tek Tıkla Veli & Rehberlik Karnesi.
- [x] **Hesap & Gizlilik (Guideline 5.1.1 & 5.1.1(v)):** Misafir Modu (kayıt zorunlu değil) + E-posta/Şifre Bulut Eşitleme + Şifre doğrulamalı Uygulama İçi Kalıcı Hesap Silme.
- [x] **Resmi Kurum Uyarısı:** "ÖSYM veya YÖK’ün resmi uygulaması değildir" uyarısı hem uygulama içinde hem gizlilik/destek sayfalarında mevcut.
- [x] **İkon & Görseller:** `1024×1024` şeffaflıksız AppIcon + **6 adet iPhone 6.9" (`1320×2868`)** + **6 adet iPad 13" (`2064×2752`)** vitrin görseli (`appstore-assets/` klasöründe).

---

## 2. App Store Connect Alanları (Kopyala-Yapıştır)

### Temel Bilgiler (App Information)
- **Primary Language (Ana Dil):** `Turkish`
- **Name (Uygulama Adı — max 30 karakter):**
  ```text
  TercihAtlas — YKS Tercih
  ```
- **Subtitle (Alt Başlık — max 30 karakter):**
  ```text
  21.493 Bölüm, Harita & Sıralama
  ```
- **Primary Category (Birincil Kategori):** `Education` (Eğitim)
- **Secondary Category (İkincil Kategori):** `Reference` (Başvuru)
- **Age Rating (Yaş Derecelendirmesi):** Tüm şiddet/kumar/yetişkin sorularına **None / No** de → **`4+`** çıkar.
- **Content Rights:** Does your app contain third-party content? → **No** *(kamuya açık istatistiksel veriler)*.
- **Pricing (Fiyat):** **Free (0 ₺)** *(v1.0 ücretsiz & reklamsız)*

---

### Mağaza Metinleri (iOS App — Version 1.0.0)

- **Promotional Text (Tanıtım Metni — max 170 karakter):**
  ```text
  21.493 lisans ve önlisans bölümü, 81 il sıralama haritası, 24’lü ÖSYM taslak sihirbazı, baraj kalkanı ve 2023–2026 YKS puan hesaplama — tamamen ücretsiz ve reklamsız.
  ```

- **Description (Açıklama):**
  ```text
  TercihAtlas, YKS adaylarının üniversite ve bölüm tercih sürecini tek bir temiz, hızlı ve reklamsız ekranda planlaması için geliştirilmiş kapsamlı bir öğrencilik uygulamasıdır.

  ÖNE ÇIKAN ÖZELLİKLER
  • 21.493 Resmi 2026 Programı (Çevrimdışı): Tüm SAY, EA, SÖZ, DİL lisans ve TYT önlisans bölümlerini internet olmadan anında ara ve filtrele.
  • 4 Yıllık Taban Trendi & 2027 Tahmini Bandı: 2023–2026 taban sıralama/puan grafikleri, kontenjan değişimleri ve özel ÖSYM (Bk.) koşul özetleri.
  • ÖSYM Başarı Sırası Baraj & Koşul Kalkanı: Tıp (50K), Diş Hekimliği (80K), Hukuk & Eczacılık (100K), Mimarlık (250K), Mühendislik & Öğretmenlik (300K) barajları ile sağlık/hazırlık/UOLP uyarıları otomatik gösterilir.
  • 24’lü Resmi ÖSYM Taslak Sihirbazı: Puan türüne, sıralamana, şehir ve bütçe tercihine göre Sürpriz / Hedef / Garanti dengesinde 24’lü taslak oluştur.
  • 81 İl İnteraktif Türkiye Sıralama Haritası & Ev Şehri Bütçesi: Şehirlere göre taban sıralamaları, aylık öğrenci yaşam maliyetini ve ev şehrinden uzaklığı tek bakışta gör.
  • 2023–2026 Kalibre YKS Puan & Sıralama Motoru: 16 derslik gerçek ÖSYM katsayılarıyla ham/yerleştirme puanını ve çok yıllı sıralamanı hesapla; deneme gelişimini takip et.
  • TYT Önlisans → DGS Geçiş Haritası: 2 yıllık bölümlerden DGS ile geçiş yapılabilen 4 yıllık lisans bölümlerini tek dokunuşla keşfet.
  • Vakıf, UOLP (Çift Diploma) & Enflasyon Simülatörü: Yıllık öğrenim ücretlerini, burs şartlarını ve 4–5 yıllık toplam eğitim maliyetini şeffafça hesapla.
  • Yerel YKS 2027 Hatırlatıcıları & Şifreli Bulut Eşitleme: İster kayıt olmadan (Misafir Modu) kullan, ister ücretsiz hesabınla iPhone, iPad ve Mac arasında eşitle.

  Yasal Bildirim: TercihAtlas bağımsız bir öğrencilik uygulamasıdır; ÖSYM veya YÖK’ün resmi uygulaması değildir. Program verileri kamuya açık YÖK Atlas ve üniversite duyurularından derlenmiştir. Kesin tercih işlemlerinde güncel ÖSYM kılavuzu esas alınmalıdır.
  ```

- **Keywords (Anahtar Kelimeler — max 100 karakter, boşluksuz virgülle):**
  ```text
  yks,tercih,yök atlas,tyt,ayt,sıralama,puan hesaplama,üniversite,bölüm,ösym,dgs,tercih robotu,2027
  ```

- **Support URL (Destek Adresi):**
  ```text
  https://yusufselimeryigit-bit.github.io/tercihatlas/support.html
  ```

- **Marketing URL (Pazarlama Adresi — isteğe bağlı):**
  ```text
  https://yusufselimeryigit-bit.github.io/tercihatlas/
  ```

- **Privacy Policy URL (Gizlilik Politikası):**
  ```text
  https://yusufselimeryigit-bit.github.io/tercihatlas/privacy.html
  ```

- **Copyright (Telif Hakkı):**
  ```text
  2026 TercihAtlas
  ```

---

## 3. App Privacy (Gizlilik Etiketi Cevapları)

App Store Connect → **App Privacy** bölümünde şu şekilde işaretle:
1. **"Do you or your third-party partners collect data from this app?"** → **Yes, we collect data from this app** *(yalnızca isteğe bağlı hesap açanlar için)*.
2. **Data Types (Toplanan Veri Türleri):**
   - **Contact Info → Email Address** *(App Functionality — Linked to User — Tracking: **NO**)*
   - **Contact Info → Name** *(App Functionality — Linked to User — Tracking: **NO**)*
   - **User Content → Other User Content** *(tercih listesi, deneme netleri, notlar — App Functionality — Linked to User — Tracking: **NO**)*
3. **Diğer tüm kategoriler** (Location, Diagnostics, Advertising, Analytics, Purchases vb.) → **İşaretleme (Hayır)**.

---

## 4. App Review Information (Apple İnceleme Ekibine Verilecekler)

- **Sign-in required:** İşaretle (`Yes` — opsiyonel olsa da giriş özelliğini test edebilmeleri için hazır demo hesabı ver):
  - **User Name (E-posta):** `review@tercihatlas.app`
  - **Password (Şifre):** `TercihReview2027!`
- **Notes (İngilizce İnceleme Notu — Kopyala-Yapıştır):**
  ```text
  TercihAtlas is an independent Turkish university entrance (YKS) study and preference planning app for students. It is NOT affiliated with or endorsed by ÖSYM or YÖK; all 21,493 undergraduate & associate program statistics are compiled from publicly available YÖK Atlas datasets and university tuition announcements, clearly noted inside Onboarding, Settings, and Privacy Policy.

  How to test:
  1. Guest Mode: Tap "Hesap Oluşturmadan Başla" on the welcome screen — all 21,493 offline programs, 81-province Turkey map, 24-slot draft wizard, and score calculator work immediately without an account.
  2. Signed-in Cloud Sync: Use the provided demo account (review@tercihatlas.app / TercihReview2027!) via Settings -> "Giriş Yap veya Hesap Oluştur" to test real-time encrypted sync with 6 preloaded university preferences and sample exams.
  3. Native iOS Features: Includes native Taptic Engine haptics, iOS Share Sheet (detail view & preference slip), SFSafariViewController for external links, and on-device Local Notifications (Settings -> "YKS 2027 Hatırlatıcı Bildirimleri" -> "Test Bildirimi Gönder (5 sn)").
  4. Account Deletion: Permanent in-app account & cloud data deletion is available under Settings -> "Hesabımı Kalıcı Olarak Sil" (please avoid deleting the shared demo account if possible, or test deletion with a newly created test account).
  ```
- **Export Compliance (İhracat Uyumluluğu):** `Info.plist` içinde `ITSAppUsesNonExemptEncryption = NO` tanımlı; sorarsa **No** seç.

---

## 5. Vitrin Ekran Görüntüleri (Hazır Klasörler)

App Store Connect → **Previews and Screenshots** bölümüne şu iki klasördeki 6’şar görseli sürükleyip bırak:
- **iPhone 6.9" Display (`1320×2868`):**
  `/Users/apple/github/tercihatlas/appstore-assets/iphone-6.9/`
- **iPad 13" Display (`2064×2752`):**
  `/Users/apple/github/tercihatlas/appstore-assets/ipad-13/`

---

## 6. Yarın Amcanın Yanında Xcode’dan Yükleme Adımları (5 Dakika)

1. **Amcanın Hesabıyla Giriş:**
   - Ya amcan seni **App Store Connect → Users and Access → `+`** üzerinden kendi Apple ID’nle **App Manager** olarak ekler (en kolayı — kendi Mac’inden yüklersin),
   - Ya da Xcode → **Settings → Accounts → `+`** ile amcanın Apple Developer hesabını ekle.
2. **Xcode’da Projeyi Aç:**
   - `/Users/apple/github/tercihatlas/ios/App/App.xcodeproj`
   - Sol sütunda mavi **App** projesine tıkla → **TARGETS** altında sırasıyla hem **`App`** hem de **`TercihAtlasWidget`** için **Signing & Capabilities → Team** kısmından **amcanın ücretli Apple Developer ekibini** seç *(ikisinde de aynı Team seçili olmalı)*.
3. **App Store Connect’te Uygulama Kaydı Aç:**
   - https://appstoreconnect.apple.com → **Apps → `+` → New App**
   - Platform: **iOS**, Name: `TercihAtlas — YKS Tercih`, Primary Language: `Turkish`, Bundle ID: `com.tercihatlas.app`, SKU: `tercihatlas-ios-2026`.
4. **Archive Al ve Yükle:**
   - Xcode’da üst ortadaki cihaz seçiciden **`Any iOS Device (arm64)`** seç *(iPhone değil!)*.
   - Üst menüden **Product → Archive** tıkla (~30 sn sürer).
   - Açılan Organizer penceresinde **Distribute App → App Store Connect → Upload** de.
5. **İncelemeye Gönder:**
   - 5–10 dk içinde build App Store Connect’te görünür → **Version 1.0.0** sayfasından Build’i seç, yukarıdaki metinleri & ekran görüntülerini yapıştır → **Add for Review → Submit to App Review**!
   - *(Genellikle 12–48 saat içinde onaylanır.)*
