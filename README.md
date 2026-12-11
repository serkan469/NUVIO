# Nuvio (Expo) — genel amaçlı öğrenme uygulaması

*Keşfet • Öğren • Geliş.* Eski adı LEXICON (Expo). Tasarım sistemi "Soft Purple": renkler, boşluklar ve yazı ölçüleri `src/theme/tokens.ts` dosyasında; ikonlar tek aile (Ionicons). Uygulama kimliği (`com.serkan469.lexicon.expo`) ve veritabanı dosyası (`lexicon.db`) kullanıcı verisi korunsun diye değişmedi.

React Native + Expo SDK 58 + TypeScript + Expo Router + Expo SQLite. Hedef: iOS ve Android. Tamamen çevrimdışı çalışır.

## Özellikler

| Sekme | İçerik |
|---|---|
| **Ana Sayfa** | Günlük hedef ve seri, devam et, günün içeriği, kategori kartları, son görüntülenenler, öneriler |
| **Keşfet** | 4 kategori ve 23 alt kategori, arama (Türkçe harf ve aksan farkı gözetmez), kategori ve seviye filtresi, kategori ve konu testleri |
| **Kartlarım** | Tekrar edilecekler (aralıklı tekrar), kaydedilen kelimeler, favori dersler, kişisel kartlar, yanlışları tekrar |
| **İlerleme** | Öğrenilen kart, tamamlanan ders, test sayısı, doğru oranı, seri, 7 günlük grafik, kategori ilerlemesi, tamamlanan konular, test geçmişi |
| **Profil** | Sistem / açık / koyu tema, günlük hedef, günlük hatırlatma bildirimi, veri ve gizlilik (dışa aktar / sil), hakkında |

- **Dersler:** başlangıç, orta ve ileri seviye; açıklama bölümleri, örnekler, tahmini süre.
- **Kartlar:** dokununca dönen kart, "Biliyorum" / "Tekrar etmeliyim", kaldığın yerden devam.
- **Testler:** çoktan seçmeli sorular. Cevaptan hemen sonra doğru/yanlış ve açıklama gösterilir. Puan veritabanındaki cevap anahtarıyla hesaplanır. Sonuç ekranında yanlışlar açıklamalarıyla listelenir.

## İçerik

```
content-src/taxonomy.mjs        kategoriler, alt kategoriler, deste → alt kategori eşlemesi
content-src/lessons/*.mjs       elle yazılmış dersler (41 ders)
scripts/build-content.mjs       → src/data/*.json (doğrulayarak üretir)
```

- Terim dersleri LEXICON iPhone/Android destelerinden (`../android/app/src/main/assets/decks`, 1304 terim) 10'arlı gruplar halinde üretilir.
- Terim sorularındaki çeldiriciler aynı desteden, tekrarlanabilir rastgelelikle seçilir.
- Toplam içerik: 4 kategori, 23 alt kategori, 210 ders, 1452 kart, 1406 soru.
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

### Veritabanı (SQLite, `PRAGMA user_version` = 2)

| Tablo | Amaç |
|---|---|
| categories, topics, lessons, flashcards, questions | İçerik. Uygulama paketinden ilk açılışta ve içerik sürümü değişince yüklenir. |
| user_settings | Tema, günlük hedef, hatırlatma, içerik sürümü |
| user_progress | Ders durumu (başladı/tamamlandı), kalınan kart |
| favorites | Favori dersler ve kaydedilen kartlar (`item_type`) |
| card_reviews | Kart tekrar durumu (kutu, sonraki tekrar zamanı) |
| quiz_results, quiz_answers | Test sonuçları ve soru soru cevaplar |
| learning_history | Ders açma/tamamlama, kart tekrarı, test bitirme olayları |

- Kişisel kartlar `flashcards` tablosunda `is_custom = 1` ile tutulur.
- İçerik güncellenince kullanıcı verisi silinmez.
- 1. sürümdeki tablolar (settings, lesson_progress, history) veri kaybı olmadan taşınmıştır.

## Paketler (neden?)

| Paket | Neden |
|---|---|
| expo, react, react-native | Temel |
| expo-router (+ react-native-screens, react-native-safe-area-context, expo-linking, expo-constants) | Dosya tabanlı gezinme ve sekmeler; sürüm bilgisi |
| expo-sqlite | Yerel veritabanı |
| expo-notifications | Günlük hatırlatma (yalnızca yerel bildirim; push sunucusu yok) |
| expo-status-bar | Açık/koyu temada durum çubuğu |
| @expo/vector-icons | Tek ve tutarlı ikon ailesi (Ionicons); Expo Go'da hazır gelir |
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
npm test               # 57 test (servis, içerik, yönlendirme)
```

Web üzerinde uçtan uca gezinme testi için: `tests/e2e-web/README.md`.

## Windows'ta çalıştırma

1. [Node.js LTS](https://nodejs.org) kur (22 veya üstü).
2. PowerShell'de:
   ```powershell
   cd lexicon-expo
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
