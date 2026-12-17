# TercihAtlas — App Store Connect Teslim & Yayın Rehberi (`v1.0.0 · v184`)

Amcanın Apple Developer hesabıyla App Store Connect’e girerken **kopyala-yapıştır** yaparak 10–15 dakikada yayına gönderebileceğin tüm resmi bilgiler, görseller, StoreKit 2 Pro kurulumu ve inceleme notları burada hazır.

---

## 1. Hızlı Kontrol Listesi (Red Yememek İçin Hepsi Hazır)

- [x] **Bundle ID:** `com.tercihatlas.app` · Widget Bundle ID: `com.tercihatlas.app.Widget`
- [x] **Sürüm / Build:** `1.0.0` (Build `1`) · `CAPACITOR_DEBUG = false` (Release)
- [x] **Apple Privacy Manifest (`PrivacyInfo.xcprivacy`):** Hem `App` hem `TercihAtlasWidget` hedeflerine eklendi (`ITMS-91053` uyumlu; `UserDefaults`, `FileTimestamp`, `DiskSpace` beyanları hazır).
- [x] **Native iOS Özellikleri (Guideline 4.2):**
  - **4 Gerçek Native SwiftUI WidgetKit Widget’ı:** `YKS 2027 Geri Sayım` (Ana Ekran + Kilit Ekranı), `Hedef Üniversite & Günlük Motivasyon` (uzun basıp özelleştirilebilir), `İnteraktif Günlük Çalışma Halkaları` (`+20 Soru`, `+1 Etüt`, `+1 Deneme` Ana Ekrandan canlı), `Hızlı Araçlar & YKS 2027 Takvimi` (`tercihatlas://` deep-link ile doğrudan ilgili ekrana atlar).
  - 21.493 resmi 2026 bölümü %100 çevrimdışı cihaz içi veritabanı, Taptic Engine haptik motoru, iOS Paylaşım Ekranı, `SFSafariViewController`, Yerel YKS 2027 Bildirimleri, ÖSYM AİS Kod Giriş Asistanı, 9:16 Hedefim 2027 Poster Üretici, Veli Karnesi ve **Native StoreKit 2** (`TercihAtlasStore`) altyapısı.
- [x] **Hesap & Gizlilik (Guideline 5.1.1 & 5.1.1(v)):** Misafir Modu (kayıt zorunlu değil) + E-posta/Şifre Bulut Eşitleme + Şifre doğrulamalı Uygulama İçi Kalıcı Hesap Silme + Uygulama İçi Çevrimdışı Destek/SSS & Gizlilik ekranları.
- [x] **Resmi Kurum Uyarısı:** "ÖSYM veya YÖK’ün resmi uygulaması değildir" uyarısı uygulama içinde, destek ve gizlilik sayfalarında açıkça yer alır.
- [x] **İkon & Güncel Vitrin Görselleri (`v182+`):** `1024×1024` şeffaflıksız AppIcon + **6 adet iPhone 6.9" (`1320×2868`)** + **6 adet iPad 13" (`2064×2752`)** PNG (`hasAlpha: no`).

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
- **Primary Category:** `Education` (Eğitim)
- **Secondary Category:** `Reference` (Başvuru)
- **Age Rating:** Tüm şiddet/kumar/yetişkin sorularına **None / No** → **`4+`**
- **Content Rights:** **No** *(kamuya açık istatistiksel veriler)*
- **Pricing:** **Free (0 ₺)** *(İsteğe bağlı StoreKit 2 Pro paketleri aşağıda Bölüm 8’de)*

### Mağaza Metinleri (iOS App — Version 1.0.0)
- **Promotional Text (max 170 karakter):**
  ```text
  21.493 lisans ve önlisans bölümü, 4 iOS widget’ı, 81 il haritası, ÖSYM AİS kod asistanı, canlı +Net simülatörü ve çalışma halkaları — reklamsız.
  ```
