# Nuvio — kapsamlı yeniden tasarım raporu

Tarih: 11 Aralık 2026 · Derleme: `be160e3` (GitHub Actions, "APK ve IPA derle")

## 1. Ne değişti?

Nuvio artık yalnızca kart çevirme uygulaması değil. Her ders, öğrenme yöntemleri karıştırılarak
adım adım öğretiliyor. Bunun yanında şunlar geldi:
- Genel Kültür keşfi;
- yeni ana sayfa sırası;
- karışık alıştırma;
- 8 ana ekran widget'ı;
- editör onaylı trend hattı.

Ayrıca iOS derlemesi ilk kez gerçekten çalışır hale geldi.

## 2. Hangi dosyalar?

| Alan | Dosyalar |
| --- | --- |
| Yöntem, etkinlik, keşif içeriği | `content-src/methods.mjs`, `activities.mjs`, `facts.mjs`, `sources.mjs` → `src/data/*.json` (`scripts/build-content.mjs` denetler) |
| Servisler | `src/services/learning.ts`, `discover.ts`, `widgets.ts`, `quiz.ts` (karışık) |
| Ekranlar | `src/app/ogren/[id].tsx`, `yontemler.tsx`, `yontem/[id].tsx`, `kesif.tsx`, `(tabs)/index.tsx`, `icerik/[id].tsx` |
| Bileşenler | `src/components/learning/ActivityView.tsx`, `FactInteraction.tsx`, `evidence.ts` |
| Widget'lar | `src/widgets/*` (iOS/Android görünümleri, eşitleme), `plugins/withWidgetLinks.js`, `app.json` |
| Veritabanı | `src/db/schema.ts` (göç 4: `activity_results`, `fact_views`) |
| Trend hattı | `scripts/trends/*`, `docs/TREND_HATTI.md` |
| Derleme | `.github/workflows/derle.yml`, `scripts/ios/patch-expo-modules-jsi.mjs` |
| Testler | `tests/learning.test.ts`, `widgets.test.ts`, `trends.test.ts`, `tests/e2e-web/e2e.js` |

## 3. Tamamlanan özellikler

- **11 öğrenme yöntemi (A–K):** her yöntem şunları gösterir: nasıl çalışır, amacı, nerede uygulanır, kanıt düzeyi, kaynakları ve senin kullanım istatistiğin.
  - Kanıtı sınırlı olanlar "sınırlı" diye işaretli.
  - Öğrenme stilleri ve beyin egzersizi vaatleri yok.
- **Ders akışı:** 17 etkinlik türü var, her derste en az iki yöntem kullanılıyor. Akış her zaman bir hatırlama sorusuyla bitiyor.
  - 6 kategoride 61 elle yazılmış etkinlik var.
  - Etkinliği olmayan 208 ders, kart ve sorulardan otomatik akış alıyor.
- **Keşif:**
  - 23 kaynaklı kart: 17'sinin kaynak künyesi doğrulandı, 6'sı taslak ve öyle etiketli.
  - Görmediğin kartlar önce gelir, tepkine göre kişiselleşir.
  - Açıklama, sen cevap verene kadar gizli kalır.
- **Ana sayfa sırası:** bugün, plan, günün şaşırtıcı bilgisi, öğrenme tekniği, rastgele keşif, devam et, kategoriler.
- **Karışık alıştırma:** açtığın konulardan sırayla soru seçer (aralıklı karışık uygulama).
- **8 widget (iOS küçük/orta/büyük, Android):**
  - Günün Bilgisi, Rastgele Genel Kültür, Günün Kelimesi, Bugün Ne Öğrenmeliyim?, Öğrenme Serim, Günlük Hedefim, Hafıza Egzersizi, Günün Sorusu.
  - Veriler cihazdan gelir, internet gerekmez. Kişisel kartlar widget'ta gösterilmez.
  - Dokununca ilgili ekran açılır.
- **YouTube trend hattı:** yalnızca resmi API kullanılır, anahtar ortam değişkeninden okunur. Anahtar yoksa çalışmaz, sahte veri üretmez. Her aday editör onayı bekler.

## 4. Düzeltilen hatalar

- **Önceki IPA'ların hiçbiri gerçek değildi.** Nuvio IPA'ları 516 baytlık boş dosyalardı; iş akışındaki `|| true` hatayı gizliyordu. Daha önce iPhone için verilen çalışan dosyalar eski LEXICON uygulamasınındı. Artık hata gizlenmiyor; IPA boyutu ve içindeki çalıştırılabilir dosya denetleniyor.
- **iOS derleme hatası:** expo-modules-jsi 58.0.24, Xcode 26.1–26.3'te Swift 6 veri yarışı hatası veriyordu. Tek satırlık, sürüme kilitli bir düzeltme eklendi; ilk denenen Swift 5 modu işe yaramadı.
- **Benim neden olduğum bir derleme hatası:** `build` klasörünü silmek React Native codegen dosyalarını da siliyordu. Bu klasöre artık dokunulmuyor, Xcode çıktısı ayrı bir klasöre (DerivedData) yazılıyor.
- **Ekran ve içerik hataları:**
  - Benzetme adımında "sınır" etiketi iki kez yazılıyordu.
  - Keşif kartı cevabı soru sorulmadan gösteriyordu.
  - Tek yöntemli kalan 3 ders vardı (mind-logic-2, psy-cog-memory, time-1).
