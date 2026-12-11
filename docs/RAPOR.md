# LEXICON (Expo) — Geliştirme ve Entegrasyon Raporu

Dal: `feature/lexicon-integration` · Son commit: `c65fb29` · Tarih: 11.12.2026

**Özet:** Bu dal GitHub'a gönderildi. Kontrollerin hepsi geçiyor: 57/57 test, tip kontrolü, lint, iOS ve Android paketleme ve tarayıcıda 37/37 tıklama testi. Uygulama gerçek iPhone'da veya Android'de, simülatörde de denenmedi. `main` dalına ve native uygulamaya dokunulmadı, PR açılmadı.

## 1. Başlangıç durumu
- `lexicon-expo/` yalnızca 1. aşama iskeletiydi: 5 boş sekme, basit SQLite şeması, açık/koyu tema, birkaç örnek ders.
- `.env` dosyası ve gizli bilgi yoktu. `.gitignore` artık `.env` dosyalarını dışarıda tutuyor.
- Native destelerdeki 19 tanımda bozuk `\'` karakteri vardı. Düzeltildi, iOS ve Android desteleri yeniden üretildi.

## 2–3. Yapılanlar ve tamamlanan özellikler
- **İçerik:** 4 kategori, 23 alt kategori, 210 ders, 1452 kart, 1406 soru.
  - Verilen 20 alt konuya ek olarak 3 konu var: İş İngilizcesi, Veri ve YBS.
  - 41 ders elle yazıldı. Kalanlar mevcut 1304 terimlik destelerden 10'arlı gruplar halinde üretildi.
  - Her derste seviye (başlangıç / orta / ileri), açıklama, örnekler ve tahmini süre var.
- **Ana Sayfa:** günlük hedef ve seri, kaldığın yerden devam, günün içeriği, kategoriler, son görüntülenenler, öneriler.
- **Keşfet:** kategori → alt kategori → ders listesi; arama (Türkçe harf ve aksan farkını gözetmez); seviye filtresi; kategori ve konu testleri.
- **Kartlarım:** tekrar zamanı gelen kartlar, kaydedilen kelimeler, favori dersler, kişisel kartlar (ekleme/düzenleme/silme), yanlışları tekrar.
- **İlerleme:** öğrenilen kart, tamamlanan ders, test sayısı, doğru oranı, seri, 7 günlük grafik, kategori ilerlemesi, tamamlanan konular, geçmiş.
- **Profil:** sistem / açık / koyu tema, günlük hedef, günlük hatırlatma, veriyi dışa aktarma ve silme, hakkında.
- **Kartlar:** dokununca dönüyor. "Biliyorum" / "Tekrar etmeliyim" ile aralıklı tekrar (0, 1, 3, 7, 14, 30, 60 gün).
- **Testler:** çoktan seçmeli.
  - Cevaptan hemen sonra açıklama gösterilir.
  - Puan veritabanındaki cevap anahtarıyla hesaplanır.
  - Sonuç ekranında yanlışlar açıklamalarıyla listelenir. Sonuçlar geçmişe kaydedilir.
- **Ekran durumları:** her ekranda yükleniyor, boş, hata ve bulunamadı durumları var.

## 4. Düzeltilen hatalar
- Destelerdeki bozuk `\'` karakteri.
- Üretilen sorularda cevabın soruda görünmesi: Türkçe karşılık parantez içinde yazıyordu ya da tanımın içinde terimin kendisi geçiyordu.
- Koyu temada logonun görünmemesi.
- Lint'in yakaladığı 21 hata. Bir kısmı React hook kurallarına aykırı kullanımlardı.

## 5. Dosyalar
- `content-src/`: kategoriler ve dersler.
- `scripts/build-content.mjs`: içeriği `src/data/*.json` dosyalarına çevirir.
- `src/db/`: veritabanı şeması ve sürüm geçişleri.
- `src/services/`: iş mantığı (11 dosya).
- `src/components/`: arayüz bileşenleri (16).
- `src/app/`: 5 sekme ve 11 ekran.
- `tests/`: testler.
- `docs/`: `ANALIZ.md` ve bu rapor. `README.md` güncellendi.

## 6. Paketler
- **Eklenen:** `expo-notifications` (yalnızca telefondaki yerel hatırlatma için).
- **Yalnızca geliştirmede kullanılan:** `eslint` 9, `eslint-config-expo`, `tsx`, `@types/node`.
- Ücretli servis kullanılmadı.

