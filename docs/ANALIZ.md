# LEXICON (Expo) — Aşama 1: Başlangıç analizi

Tarih: 2026-12-11 · Dal: `feature/lexicon-integration` (ana dal `main` = 3985a26, dokunulmadı)

## Depo yapısı
| Klasör | İçerik | Durum |
|---|---|---|
| `ios/` | SwiftUI + WidgetKit yerel uygulama (1.2.0) | Çalışıyor, GitHub Actions ile IPA |
| `android/` | Kotlin + Compose + Glance yerel uygulama (1.2.0) | Çalışıyor, GitHub Actions ile APK |
| `data/` | Python deste üreticisi, 12 deste / 1304 terim | Ortak içerik kaynağı |
| `lexicon-expo/` | Expo (React Native) uygulaması — bu çalışmanın konusu | 1. aşama iskelet |

## Sürümler (lexicon-expo/package.json)
- Expo SDK 58 (`expo ~58.1.2`), React 19.3.0, React Native 0.88.2, TypeScript ~6.0.3
- expo-router ~58.0.35 (dosya tabanlı yönlendirme, `src/app`), expo-sqlite ~58.0.18
- Yerel `ios/` ve `android/` klasörü yok → **managed / CNG** proje (prebuild gerekmez, Expo Go ile çalışır)

## Mevcut durum (iskelet)
- 5 sekme var (Ana Sayfa, Keşfet, Kartlarım, İlerleme, Profil) ama çoğu yer tutucu:
  - Kartlarım yalnızca boş durum gösteriyor; favori ekleme arayüzü yok.
  - İlerleme yalnızca tablo satır sayılarını gösteriyor.
  - Keşfet'te konu kartları hiçbir yere gitmiyor (yönlendirme eksik).
  - Ders detayında favori, tamamlama, kart çalışma, test yok.
- İçerik: 4 kategori, 4 konu, 4 ders, 3 soru (örnek veri). Seviye (başlangıç/orta/ileri) alanı yok.
- Veritabanı v1: settings, lesson_progress, favorites, quiz_results, history. Servis katmanı yok; ekranlar SQL'e doğrudan erişiyor.
- Açık/koyu tema çalışıyor (SQLite'ta saklanıyor).
- `tsc --noEmit` temiz; `expo export` iOS/Android başarılı (önceki aşamada).
- ESLint kurulu değil. Test altyapısı yok.

## Güvenlik kontrolü
- Depoda `.env` dosyası **yok**.
- `api_key|secret|password|token` taraması: yalnızca tema "token" (tasarım belirteci) adları ve package-lock eşleşti → gerçek gizli bilgi yok.
- `.gitignore` yalnızca `.env*.local` dosyalarını dışlıyordu → `.env` ve `.env.*` eklendi (örnek dosya `.env.example` hariç).
- Uygulama ağ isteği yapmıyor; tüm içerik cihazda. Kullanıcı verisi yalnızca cihazdaki SQLite'ta.

## Tespit edilen eksikler → plan
1. İçerik modeli: seviye, açıklama bölümleri, örnekler, kartlar, sorular → **Aşama 2**
2. Kategoriler koda gömülü olmasın → içerik verisi `content-src/` + `scripts/build-content.mjs` ile üretilir, yerel uygulamaların 1304 terimi de kullanılır.
3. SQLite v2 göçü (v1 verisi korunarak), servis katmanı → **Aşama 2**
4. Sekmelerin bağlanması, kart/test sistemleri → **Aşama 3–6**
5. Boş/yükleme/hata durumları, tasarım → **Aşama 8**
6. TypeScript, ESLint, içerik bütünlüğü, servis testleri, export → **Aşama 9**

## Riskler / sınırlar
- Bu ortamda gerçek iPhone/Android cihaz veya simülatör yok; cihaz üzerinde çalıştırma doğrulanamaz.
- `api.expo.dev` ve `docs.expo.dev` ağ politikası gereği kapalı → `expo-doctor` çalıştırılamaz, `npx expo install` `EXPO_OFFLINE=1` ile kullanılır.
