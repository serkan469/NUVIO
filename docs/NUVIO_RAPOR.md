# Nuvio — Aşama 3 raporu (master talimat)

**Dal:** `feature/nuvio-redesign`, Aşama 3 commit'i (bir önceki: `1a5acce`).
**Geri dönüş noktası:** `yedek/nuvio-a2-oncesi-master` dalı (= `1a5acce`), GitHub'a gönderildi.
**Dokunulmayanlar:** `main` dalı ve native LEXICON uygulaması (iOS/Android). Yeni paket eklenmedi, SDK yükseltilmedi.

> **Güncelleme (yeniden adlandırma):** Sizin onayınızla bütün kimlikler Nuvio'ya geçirildi ve proje ayrı `nuvio` deposuna hazırlandı.
> - Paket kimliği: `com.serkan469.nuvio`.
> - Expo slug ve şema: `nuvio`.
> - Veritabanı: `nuvio.db`.
> - Kelime desteleri artık `content-src/decks/` içinde.
> - Bu nedenle telefonda yeni bir uygulama olarak kurulur. Eski Expo Go deneme verileri taşınmaz.
> - Kurulum: [GITHUB_EXPO_KURULUM.md](GITHUB_EXPO_KURULUM.md).

## 1. Başlangıç durumu

- **Uygulama:** Aşama 2 sonundaki Expo uygulaması (Expo SDK 58, Expo Router, SQLite).
  - Tamamen çevrimdışı; sunucu ve hesap yoktu.
  - 4 kategori: Diller, Teknoloji, Genel Kültür, Kişisel Gelişim.
  - 210 ders.
- **Kartlar:** "Biliyorum / Tekrar" düğmeleri, 5 kutulu tekrar.
- **Eksikler:** tanıtım ekranı, kişisel plan, kaynak gösterimi ve içerik durumu yoktu.
- **Testler:** 57 test geçiyordu.

## 2. Yapılanlar

### Kategori ağacı (master §0, §4)

- **6 ana alan:** Zihin ve Zekâ Gelişimi · Yabancı Diller · Genel Kültür · Psikoloji ve İnsan Davranışları · Felsefe ve Eleştirel Düşünce · İletişim ve Kişisel Gelişim.
- **Yeni alt konular:**
  - Zihin: mantık, hafıza, dikkat, problem çözme, öğrenmeyi öğrenme.
  - Psikoloji: 4 alt konu.
  - Felsefe: 4 alt konu.
- **"Teknoloji" silinmedi, arşivlendi.** Kullanıcının o kategorideki ilerlemesi korunur ama kategori gezinmede, planda ve aramada görünmez. Değişiklik yıkıcı olmayan bir göçle yapıldı (3. göç).
- **Yasaklı başlıklar:** "Bilim ve Keşif" ve "Strateji ve Taktik" derleme betiğinde reddedilir. Tanıtım ekranında ve Keşfet'te görünmedikleri web testinde doğrulandı.
- Kategori ağacının dökümü: [KATEGORI_AGACI.json](KATEGORI_AGACI.json).

### Öğrenme motoru (§6)

- **Tanıtım ekranı** (`src/app/hosgeldin.tsx`), 5 adım:
  - çoklu ilgi alanı;
  - günlük süre 5/10/15/20 dk;
  - her dil için ayrı CEFR seviyesi;
  - isteğe bağlı hatırlatma;
  - her adımda "Atla".
- **Günlük plan** (`src/services/plan.ts`): kurallara dayalı ve açıklanabilir.
  - Her öğe gerekçesini yazar.
  - Süre hedefi en çok 2 dakika aşılır.
  - Tekrar bloğu sürenin en çok ~%30'u kadardır.
  - Yarım kalan ders öne alınır.
  - İlgi alanları sırayla dönülür.
  - Dil dersi seviyesi CEFR'e göre seçilir.
  - "Atla" denen ders 7 gün önerilmez.
- **Aralıklı tekrar:** SM-2 türevi; dereceler Tekrar / Zor / İyi / Kolay.
  - Kart başına kolaylık katsayısı, aralık ve son derece saklanır.
  - Eski kutu verisi yeni aralıklara çevrildi.
  - FSRS yazılmadı.
- **Seri göstergesi isteğe bağlı:** Profil → "Seriyi göster".

### Ekranlar (§7)

- **Ana sayfa:** wordmark, "Bugün ne öğreniyoruz?", günlük hedef, plan kartı, devam et, ilgi alanların, günün bilgisi, haftalık özet. "Son etkinlikler" bölümü kalabalığı azaltmak için kaldırıldı; aynı bilgi Profil → Öğrenme geçmişi'nde duruyor.
- **Ders ekranı:** öğrenme hedefi, psikoloji için "eğitim amaçlıdır" notu, içerik durumu, bağlantılı kaynak listesi.
- **Profil:** ilgi alanları, günlük süre, dil seviyeleri, seri, tema, bildirim, veri ve gizlilik, sürüm.
- **Hakkında:** gerçek doğrulama sayıları, yöntem, uyarılar.

