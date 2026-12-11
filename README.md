# Nuvio — kısa zamanları öğrenmeye dönüştüren mikro öğrenme uygulaması

*Keşfet • Öğren • Geliş.*

- Tasarım sistemi "Soft Purple": renkler, boşluklar ve yazı ölçüleri `src/theme/tokens.ts` dosyasında; ikonlar tek aile (Ionicons).
- Uygulama kimliği: `com.serkan469.nuvio` (iOS ve Android).
- Expo slug ve bağlantı şeması: `nuvio`.
- Yerel veritabanı: `nuvio.db`.

React Native + Expo SDK 58 + TypeScript + Expo Router + Expo SQLite. Hedef: iOS ve Android. Tamamen çevrimdışı çalışır; sunucu ya da hesap gerekmez.

6 ana alan: **Zihin ve Zekâ Gelişimi · Yabancı Diller · Genel Kültür · Psikoloji ve İnsan Davranışları · Felsefe ve Eleştirel Düşünce · İletişim ve Kişisel Gelişim**. Uygulama IQ artışı vaat etmez; psikoloji içerikleri yalnızca eğitim amaçlıdır, tanı ya da tedavi yerine geçmez.

> **Expo Go bir geliştirme/deneme aracıdır, yayın sürümü değildir.** Mağazaya çıkacak Android (AAB/APK) ve iOS (IPA) dosyaları EAS Build ya da yerel derleme ile üretilir; bkz. [Derleme](#derleme-android--ios).

## Özellikler

| Sekme | İçerik |
|---|---|
| **Tanıtım (ilk açılış)** | İlgi alanları (çoklu seçim), günlük süre (5/10/15/20 dk), dil başına CEFR seviyesi (A1–C2), isteğe bağlı hatırlatma. Her adım atlanabilir; hesap gerekmez. |
| **Ana Sayfa** | Sırasıyla: "Bugün ne öğreniyoruz?" ve günlük hedef, **kişisel günlük plan** (gerekçeli), günün şaşırtıcı bilgisi, günün öğrenme tekniği, rastgele keşif, devam et, hızlı işlemler (kart, test, karışık alıştırma, tekrar), kategoriler, haftalık özet. Seri göstergesi isteğe bağlıdır. |
| **Öğren (ders akışı)** | Bir dersi kartlardan ibaret olmayan adımlarla öğretir: tahmin et, hikâye, benzetme (sınırıyla), eşleştirme, sıralama, boşluk doldurma, kendi cümlenle açıkla, senaryo, karşılaştırma, zihin haritası, zaman çizelgesi, dinleme, diyalog, Sokratik soru, hafıza ve dikkat egzersizi. Akış her zaman bir hatırlama sorusuyla biter. |
| **Öğrenme yöntemleri** | 11 yöntem (A–K): nasıl çalışır, amacı, uygulamada nerede, kanıt düzeyi (güçlü / orta / sınırlı) ve kaynakları; kendi kullanım istatistiğin. |
| **Keşif (Genel Kültür)** | Rastgele ama kişiselleşen kaynaklı kartlar: önce görmediklerin, tepkine göre alan ağırlığı (Beğendim / Daha fazla böyle / İlgimi çekmedi), cevaplamadan açıklama gizli, "Tarihte bugün" için dürüst tarih etiketi. |
| **Ana ekran widget'ları** | 8 widget (iOS ve Android): Günün Bilgisi, Rastgele Genel Kültür, Günün Kelimesi, Bugün Ne Öğrenmeliyim?, Öğrenme Serim, Günlük Hedefim, Hafıza Egzersizi, Günün Sorusu. Dokununca ilgili ekran açılır. Expo Go'da çalışmaz (APK/IPA ya da geliştirme derlemesi gerekir). |
| **Keşfet** | 6 ana kategori ve 29 alt kategori, arama (Türkçe harf ve aksan farkı gözetmez), kategori ve seviye filtresi, kategori ve konu testleri |
| **Kartlarım** | Tekrar edilecekler (aralıklı tekrar), kaydedilen kelimeler, favori dersler, kişisel kartlar, yanlışları tekrar |
| **İlerleme** | Öğrenilen kart, tamamlanan ders, test sayısı, doğru oranı, seri, 7 günlük grafik, kategori ilerlemesi, tamamlanan konular, test geçmişi |
| **Profil** | İlgi alanları, günlük süre, dil seviyeleri, seriyi göster/gizle, sistem / açık / koyu tema, günlük kart hedefi, günlük hatırlatma bildirimi, veri ve gizlilik (dışa aktar / sil), hakkında |

- **Dersler:** başlangıç, orta ve ileri seviye; öğrenme hedefi, açıklama bölümleri, örnekler, tahmini süre, **içerik durumu ve kaynaklar**.
- **Kartlar:** dokununca dönen kart. Dört derece: **Tekrar / Zor / İyi / Kolay**. Her düğme bir sonraki tekrarın ne zaman olacağını gösterir (SM-2 türevi aralıklı tekrar). Kaldığın yerden devam edilebilir.
- **Günlük plan:** kurallara dayalı ve açıklanabilir. Önce bekleyen tekrarlar gelir (sürenin en çok ~%30'u), sonra yarım kalan ders, ardından ilgi alanları arasında sırayla dersler. Dil derslerinin seviyesi CEFR'e göre seçilir. Her öğe neden seçildiğini yazar. Plan gün boyunca sabit kalır; "Atla" denen ders 7 gün önerilmez.
- **Testler:** çoktan seçmeli sorular. Cevaptan hemen sonra doğru/yanlış ve açıklama gösterilir. Puan veritabanındaki cevap anahtarıyla hesaplanır. Sonuç ekranında yanlışlar açıklamalarıyla listelenir.

## İçerik

```
content-src/taxonomy.mjs        kategoriler, alt kategoriler, deste → alt kategori eşlemesi
content-src/lessons/*.mjs       elle yazılmış dersler (71 ders, yapay zekâ yardımıyla yazılmış taslaklar)
content-src/sources.mjs         kaynak künyeleri (33 kayıt, yalnızca atıf)
content-src/source-checks.json  künye denetim sonuçları (npm run content:verify-sources)
scripts/build-content.mjs       → src/data/*.json (doğrulayarak üretir)
scripts/export-tree.mjs         → docs/KATEGORI_AGACI.json
```

- Terim dersleri `content-src/decks/` içindeki kelime destelerinden (1304 terim) 10'arlı gruplar halinde üretilir.
- Terim sorularındaki çeldiriciler aynı desteden, tekrarlanabilir rastgelelikle seçilir.
- Toplam içerik: 6 ana kategori (+1 arşiv), 29 görünür alt kategori (+7 arşivde), 234 ders (108 görünür ders), 1511 kart, 1454 soru.
- **Hiçbir ders editör onaylı değildir.**
  - 14 ders `source_checked`: kaynak künyeleri OpenAlex ile doğrulandı, metin insan tarafından incelenmedi.
  - 220 ders `draft`.
  - Durumlar ve kurallar: [docs/ICERIK_DOGRULAMA.md](docs/ICERIK_DOGRULAMA.md). Kaynak ve lisanslar: [docs/KAYNAK_LISANS_ENVANTERI.md](docs/KAYNAK_LISANS_ENVANTERI.md). Şema: [docs/schema/](docs/schema/).
- Eski sürümdeki "Teknoloji" kategorisi silinmedi, **arşivlendi**. Gezinmede, planda ve aramada görünmez. O kategoride ilerlemesi olan kullanıcı, ilerlemesini İlerleme ekranında görmeye devam eder.
- Yeni kategori ya da ders eklemek için `content-src` düzenlenir, ardından `npm run content` çalıştırılır. Uygulama kodu değişmez.

## Mimari

```
src/
  app/                 Expo Router ekranları (her dosya bir rota)
    (tabs)/            Ana Sayfa, Keşfet, Kartlarım, İlerleme, Profil
    kategori/[id]  konu/[id]  icerik/[id]  calis/[deck]  test/[scope]  test-sonuc/[id]
    kart-duzenle  gecmis  veri  hakkinda  +not-found
  components/          Arayüz parçaları (Button, Card, FlipCard, LessonRow, States, WeekChart…)
  data/                Üretilmiş içerik paketi (JSON) — elle düzenlenmez
  db/                  Şema (sürümlü göçler), göç çalıştırıcı, Db arayüzü
  hooks/               useDb (işlemleri sıraya koyar), useDbQuery (odaklanınca yeniden yükler)
  navigation/          Tüm uygulama içi adresler (routes.ts)
  services/            İş mantığı: content, favorites, cards, progress, quiz, settings, data, reminders, seed
  theme/               Tasarım belirteçleri (açık/koyu) ve tema sağlayıcı
  types/               TypeScript tipleri
tests/                 Servis, içerik ve yönlendirme testleri (node:test + node:sqlite)
```

Ekranlar veritabanına doğrudan SQL yazmaz; her şey `services/` üzerinden geçer. Servisler küçük bir `Db` arayüzü alır. Uygulamada bu arayüzü expo-sqlite karşılar, testlerde Node'un yerleşik SQLite'ı.

### Veritabanı (SQLite, `PRAGMA user_version` = 4)

| Tablo | Amaç |
|---|---|
| categories, topics, lessons, flashcards, questions | İçerik. Uygulama paketinden ilk açılışta ve içerik sürümü değişince yüklenir. |
| user_settings | Tema, günlük hedef, hatırlatma, içerik sürümü |
| user_progress | Ders durumu (başladı/tamamlandı), kalınan kart |
| favorites | Favori dersler ve kaydedilen kartlar (`item_type`) |
| card_reviews | Kart tekrar durumu (kolaylık katsayısı, aralık, son derece, sonraki tekrar zamanı) |
| sources | Kaynak künyeleri ve denetim durumu |
| user_interests, user_language_levels, daily_plans | İlgi alanları, dil başına CEFR seviyesi, günün planı |
| quiz_results, quiz_answers | Test sonuçları ve soru soru cevaplar |
| learning_history | Ders açma/tamamlama, kart tekrarı, test bitirme olayları |
| activity_results | Ders akışındaki etkinlik sonuçları (yöntem, doğru/yanlış/tamamlandı/atlandı) |
| fact_views | Keşif kartlarını görme sayısı, tepki ve cevap doğruluğu |

- Kişisel kartlar `flashcards` tablosunda `is_custom = 1` ile tutulur.
- İçerik güncellenince kullanıcı verisi silinmez.
- 1. sürümdeki tablolar (settings, lesson_progress, history) veri kaybı olmadan taşınmıştır.
- Yöntemler, etkinlikler ve keşif kartları SQLite'a yüklenmez; uygulama paketindeki JSON'dan okunur (`src/data/methods.json`, `activities.json`, `facts.json`). Veritabanında yalnızca kullanıcının sonuçları tutulur.
- Karışık alıştırma sonuçları ayrı bir tür açmadan `quiz_results` içinde `scope_type = 'review'`, `scope_id = 'mixed'` olarak saklanır (tabloyu yeniden kurmak gerekmesin diye).
- 4. göç yalnızca iki yeni tablo ekler; eski veriye dokunmaz. Testi: `tests/learning.test.ts` → "göç 4".
- 3. göç yalnızca sütun ve tablo ekler. Eski kart durumları (kutu) yeni aralıklara çevrilir. Testi: `tests/services.test.ts` → "v2 → v3 göçü".

### Sunucu (Supabase) — taslak, bağlı değil

- `supabase/migrations/0001_nuvio_init.sql`: içerik, kaynak/lisans, inceleme ve kullanıcı tabloları, RLS, idempotent `sync_queue`.
- **Gerçek bir Supabase projesine uygulanmadı.** Yalnızca yerel PostgreSQL 16'da sahte `auth` şemasıyla denendi.
  - Denemeyi çalıştırmak için: `supabase/tests/run-local.sh` (root olmayan kullanıcıyla).
  - Denenenler: kullanıcı A'nın verisini B göremez, anonim kullanıcı taslak içeriği göremez, incelemesiz yayın reddedilir.
- Uygulama henüz sunucuya bağlanmıyor; eşitleme (sync) yazılmadı.

## Paketler (neden?)

| Paket | Neden |
|---|---|
| expo, react, react-native | Temel |
| expo-router (+ react-native-screens, react-native-safe-area-context, expo-linking, expo-constants) | Dosya tabanlı gezinme ve sekmeler; sürüm bilgisi |
| expo-sqlite | Yerel veritabanı |
| expo-notifications | Günlük hatırlatma (yalnızca yerel bildirim; push sunucusu yok) |
| expo-status-bar | Açık/koyu temada durum çubuğu |
| @expo/vector-icons | Tek ve tutarlı ikon ailesi (Ionicons); Expo Go'da hazır gelir |
| expo-speech | Dinleme adımı: cihazın kendi (çevrimdışı) konuşma motoruyla telaffuz. Ses dosyası ya da sunucu gerekmez. |
| expo-widgets, @expo/ui | Ana ekran widget'ları: iOS'ta SwiftUI, Android'de Jetpack Compose (Glance) görünümü. Expo Go'da yoktur. |
| *(geliştirme)* typescript, @types/react, @types/node | Tip kontrolü |
| *(geliştirme)* eslint 9, eslint-config-expo | `expo lint`. ESLint 10, Expo yapılandırmasındaki React eklentisiyle henüz uyumsuz olduğu için 9'da tutuldu. |
| *(geliştirme)* tsx | Testlerin TypeScript dosyalarını doğrudan çalıştırması |

İkonlar ve kart çevirme animasyonu ek paket kullanmadan yazıldı.

## Komutlar

```bash
npm run check          # içerik + tip + lint + testlerin hepsi
npm run content        # content-src → src/data
npm run content:check  # src/data güncel mi?
npm run typecheck      # uygulama + testler
npm run lint           # expo lint
npm test               # 73 test (servis, plan, içerik, yönlendirme)
npm run content:verify-sources  # kaynak künyelerini OpenAlex'ten denetle (ağ gerekir)
npm run content:tree   # docs/KATEGORI_AGACI.json
```

Web üzerinde uçtan uca gezinme testi için: `tests/e2e-web/README.md`.

## Windows'ta çalıştırma

1. [Node.js LTS](https://nodejs.org) kur (22 veya üstü).
2. PowerShell'de:
   ```powershell
   git clone https://github.com/serkan469/nuvio.git
   cd nuvio
   npm install
   npx expo start
   ```
3. Telefon ve bilgisayar aynı Wi-Fi ağında olmalı. Bağlanamazsan `npx expo start --tunnel` dene.

## iPhone'da Expo Go ile deneme

1. App Store'dan **Expo Go** uygulamasını kur. Uygulamanın desteklediği SDK sürümü bu projeyle (SDK 58) aynı olmalı.
2. `npx expo start` çalışırken iPhone'un **Kamera** uygulamasıyla terminaldeki QR kodu okut, ardından "Expo Go'da aç"a dokun.
3. İlk açılışta "İçerik hazırlanıyor…" ekranı görünür: içerik veritabanına yüklenir. Bu yalnızca bir kez olur.
4. Günlük hatırlatma için bildirim izni istenir.

Android'de Expo Go ile QR kodu uygulamanın içinden okutulur. Hatırlatmalar yerel bildirim olduğundan Expo Go'da çalışması beklenir, ancak gerçek cihazda henüz denenmedi.

## Derleme (Android / iOS)

**Ücretsiz yol (kullanılan):** `.github/workflows/derle.yml` her `main` gönderiminde GitHub Actions'ta Android APK ve imzasız iOS IPA üretir ve `derlemeler` dalına koyar. Hesap ya da gizli anahtar gerekmez. İmzasız IPA iPhone'a ancak kendi Apple kimliğinizle imzalayan bir araçla (ör. Sideloadly, AltStore) kurulabilir.

Widget notu: iOS widget'ı uygulamayla veriyi bir **App Group** (`group.com.serkan469.nuvio`) üzerinden paylaşır. İmzalama aracınız App Group yetkisini korumazsa widget boş görünebilir; bu durumu gerçek cihazda doğrulamak gerekir.

### EAS (isteğe bağlı)

`eas.json` dosyasında üç profil var:

| Profil | Ne üretir | Not |
|---|---|---|
| `development` | Geliştirme istemcisi (Android APK, iOS cihaz) | `expo-dev-client` paketi gerekir; **henüz eklenmedi** (`npx expo install expo-dev-client`). |
| `preview` | Dahili dağıtım: Android APK, iOS ad-hoc | iOS için cihazın UDID'si kayıtlı olmalı. |
| `production` | Android AAB, iOS mağaza IPA | Mağaza yayını onay ister. |

Bu sürümde **hiçbir EAS derlemesi yapılmadı**. Gerekenler:

- Expo hesabı ve `eas login`. Ücretsiz katmanın aylık derleme sınırı vardır; ücretli plan başlatılmadı.
- `eas init` ile proje bağlantısı (`extra.eas.projectId`).
- iOS cihaza kurulum ve TestFlight için **Apple Developer Program** üyeliği (ücretli). Sertifika ve provisioning profilini EAS yönetebilir.
- Android için imza anahtarı. EAS oluşturup saklayabilir; anahtar dosyaları (`*.jks`) repoya konmaz.

```bash
npm install -g eas-cli
eas login
eas init
eas build -p android --profile preview      # APK
eas build -p ios --profile preview          # Apple Developer hesabı gerekir
```

Yerel ve ücretsiz alternatif (Android): `npx expo prebuild -p android`, ardından Android Studio ile derleme. `android/` klasörü üretilir, bu klasör `.gitignore` kapsamındadır.

## Ortam değişkenleri

`.env.example` dosyasını `.env` olarak kopyalayın. Şu an hiçbir değişken zorunlu değildir; uygulama çevrimdışı çalışır.

- `YOUTUBE_API_KEY` — yalnızca geliştirici bilgisayarında, `npm run trends:youtube` için (bkz. `docs/TREND_HATTI.md`). Uygulamaya hiçbir zaman konmaz. `.env` Git'e gönderilmez. İstemciye yalnızca Supabase **anon** anahtarı konabilir; `service_role` anahtarı asla.