- **Description (Açıklama):**
  ```text
  TercihAtlas, YKS adaylarının hem sınav hazırlık sürecini hem de üniversite tercih dönemini tek bir temiz, hızlı ve reklamsız ekranda yönetmesi için geliştirilmiş kapsamlı bir öğrencilik uygulamasıdır.

  ÖNE ÇIKAN ÖZELLİKLER
  • 21.493 Resmi 2026 Programı (%100 Çevrimdışı): Tüm SAY, EA, SÖZ, DİL lisans ve TYT önlisans bölümlerini internet olmadan anında ara ve filtrele.
  • 4 Native iOS Ana Ekran & Kilit Ekranı Widget’ı: YKS 2027 Geri Sayım, özelleştirilebilir Hedef Üniversite & Motivasyon, Ana Ekrandan dokunulabilen Günlük Çalışma Halkaları ve Hızlı Başlat / Sınav Takvimi widget’ları.
  • ÖSYM AİS Kod Giriş Asistanı & 24’lü Sihirbaz: 9 haneli ÖSYM kodlarını tek dokunuşla boşluksuz kopyala, girilen sıraları işaretle; Sürpriz / Hedef / Garanti dengesinde baraj korumalı 24’lü taslak üret.
  • 2023–2026 Kalibre Puan Hesaplama, Kırık OBP & Canlı +Net Simülatörü: 16 derslik gerçek ÖSYM katsayılarıyla sıralamanı hesapla, +Net kaydırıcılarıyla yeni açılan tercihlerini anlık gör.
  • Haftalık Çalışma Halkaları, Kurum Deneme PDF & 9:16 Hedefim 2027 Kartı: Dershane PDF’lerinden otomatik net çıkar, haftalık TYT/AYT hedeflerini halkalarla takip et ve hedef posterini Story’de paylaş.
  • 81 İl Türkiye Sıralama Haritası, Yurt & UOLP Bütçesi: Şehirlere göre taban sıralamaları, KYK/özel yurt tarifeleri, vakıf harçları ve ev şehrinden uzaklık avantajını incele.
  • Yan Yana Karşılaştırma & Kişisel Kampüs Karnesi: Bölümleri sıralama, kadro, akreditasyon, kendi kampüs puanların ve Artı/Eksi notlarınla kıyasla.

  Yasal Bildirim: TercihAtlas bağımsız bir öğrencilik uygulamasıdır; ÖSYM veya YÖK’ün resmi uygulaması değildir. Program verileri kamuya açık YÖK Atlas ve üniversite duyurularından derlenmiştir. Kesin tercih işlemlerinde güncel ÖSYM kılavuzu esas alınmalıdır.
  ```
- **Keywords (max 100 karakter):**
  ```text
  yks,tercih,yök atlas,tyt,ayt,sıralama,puan hesaplama,üniversite,bölüm,ösym,dgs,widget,2027
  ```
- **Copyright:** `2026 TercihAtlas`
- **Support URL & Privacy Policy URL:**
  - *(Bölüm 7’deki ücretsiz `tercihatlas.github.io` adımını yaptıktan sonra aşağıdaki temiz adresleri yapıştır — içinde kişisel ismin geçmez!)*
  - **Support URL:** `https://tercihatlas.github.io/support.html` *(henüz geçiş yapmadıysan şimdilik `https://yusufselimeryigit-bit.github.io/tercihatlas/support.html`)*
  - **Privacy Policy URL:** `https://tercihatlas.github.io/privacy.html` *(henüz geçiş yapmadıysan şimdilik `https://yusufselimeryigit-bit.github.io/tercihatlas/privacy.html`)*

---

## 3. App Privacy (Gizlilik Etiketi Cevapları)

1. **"Do you or your third-party partners collect data from this app?"** → **Yes** *(yalnızca isteğe bağlı hesap açanlar için)*
2. **Toplanan Veri Türleri:**
   - **Contact Info → Email Address** *(App Functionality · Linked to User · Tracking: NO)*
   - **Contact Info → Name** *(App Functionality · Linked to User · Tracking: NO)*
   - **User Content → Other User Content** *(tercih listesi, deneme netleri, notlar — App Functionality · Linked to User · Tracking: NO)*
3. Diğer tüm kategoriler → **Hayır**.

---

## 4. App Review Information (Apple İnceleme Ekibi Notu)

- **Sign-in required:** `Yes` (Misafir Modu olsa da bulut eşitlemeyi test edebilmeleri için)
  - **User Name:** `review@tercihatlas.app`
  - **Password:** `TercihReview2027!`
- **Notes (Kopyala-Yapıştır):**
  ```text
  TercihAtlas is an independent Turkish university entrance (YKS) study and preference planning app for students. It is NOT affiliated with or endorsed by ÖSYM or YÖK; all 21,493 undergraduate & associate program statistics are compiled from publicly available YÖK Atlas datasets and university tuition announcements, clearly noted inside Onboarding, Settings, and Privacy Policy.

  How to test:
  1. Guest Mode: Tap "Hesap Oluşturmadan Başla" on the welcome screen — all 21,493 offline programs, 81-province Turkey map, 24-slot ÖSYM slip + AİS code assistant, and score calculator + What-If simulator work immediately without an account.
  2. Signed-in Cloud Sync: Use the demo account (review@tercihatlas.app / TercihReview2027!) via Settings -> "Giriş Yap veya Hesap Oluştur" to test real-time encrypted sync.
  3. Native iOS Features: 4 native SwiftUI WidgetKit widgets (Countdown, Customizable Target Goal, Interactive Study Rings, Quick Tools & Calendar with tercihatlas:// deep links), native StoreKit 2 support (Settings -> TercihAtlas Pro), Taptic Engine haptics, iOS Share Sheet, SFSafariViewController, and on-device Local Notifications.
  4. Account Deletion: Permanent in-app account & cloud data deletion is available under Settings -> "Hesabımı Kalıcı Olarak Sil".
  ```