## 7. Veritabanı
- **Tablolar:** categories, topics, lessons, flashcards, questions, favorites, user_progress, card_reviews, quiz_results, quiz_answers, user_settings, learning_history.
- Tablolar birbirine ID ile bağlı, aynı veri iki yerde tutulmuyor.
- İçerik güncellenince ilerleme ve kişisel kartlar silinmez.
- 1. sürümdeki veriler kayıpsız yeni yapıya taşınır.
- Uygulama tamamen internetsiz çalışır.

## 8. Gerçekten çalıştırılan testler
| Kontrol | Sonuç |
|---|---|
| `npm test`: veritabanı ve servisler, içerik bütünlüğü, sekme ve ekran yönlendirmeleri | 57/57 geçti |
| TypeScript tip kontrolü (uygulama + testler) | Hatasız |
| `expo lint` | 0 sorun |
| İçeriğin güncel olup olmadığı | Güncel |
| `expo config` | Geçerli |
| Android ve iOS için paketleme (`expo export`) | Başarılı (3,7 ve 3,8 MB) |
| Tarayıcıda Playwright ile 37 adımlık tıklama testi | 37/37 geçti, konsolda hata yok |

Tarayıcı testinin kapsadıkları:
- açılış ve sekmeler arası geçiş
- favori ekleme/çıkarma
- kart çalışma ve ders tamamlama
- test çözme ve sonuç ekranı
- kişisel kart ekleme
- arama ve sonuç çıkmayan arama
- koyu tema
- sayfa yenilendikten sonra verinin kalması
- bulunamadı ekranı

## 9–10. Bitmeyenler ve iOS/Android için kalanlar
- Uygulama **gerçek iPhone'da veya Android'de, simülatörde de denenmedi.** Ortamda cihaz yok; Expo'nun bulut simülatörü ücretli olduğu için kullanılmadı.
- Tarayıcı testi telefondaki davranışı birebir göstermez.
- **Hatırlatma bildirimi** hiçbir cihazda denenmedi.
- **`expo-doctor` çalıştırılamadı:** ortamın ağı Expo sunucularına izin vermiyor.
- Native CI (GitHub Actions) bu dalda çalışmadı; yalnızca `main` dalında tetikleniyor.
- Ana ekran widget'ı Expo uygulamasında yok; o özellik hâlâ yalnızca native uygulamada.
- Elle yazılan 41 dersin içeriği dikkatle hazırlandı, ama bir uzmana kontrol ettirilmedi.

## 11. Windows'ta çalıştırma
Node.js 22 veya üstünü kur, sonra PowerShell'de:
```
cd lexicon-expo
npm install
npx expo start
```
- Telefon bağlanamazsa: `npx expo start --tunnel`
- Tüm kontrolleri birden çalıştırmak için: `npm run check`

## 12. iPhone'da Expo Go ile deneme
1. App Store'dan Expo Go'yu kur. Expo Go'nun desteklediği SDK sürümünün bu projeyle (SDK 58) aynı olduğunu kontrol et.
2. Bilgisayar ve telefon aynı Wi-Fi ağında olsun.
3. Terminalde çıkan QR kodu iPhone'un Kamera uygulamasıyla okut.
4. İlk açılışta "İçerik hazırlanıyor…" ekranı bir kez görünür.
5. Hatırlatma açılırsa bildirim izni istenir.

## 13. Dal ve commit'ler
| Commit | İçerik |
|---|---|
| `3f02fe0` | Aşama 1: analiz ve `.env` koruması |
| `b39bd43` | Aşama 2a: içerik sistemi |
| `2ededed` | Aşama 2b: SQLite şeması, servis katmanı, testler |
| `6575871` | Aşama 3–7: beş sekme ve tüm akışlar |
| `c65fb29` | Aşama 8–9: lint, testler, tarayıcı testi, README |

## Ek: Expo ve GitHub'daki durum
- **Expo:** Uygulama Expo sunucularına yüklenmedi. Projede Expo hesabı bağlantısı (EAS) ve uzaktan güncelleme (`expo-updates`) yok. Uygulama yalnızca bilgisayarda `npx expo start` çalışırken Expo Go ile açılır. Kod değişince Expo Go'da yeniden yüklenir; bilgisayar kapalıyken açılmaz.
- **GitHub:** Kod özel depoda; Expo uygulaması `feature/lexicon-integration` dalında. `main` dalında hâlâ eski 1. aşama iskeleti var.
- **Native uygulama (1.2):** IPA ve APK GitHub Actions'ta derlenir. GitHub'da "Release" yok; Actions dosyaları belirli bir süre sonra silinir.
- **Telefona yüklü uygulamalar** kendiliğinden güncellenmez:
  - iPhone: Sideloadly ile ücretsiz Apple hesabıyla yüklenen uygulama 7 günde bir yeniden imzalanmalı.
  - Android: APK yeni sürümle elle güncellenir.