- **Kod denetimi (lint) hataları:** efekt içinde durum değiştirme, render sırasında ref okuma, render içinde bileşen tanımlama.

## 5. Geçen testler

| Test | Sonuç |
| --- | --- |
| İçerik denetimi (`npm run content:check`) | Geçti |
| Tip kontrolü + lint | Geçti |
| Birim/entegrasyon testleri (gerçek SQLite) | **111/111** |
| Web uçtan uca (Playwright, 82 denetim, 320 px taşma dahil) | **82/82**, konsol hatası 0 (widget'lardan önceki kodla; widget'lar web'de çalışmaz) |
| GitHub Actions "Kontrol" iş akışı | Geçti |
| Android APK derlemesi | Geçti (32,9 MB, widget alıcıları içinde) |
| iOS IPA derlemesi | Geçti (14,8 MB, arm64, widget eklentisi içinde) |

## 6. Tamamlanmayanlar ve doğrulanamayanlar

- **Gerçek cihaz testi yapılmadı.** Uygulama ve widget'lar iPhone'da ya da Android telefonda açılmadı. Özellikle şunlar cihazda denenmeli:
  - Widget görünümü ve dokununca açılan ekran.
  - Android 14 ve sonrasında, dokunuşun uygulamayı arka plandan açabilmesi.
- **İmzasız IPA ve App Group:** iOS widget'ı uygulamayla veriyi App Group üzerinden paylaşır. Sideloadly/AltStore bu yetkiyi korumazsa widget boş kalabilir.
- **İlk açılış:** widget'lar uygulama ilk açılıncaya kadar içerik göstermez.
- **Keşif alanları:** teknoloji, kültürler, uzay, tarih, bilim, hayvanlar, beden, psikoloji ve arkeoloji alanlarında kart var. Sanat, edebiyat, coğrafya ve icatlar için henüz kart yok.
- **Doğrulanamayan kaynaklar:** "Tarihte bugün" kartlarının web kaynakları (NASA NSSDCA, Nobel) bu ortamdan açılamadığı için taslak kaldı.
- **Trend hattı:** gerçek YouTube API'sine istek atılmadı (anahtar yok). Instagram hattı kurulmadı; nedeni `TREND_HATTI.md`'de.
- **Editör onayı:** hiçbir ders ya da kart editör onaylı değil (bkz. `ICERIK_DOGRULAMA.md`).

## 7. Android ve iOS'ta nasıl çalıştırılır?

- **Android:** `Nuvio.apk` dosyasını telefona at, "bilinmeyen kaynaklardan yükleme" iznini ver ve kur. Widget eklemek için ana ekrana uzun bas → Widget'lar → Nuvio.
- **iPhone:** `Nuvio.ipa` imzasızdır. Windows'ta Sideloadly (ya da AltStore) ile kendi Apple kimliğinle imzalayıp kur. Ücretsiz Apple kimliğiyle imza 7 günde bir yenilenir. Kurduktan sonra uygulamayı bir kez aç, sonra ana ekrana uzun bas → + → Nuvio.
- **Expo Go:** yöntemler, keşif ve ana sayfa çalışır; widget'lar Expo Go'da çalışmaz.
- **Dosyalar:** her `main` gönderiminde GitHub Actions yeni APK/IPA üretir ve `derlemeler` dalına koyar.

## 8. Gereken API anahtarları ve hesaplar

| Ne | Gerekli mi? | Not |
| --- | --- | --- |
| Uygulamanın kendisi | Hayır | Tamamen çevrimdışı; hesap yok. |
| GitHub | Var | Derleme ücretsiz Actions ile. |
| Apple kimliği | iPhone kurulumu için | Ücretsiz kimlik yeter (7 gün). App Store/TestFlight için ücretli Apple Developer Program gerekir; başlatılmadı. |
| YouTube Data API anahtarı | Yalnızca trend hattı için | Google Cloud Console'dan; `.env` içine `YOUTUBE_API_KEY`. Uygulamaya girmez. |
| Instagram (Meta) | Şimdilik yok | Resmi erişim işletme hesabı ve uygulama incelemesi ister. |
| Expo/EAS | İsteğe bağlı | `npx.cmd eas-cli@latest login` ve `init` senin yapman gerekir; hiçbir EAS derlemesi ya da ücretli plan başlatılmadı. |
