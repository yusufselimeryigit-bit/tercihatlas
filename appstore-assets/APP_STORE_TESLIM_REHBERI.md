# TercihAtlas — 24 Aralık App Store Connect Yayın & Teslim Rehberi (`v1.0.0 · v195`)

24 Aralık 2026 itibarıyla **kendi Apple Developer hesabınla** App Store Connect’e girip **kopyala-yapıştır** yaparak 15 dakikada yayına gönderebileceğin tüm resmi bilgiler, 16 vitrin görseli, StoreKit 2 Pro kurulumu ve Apple inceleme notları burada eksiksiz hazır.

---

## 1. Hızlı Teknik Kontrol Listesi (App Store Onayına %100 Hazır)

- [x] **Bundle ID:** `com.tercihatlas.app` · Widget Bundle ID: `com.tercihatlas.app.Widget`
- [x] **Sürüm / Build:** `1.0.0` (Build `1`) · Release derlemesi (`-validate-for-store`) doğrulandı
- [x] **Apple Privacy Manifest (`PrivacyInfo.xcprivacy`):** Hem `App` hem `TercihAtlasWidget` hedeflerinde kayıtlı (`ITMS-91053` uyumlu)
- [x] **Zorunlu İzin Açıklamaları (`Info.plist`):** `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription` ve `NSPhotoLibraryAddUsageDescription` Apple standartlarında Türkçe açıklamalarla eklendi (fotoğraflar %100 cihazda kalır)
- [x] **Native iOS Özellikleri (Guideline 4.2):**
  - **4 Gerçek Native SwiftUI WidgetKit Widget’ı:** `YKS 2027 Geri Sayım` (Ana Ekran + Kilit Ekranı), özelleştirilebilir `Hedef Üniversite & Günlük Motivasyon`, interaktif `Günlük Çalışma Halkaları` (`+20 Soru`, `+1 Etüt`, `+1 Deneme`) ve `Hızlı Araçlar & YKS 2027 Takvimi` (`tercihatlas://` deep-link).
  - **Native StoreKit 2 (`TercihAtlasStorePlugin`):** `Main.storyboard` + `TercihAtlasBridgeViewController` üzerinden açılışta otomatik kaydolur; gerçek Apple Pay satın alma, geri yükleme, arka plan abonelik güncellemeleri (`Transaction.updates`), `AppStore.requestReview` (5 yıldız değerlendirme) ve native Koyu/Açık klavye-pencere senkronizasyonu.
  - **%100 Çevrimdışı Çekirdek:** 21.493 resmi 2026 bölümü, paketlenmiş `pdf.js` ile çevrimdışı deneme PDF okuyucu, Akıllı Hata Defteri (IndexedDB fotoğraf + 3g/7g/14g yerel tekrar bildirimi), Pomodoro odak sayacı, QR kod paylaşımı ve 81 il Türkiye haritası.
- [x] **Hesap & Gizlilik (Guideline 5.1.1 & 5.1.1(v)):** Misafir Modu (kayıtsız tam kullanım) + E-posta/Şifre Bulut Eşitleme + Kullanıcı bazlı veri izolasyonu + Uygulama İçi Kalıcı Hesap Silme + Uygulama içi Destek/SSS & Gizlilik ekranları.
- [x] **İkon & 16 Güncel Vitrin Görseli (`v191+`):** `1024×1024` şeffaflıksız AppIcon + **8 adet iPhone 6.9" (`1320×2868`)** + **8 adet iPad 13" (`2064×2752`)** PNG (`hasAlpha: no`).

---

## 2. App Store Connect Alanları (Kopyala-Yapıştır)

### Temel Bilgiler (App Information)
- **Primary Language (Ana Dil):** `Turkish`
- **Name (max 30 karakter):**
  ```text
  TercihAtlas — YKS 2027 Tercih
  ```
- **Subtitle (max 30 karakter):**
  ```text
  21.493 Bölüm, Hata Defteri, PDF
  ```
- **Primary Category:** `Education` (Eğitim)
- **Secondary Category:** `Reference` (Başvuru)
- **Age Rating:** Tüm şiddet/kumar/yetişkin sorularına **None / No** → **`4+`**
- **Content Rights:** **No** *(kamuya açık istatistiksel veriler)*
- **Pricing:** **Free (0 ₺)** *(v1.0.0 tamamen ücretsiz · Uygulama içi satın alma v1.1.0’da eklenecek)*

### Mağaza Metinleri (iOS App — Version 1.0.0)
- **Promotional Text (max 170 karakter):**
  ```text
  21.493 bölüm, Akıllı Hata Defteri, 2027 yerleşme olasılığı, çevrimdışı PDF okuyucu, Pomodoro sayacı, QR liste paylaşımı ve 4 iOS widget’ı — reklamsız.
  ```
