# LEXICON (Expo) — genel amaçlı öğrenme uygulaması

React Native + Expo + TypeScript + Expo Router + Expo SQLite. Hedef: iOS ve Android. Durum: **1. aşama — iskelet**.

## Mimari

```
src/
  app/                  Expo Router ekranları (yalnızca ekranlar; her dosya bir rota)
    _layout.tsx         Kök: SQLiteProvider → tema → Stack
    (tabs)/             Ana menü: Ana Sayfa, Keşfet, Kartlarım, İlerleme, Profil
    icerik/[id].tsx     İçerik detay ekranı
  components/           Ekranlardan bağımsız arayüz parçaları (Card, Chip, Screen, Logo, TabIcon…)
  data/                 İçerik: categories / topics / lessons / questions (.json) + erişim katmanı (index.ts)
  db/                   SQLite şeması (sürümlü göçler) ve sorgu yardımcıları
  theme/                Tasarım belirteçleri (açık/koyu) ve tema sağlayıcı
  types/                TypeScript tipleri (içerik ve ilerleme)
```

- **İçerik ↔ ilerleme ayrımı:** dersler/sorular uygulamayla gelen JSON'dan okunur (çevrimdışı); kullanıcının
  ilerlemesi, favorileri, test sonuçları ve geçmişi cihazdaki SQLite'ta tutulur.
- **Dinamik kategoriler:** yeni kategori/konu/ders = JSON'a kayıt eklemek. Kod değişmez.
- **Tema:** Sistem / Açık / Koyu; seçim SQLite `settings` tablosunda.

## Paketler (neden?)

| Paket | Neden |
|---|---|
| expo, react, react-native | Temel |
| expo-router (+ react-native-screens, react-native-safe-area-context, expo-linking, expo-constants) | Dosya tabanlı gezinme ve sekmeler; router'ın zorunlu eşlikçileri |
| expo-sqlite | Yerel veritabanı (ilerleme, favoriler, geçmiş) |
| expo-status-bar | Açık/koyu temada durum çubuğu rengi |

İkonlar ek paket olmadan çizildi (`components/TabIcon.tsx`).

## Windows'ta çalıştırma

```
cd lexicon-expo
npm install
npx expo start
```
Telefona **Expo Go** uygulamasını kur, terminaldeki QR kodu okut.

## Kontroller

```
npx tsc --noEmit                      # tip kontrolü
npx expo export --platform android    # JS paketinin derlendiğini doğrular
```