### Tasarım (§3)

- Önerilen palet uygulandı.
- **Erişilebilirlik:**
  - #8B6BCB beyaz zeminde yalnızca ~4,15:1 kontrast verir. Bu yüzden metin ve beyaz yazılı dolgularda #7050AF (~6,1:1) kullanılıyor.
  - Koyu temada metin moru #A88BDD (kartta ~6,1:1).
- Logo yerine "Nuvio" wordmark'ı kullanılıyor; kitap-yıldız simgesi kaldırıldı.
- **320 px genişlikte** açık ve koyu temada yatay taşma yok (web'de ölçüldü).

### Doğruluk ve kaynaklar (§8, §9)

- İçerik durumları: draft → source_checked → fact_checked → editor_review → approved → published (+ needs_update, rejected).
- **Kurallar betikte zorunlu:**
  - `source_checked` için tüm kaynakların künye denetiminden geçmesi gerekir.
  - İnsan durumları için `review` kaydı gerekir.
- **Kaynak denetimi:** 33 kaynak kaydının 24'ünün başlığı ve yılı OpenAlex ile doğrulandı. Uyuşmayan kayıt yok. 9 kayıt DOI'siz olduğu için denetlenemedi.
- **Lisanslar:** [KAYNAK_LISANS_ENVANTERI.md](KAYNAK_LISANS_ENVANTERI.md). Lisans sayfalarının çoğuna bu ortamdan erişilemedi. Sonuç:
  - **Onaylı:** OpenAlex (CC0, API'nin kendi yanıtından). Yalnızca künye doğrulamada kullanılıyor.
  - **Aday:** Open English WordNet (CC BY 4.0, resmî depodan).
  - **Yalnızca referans:**
    - OpenStax Psychology 2e: resmî kaynak deposu **CC BY-NC-SA 4.0** diyor, ticari kullanıma uygun değil;
    - Stanford Encyclopedia of Philosophy;
    - CEFR;
    - tüm akademik makaleler.
  - **Kullanılmayan:** diğer 14 kaynak, lisans durumu UNKNOWN.
- İş akışı: [ICERIK_DOGRULAMA.md](ICERIK_DOGRULAMA.md).

### Veri mimarisi (§10)

- **Yerel (SQLite):**
  - 3. göç; yalnızca ekleme yapar.
  - Yeni tablolar: `sources`, `user_interests`, `user_language_levels`, `daily_plans`.
  - `card_reviews` tablosuna SM-2 sütunları eklendi.
- **Sunucu (Supabase taslağı):** `supabase/migrations/0001_nuvio_init.sql`.
  - Önerilen 21 tablo.
  - RLS: kullanıcı yalnızca kendi satırlarını görür; anonim kullanıcı yalnızca yayınlanmış içeriği görür.
  - İnceleme kaydı olmadan yayını engelleyen tetikleyici.
  - Idempotent `sync_queue`.
  - **Gerçek Supabase'e uygulanmadı.** Yalnızca yerel PostgreSQL 16'da denendi (bkz. §4).
- **Yapılmayanlar:**
  - Uygulamanın sunucuya bağlanması.
  - Eşitleme (sync) ve çakışma çözümü.
  - Sunucu tarafı arama ve sayfalama.
  - Gerekçe: Supabase projesi ve anahtarı yok. İçerik şimdilik uygulama paketinde (~1,1 MB JSON).

### Teslim dosyaları (§15)

- `README.md`: kurulum, komutlar, derleme.
- `.env.example`: yalnızca yer tutucu değerler; `.env` artık `.gitignore` kapsamında.
- `eas.json`: development, preview, production profilleri.
- `supabase/`: migration ve RLS testi.
- `docs/schema/`: ders ve kaynak şemaları, örnek ders.
- Belgeler: `docs/KATEGORI_AGACI.json`, `docs/KAYNAK_LISANS_ENVANTERI.md`, `docs/ICERIK_DOGRULAMA.md`, bu rapor.
- Betikler: `content:verify-sources`, `content:tree`.

## 3. İçerik sayıları

| | Sayı |
|---|---|
| Toplam ders | 234 (görünür 108, arşivde 126) |
| Bu aşamada yazılan yeni ders | 24 (Zihin 9, Psikoloji 8, Felsefe 7) |
| `source_checked` (künyesi doğrulanmış, metni incelenmemiş) | 14 |
| `draft` | 220 |
| Editör onaylı / yayınlanmış | **0** |
| Kart / soru | 1511 / 1454 |

> **Hiçbir içerik bir uzman tarafından doğrulanmadı.** Uygulama bunu her derste ve Hakkında ekranında açıkça yazar.

## 4. Test sonuçları (bu ortamda, Linux)

| Kontrol | Sonuç |
|---|---|
| `npm run content:check` | ✓ |
| `npm run typecheck` (uygulama + testler) | ✓ hata yok |
| `npm run lint` | ✓ uyarı yok |
| `npm test` | ✓ **73/73**: servisler, 2→3 göçü, SM-2, plan motoru, tercihler, içerik, yönlendirme |
| Web uçtan uca test (Playwright, 393 px) | ✓ **55/55**, konsol hatası 0. Kapsam: tanıtım, plan, kategori, ders, kaynaklar, kartlar, test, favori, arama, ilerleme, koyu tema, yenileme sonrası kalıcılık, 404. |
| 320 px açık/koyu | ✓ yatay taşma yok |
| Supabase RLS (yerel PostgreSQL 16) | ✓ **9/9**: A'nın verisini B göremiyor ve A adına yazamıyor, anonim taslak görmüyor, incelemesiz yayın reddediliyor, sync_queue yinelenmiyor |
| `expo export` android + ios | ✓ iki JS paketi de üretildi (~4 MB Hermes) |
| `npm audit`, biçimlendirici (format) | Çalıştırılmadı. Projede biçimlendirici yapılandırması yok. |

**Test edilmeyenler:**
- Gerçek iPhone ve Android cihazlar.
- Simülatörler.
- Ekran okuyucu.
- Android geri tuşu.
- Klavye davranışı.
- Bildirim izinleri.
- Ağ kopması.

Web testi React Native'in web çıktısı üzerinde yapıldı.

## 5. Android ve iOS derleme sonucu

- **Hiçbir APK, AAB ya da IPA üretilmedi.** EAS derlemesi Expo hesabı gerektirir; onayınız olmadan başlatılmadı.
- Expo Go bir geliştirme aracıdır, mağaza sürümü değildir.
- Native LEXICON uygulamasına dokunulmadı; daha önce gönderilen LEXICON APK/IPA dosyaları hâlâ günceldir.

## 6. Sizden gerekenler

1. **Expo hesabı:** `eas login` ve `eas init`. Ücretsiz katmanın derleme sınırı vardır.
2. **Apple Developer Program** (ücretli): iPhone'a IPA kurmak ve TestFlight için gerekir.
3. **Android imza anahtarı:** EAS oluşturabilir. Bilinen sorun: native APK'da her CI çalışmasının yeni anahtar üretmesi hâlâ onayınızı bekliyor.
4. **Supabase projesi** (isteğe bağlı): URL ve **anon** anahtarı `.env` dosyasına yazılır, asla repoya konmaz.
5. **İçerik editörü:** dersleri `fact_checked` → `approved` aşamalarına taşıyacak bir insan.
6. **OpenAlex:** anahtarsız çalışıyor. Anahtar almak için e-posta gerekir. E-postanız hiçbir servise gönderilmedi.

## 7. Bilinen eksikler / sonraki sürüm

- **İçerik türleri:** yalnızca ders, kart, çoktan seçmeli ve doğru/yanlış var. Eşleştirme, sıralama, boşluk doldurma, ses ve telaffuz yok.
- **Diller:** Almanca, Fransızca ve İspanyolca seviyesi kaydediliyor ama içerik yok.
- **Tanıtım ekranı:** alt konu seçimi yok.
- **Tekrar algoritması:** FSRS yok.
- **Sunucu tarafı:** bağlantı, eşitleme, sayfalama, sunucu araması, medya depolama.
- **Lisans incelemesi:** 14 kaynağın lisansı çevrimiçi okunmalı.
- **Kontrast:** kategori renkli rozetlerin kontrastı tek tek ölçülmedi.

## 8. Windows'tan çalıştırma

```powershell
git clone https://github.com/serkan469/nuvio.git
cd nuvio
npm install
npx expo start
```

- **iPhone:** Expo Go'yu (SDK 58) kurun ve Kamera ile QR kodu okutun.
- **Android:** Expo Go içinden QR kodu okutun.
- **Bağlantı sorunu:** aynı Wi-Fi'de değilseniz `npx expo start --tunnel` kullanın. Eski önbellek sorun çıkarırsa `npx expo start --clear` kullanın.
- **İlk açılışta tanıtım ekranı gelir.** Daha önce uygulamayı kullandıysanız verileriniz korunur, yalnızca tanıtım bir kez gösterilir.