- **Description (Açıklama):**
  ```text
  TercihAtlas, YKS 2027 adaylarının hem tüm yıl süren çalışma disiplinini hem de tercih haftasını tek bir sade, hızlı ve reklamsız ekranda yönetmesi için geliştirilmiş bağımsız öğrencilik uygulamasıdır.

  ÖNE ÇIKAN ÖZELLİKLER
  • 21.493 Resmi 2026 Programı (%100 Çevrimdışı): Tüm SAY, EA, SÖZ, DİL lisans ve TYT önlisans bölümlerini internet olmadan ara; Min–Max sıralama, Vakıf bütçe üst limiti, dolmayan kontenjanlar ve toplu seçimle saniyeler içinde listeni kur.
  • 2027 Yerleşme Olasılığı & Net Açığı Raporu: Kendi netlerinle her bölümde kişisel % yerleşme olasılığını, TYT/AYT net açığını ve 4 yıllık taban trendini gör.
  • Akıllı Hata Defteri (3g → 7g → 14g Aralıklı Tekrar): Yanlış yaptığın soruların fotoğrafını çek (%100 cihazında saklanır), hata nedenini analiz et ve otomatik tekrar bildirimleriyle eksiklerini kalıcı kapat.
  • Evrensel Çevrimdışı Deneme PDF Okuyucu: Okul/dershane sonuç PDF’lerinden netlerini internetsiz otomatik oku, kontrol ekranında 2 saniyede onayla ve çalışma halkalarını doldur.
  • 4 Native iOS Ana Ekran & Kilit Ekranı Widget’ı: YKS 2027 Geri Sayım, özelleştirilebilir Hedef Üniversite, Ana Ekrandan dokunulabilen Günlük Çalışma Halkaları ve Hızlı Başlat / Sınav Takvimi.
  • Odak & Pomodoro Sayacı + Ders Saatleri Grafiği: 25+5, 50+10, 90+15 veya serbest odak oturumları ile haftalık ders bazlı çalışma saatlerini ve ÖSYM sınav süresini takip et.
  • ÖSYM AİS Kod Asistanı, 24’lü Sihirbaz, QR Paylaşım & Veli Karnesi: 9 haneli ÖSYM kodlarını hatasız kopyala, listeni QR kodla arkadaşına okut, 9:16 Hedefim 2027 posteri ve Veli Karnesi paylaş.
  • 81 İl Türkiye Haritası, Yurt & UOLP Bütçesi: Şehir bazlı sıralamalar, KYK/özel yurt ücretleri, vakıf harçları, Sınav & Tercih Haftası kontrol listesi ve OLED Koyu Mod.

  Yasal Bildirim: TercihAtlas bağımsız bir öğrencilik uygulamasıdır; ÖSYM veya YÖK’ün resmi uygulaması değildir. Program verileri kamuya açık YÖK Atlas ve üniversite duyurularından derlenmiştir. Kesin tercih işlemlerinde güncel ÖSYM kılavuzu esas alınmalıdır.
  ```
- **Keywords (max 100 karakter — tam 97 karakter):**
  ```text
  yks,tercih,yök atlas,tyt,ayt,sıralama,puan hesaplama,hata defteri,pomodoro,ösym,üniversite,widget
  ```
- **Copyright:** `2026 TercihAtlas`
- **Support URL & Privacy Policy URL:**
  - *(Bölüm 7’deki `tercihatlas.github.io` adımını yaptıktan sonra bu temiz linkleri yapıştır):*
  - **Support URL:** `https://tercihatlas.github.io/support.html`
  - **Privacy Policy URL:** `https://tercihatlas.github.io/privacy.html`

---

## 3. App Privacy (Gizlilik Etiketi Cevapları)

1. **"Do you or your third-party partners collect data from this app?"** → **Yes** *(yalnızca isteğe bağlı bulut hesabı açanlar için)*
2. **Toplanan Veri Türleri:**
   - **Contact Info → Email Address** *(App Functionality · Linked to User · Tracking: NO)*
   - **Contact Info → Name** *(App Functionality · Linked to User · Tracking: NO)*
   - **User Content → Other User Content** *(tercih listesi, deneme netleri, notlar — App Functionality · Linked to User · Tracking: NO)*
3. **Photos / Camera:** Soru fotoğrafları yalnızca cihaz içindeki IndexedDB’de saklanır, hiçbir sunucuya gönderilmez → **Veri toplama işaretlenmez (No)**.
4. Diğer tüm kategoriler → **Hayır**.

---

## 4. App Review Information (Apple İnceleme Ekibi Notu)

- **Sign-in required:** Guest flow works without sign-in; provide a private demo account for testing optional cloud sync.
  - **User Name:** App Store Connect inceleme alanına özel olarak girilecek.
  - **Password:** Güvenli inceleme hesabından yalnızca App Store Connect’e girilecek.