- **Export Compliance:** `ITSAppUsesNonExemptEncryption = NO` → **No**.

---

## 5. Vitrin Ekran Görüntüleri (Güncel `v182+` Klasörler)

- **iPhone 6.9" (`1320×2868`):** `/Users/apple/github/tercihatlas/appstore-assets/iphone-6.9/` (6 PNG)
- **iPad 13" (`2064×2752`):** `/Users/apple/github/tercihatlas/appstore-assets/ipad-13/` (6 PNG)

---

## 6. Xcode’dan App Store Connect’e Yükleme Adımları (5 Dakika)

1. **Developer Ekibini Seç:** `/Users/apple/github/tercihatlas/ios/App/App.xcodeproj` dosyasını Xcode’da aç → **TARGETS** altında hem **`App`** hem de **`TercihAtlasWidget`** için **Signing & Capabilities → Team** kısmından amcanın ücretli Apple Developer hesabını seç.
2. **App Store Connect Kaydı:** https://appstoreconnect.apple.com → **Apps → `+` → New App** → iOS, Bundle ID `com.tercihatlas.app`, SKU `tercihatlas-ios-2026`.
3. **Archive & Upload:** Üstte **`Any iOS Device (arm64)`** seç → **Product → Archive** → **Distribute App → App Store Connect → Upload**.
4. **İncelemeye Gönder:** 5–10 dk içinde Build görünür → seçip **Submit to App Review** tıkla.

---

## 7. Ücretsiz `tercihatlas.github.io` Kurulumu (Kişisel İsmini Linkten Kaldırma — 2 Dakika)

1. Tarayıcıdan [github.com/organizations/plan](https://github.com/organizations/plan) adresine gir → **Free ($0)** seç.
2. Organization adı olarak **`tercihatlas`** (alınmışsa `tercihatlas-app`) oluştur.
3. Organizasyonun içinde **`tercihatlas.github.io`** adında Public boş bir repo aç.
4. Reponun **Settings → Pages** kısmından `main` dalını aç ve organizasyon adını bana söyle — tek komutla bu projeyi oraya itip `js/ios-native-bridge.js` içindeki `PUBLIC_SITE_BASE` sabitini güncelleyelim.

---

## 8. App Store Connect’te TercihAtlas Pro (StoreKit 2) Gelir Modunu Açma (3 Dakika)

Uygulamadaki native Swift **StoreKit 2** (`TercihAtlasStorePlugin`) kodu **şu an hazır** ve şu iki Ürün Kimliğini (Product ID) otomatik tanır:

1. **YKS 2027 Sezon Paketi (Önerilen — En Yüksek Dönüşüm):**
   - App Store Connect → Uygulaman → **In-App Purchases → `+`**
   - Type: **Non-Consumable** *(Tek Seferlik Ödeme)*
   - Reference Name: `YKS 2027 Sezon Paketi`
   - Product ID: **`com.tercihatlas.pro.season2027`**
   - Fiyat: **149,99 ₺** *(veya 99,99 ₺ lansman fiyatı)*
2. **TercihAtlas Pro Aylık (Opsiyonel Abonelik):**
   - App Store Connect → Uygulaman → **Subscriptions → Subscription Group (`TercihAtlas Pro`) → `+`**
   - Reference Name: `TercihAtlas Pro Aylık`
   - Product ID: **`com.tercihatlas.pro.monthly`**
   - Süre: `1 Month`, Fiyat: **49,99 ₺ / ay**

> **Önemli:** Bu iki ürünü App Store Connect’te oluşturup v1.0 (veya v1.1) ile birlikte incelemeye gönderdiğin anda, uygulama içindeki **Ayarlar → TercihAtlas Pro** ekranı canlı Apple TL fiyatlarını ve gerçek Apple Pay ödeme penceresini **ek kod yazmadan otomatik olarak** açar! Ürünler henüz oluşturulmadıysa ekran “Erken Erişim — Tüm Özellikler Açık” gösterir; kırık ödeme butonu olmadığı için Apple’dan red yemez.