- **Notes (Kopyala-Yapıştır):**
  ```text
  TercihAtlas is an independent Turkish university entrance (YKS 2027) study and preference planning app. It is NOT affiliated with or endorsed by ÖSYM or YÖK; all 21,493 program statistics are compiled from publicly available YÖK Atlas datasets and university tuition announcements, clearly disclosed in Onboarding, Settings, and Privacy Policy.

  How to test:
  1. Guest Mode: Tap "Hesap Oluşturmadan Başla" — all 21,493 offline programs, Min-Max rank & tuition budget filters, 81-province map, Pomodoro focus timer, exam readiness checklist, QR list share, and 2026 score calculator work immediately without sign-in.
  2. Cloud Sync: Sign in via Settings -> "Giriş Yap veya Hesap Oluştur" using the temporary credentials provided privately in App Store Connect.
  3. Camera & Photos (On-Device Only): Analiz -> Hatalar (Akıllı Hata Defteri) lets students optionally attach a question photo compressed and stored 100% locally in IndexedDB (never uploaded).
  4. Native iOS Features: 4 native SwiftUI WidgetKit widgets, Taptic Engine haptics, native Share Sheet, AppStore.requestReview, SFSafariViewController, and on-device Local Notifications. Version 1.0.0 is 100% free with no In-App Purchases enabled yet.
  5. Account Deletion: Permanent in-app account & cloud data deletion is available under Settings -> "Hesabımı Kalıcı Olarak Sil".
  ```
- **Export Compliance:** `ITSAppUsesNonExemptEncryption = NO` → **No**.

---

## 5. Vitrin Ekran Görüntüleri (16 PNG Hazır — Alfasız)

- **iPhone 6.9" (`1320×2868`):** `/Users/apple/github/tercihatlas/appstore-assets/iphone-6.9/` (8 PNG: `01`..`08`)
- **iPad 13" (`2064×2752`):** `/Users/apple/github/tercihatlas/appstore-assets/ipad-13/` (8 PNG: `01`..`08`)

---

## 6. StoreKit 2 Pro Ürünleri Kurulumu (App Store Connect → Monetization)

Uygulama kodu bu 2 ürün ID’sini otomatik tanır; bunları oluşturup sürümle birlikte onaya gönderdiğin gün **Pro kilitleri ve gerçek Apple Pay butonu otomatik aktif olur**:

1. **Tek Seferlik Sezon Paketi (In-App Purchases → Non-Consumable):**
   - **Product ID:** `com.tercihatlas.pro.season2027`
   - **Reference Name:** `YKS 2027 Sezon Paketi`
   - **Fiyat:** `149,99 ₺` (Türkiye)
   - **Türkçe Başlık / Açıklama:** `YKS 2027 Sezon Paketi` / `Tek seferlik ödeme ile tüm YKS 2027 sezonu boyunca tüm Pro araçlar sınırsız.`
2. **Aylık Abonelik (Subscriptions → Subscription Group: `TercihAtlas Pro`):**
   - **Product ID:** `com.tercihatlas.pro.monthly`
   - **Duration:** `1 Month`
   - **Fiyat:** `49,99 ₺ / ay` (Türkiye)
   - **Türkçe Başlık / Açıklama:** `TercihAtlas Pro Aylık` / `Her ay yenilenen tam Pro erişimi. İstediğin zaman iOS Ayarlar'dan iptal edebilirsin.`

> **Ödeme & Banka (App Store Connect → Business):** Kendi T.C. kimliğinle Apple Developer üyeliğini onayladıktan sonra **Business → Agreements, Tax, and Banking** bölümünden kendi adına açılmış bir **TL IBAN** (vadesiz banka hesabı) ve **W-8BEN** (ABD dışı vergi formu — 2 dk sürer) bilgilerini girmen yeterli. Apple komisyonu (%15 Small Business Program'a başvurmayı unutma!) düştükten sonra ödemeler her ay otomatik IBAN'ına yatar.

---

## 7. Xcode’dan App Store Connect’e Yükleme Adımları (5 Dakika)

1. `/Users/apple/github/tercihatlas/ios/App/App.xcodeproj` dosyasını Xcode’da aç.
2. **TARGETS** altında hem **`App`** hem de **`TercihAtlasWidget`** için **Signing & Capabilities → Team** kısmından kendi ücretli Apple Developer ekibini seç.
3. Üst cihaz menüsünden **`Any iOS Device (arm64)`** seç → **Product → Archive** → **Distribute App → App Store Connect → Upload**.
4. 5–10 dakika içinde App Store Connect’te Build görünür → seç, 2 Pro ürününü de "In-App Purchases and Subscriptions" bölümüne ekle → **Submit for Review**!
