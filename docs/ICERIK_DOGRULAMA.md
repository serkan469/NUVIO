# İçerik doğrulama iş akışı

Nuvio'da doğruluk, hızdan önce gelir. Yapay zekâ ile yazılmış bir taslak, insan incelemesi olmadan **yayınlanamaz**. Bu kural hem içerik derleme betiğinde (`scripts/build-content.mjs`) hem de sunucu taslağında (`supabase/migrations/0001_nuvio_init.sql`, `enforce_publish_review` tetikleyicisi) uygulanır.

## Durumlar

| Durum | Anlamı | Kim geçirir | Betikteki kural |
|---|---|---|---|
| `draft` | Taslak. Yapay zekâ yardımıyla ya da desteden üretildi. | — | Varsayılan |
| `source_checked` | Dersin gösterdiği her kaynağın künyesi (başlık, yıl, DOI) bağımsız bir veri tabanında bulundu. **Metin henüz incelenmedi.** | Betik (`npm run content:verify-sources`) | Tüm kaynakların denetimi `passed` olmalı |
| `fact_checked` | İddialar tek tek kaynakla karşılaştırıldı | İnsan | `review { reviewer, date }` zorunlu |
| `editor_review` | Dil, açıklık ve pedagojik uygunluk incelemesinde | İnsan editör | `review` zorunlu |
| `approved` | Editör onayladı, yayına hazır | İnsan editör | `review` zorunlu |
| `published` | Kullanıcıya "doğrulanmış" olarak sunulur | İnsan editör | `review` zorunlu |
| `needs_update` | Kaynak ya da bilgi eskidi; düzeltilmeli | Herkes işaretleyebilir | — |
| `rejected` | Kullanılmayacak | İnsan editör | — |

Uygulama her dersin altında durumunu açıkça gösterir ("İçerik durumu: Taslak / Kaynak denetlendi …") ve kaynakları bağlantılı olarak listeler. `draft` ve `source_checked` dersler "uzman tarafından incelenmedi" notuyla gösterilir.

## Adımlar

1. **Yazım:** `content-src/lessons/<alan>.mjs` içine ders eklenir. Biçim için bkz. [schema/ders.schema.json](schema/ders.schema.json) ve [schema/ornek-ders.json](schema/ornek-ders.json).
   - Her dersin bir öğrenme hedefi (`objective`) olur.
   - Her soru için cevap gerekçesi yazılır.
   - Kaynaklar `sources` alanında kimlikleriyle gösterilir.
2. **Kaynak kaydı:** Yeni kaynak `content-src/sources.mjs` dosyasına eklenir.
   - Zorunlu alanlar: tür, başlık, yazar, yıl, DOI ya da URL, lisans, kullanım.
   - Lisans doğrulanmadıysa `UNKNOWN` yazılır.
   - Kullanım her zaman `reference_only`'dir: metin kopyalanmaz, kendi cümlelerimizle yazılır.
3. **Künye denetimi:** `npm run content:verify-sources`.
   - DOI'li kaynakların başlığı (ilk 40 karakter, normalleştirilmiş) ve yılı (±1) OpenAlex ile karşılaştırılır.
   - Sonuç `content-src/source-checks.json` dosyasına yazılır.
   - DOI'si olmayan kitap ve ansiklopedi maddeleri `not_checkable` olarak işaretlenir. Bu kaynaklara dayanan bir ders `source_checked` olamaz.
4. **Derleme ve doğrulama:** `npm run content`. Betik şunları reddeder:
   - bilinmeyen durum ya da kaynak kimliği;
   - denetimden geçmemiş kaynakla `source_checked` olan ders;
   - `review` kaydı olmadan insan durumundaki ders;
   - eksik alanlar, yinelenen kimlikler, cevap anahtarı hataları;
   - 6'dan farklı görünür ana kategori sayısı;
   - yasaklı kategori adları ("Bilim ve Keşif", "Strateji ve Taktik").
5. **İnsan incelemesi:** Editör iddiaları kaynakla karşılaştırır ve durumu ilerletir.
   - Örnek kayıt: `review: { reviewer: 'Ad Soyad', date: '2026-12-15', note: '…' }`.
   - Sunucu tarafında aynı geçiş `content_reviews` tablosuna yazılmadan `approved` / `published` olunamaz.
6. **Güncelleme:** İçerik değişince `meta.json` içindeki içerik sürümü değişir. Uygulama açılışta yeni sürümü veritabanına yükler; kullanıcı verisi silinmez.

## Bugünkü durum

- 234 dersin **hiçbiri** editör onaylı değildir.
- **14 ders `source_checked`:**
  - Zihin: 6 ders.
  - Psikoloji: 8 ders.
  - Kaynak künyeleri OpenAlex ile doğrulandı. Metnin doğruluğunu bir uzman henüz incelemedi.
- **220 ders `draft`:**
  - Felsefe derslerinin hepsi (kaynakları DOI'siz kitap veya ansiklopedi maddesi).
  - Mantık ve problem çözme dersleri.
  - Eski sürümden gelen dersler.
  - Desteden üretilen terim dersleri.
- Doğrulanmamış bilgi "doğrulanmış" gibi sunulmaz. Uygulamanın Hakkında ekranı bu sayıları içerik paketinden hesaplayıp gösterir.

## Psikoloji ve "zekâ" içerikleri için ek kurallar

- IQ artışı ya da "zekânı geliştir" gibi kanıtsız vaatler kullanılmaz.
- Psikoloji içerikleri tanı koymaz ve terapi önermez. Her psikoloji dersinde "eğitim amaçlıdır" notu görünür.
- Tartışmalı ya da tekrarlanamamış bulgular bu durumu belirterek anlatılır. Örnekler:
  - "öğrenme stilleri" kanıt sorunu (Pashler ve ark., 2008);
  - seyirci etkisinin koşullara bağlılığı (Fischer ve ark., 2011).

## Öğrenme yöntemleri, etkinlikler ve keşif kartları

Bu üç içerik türü `content-src/methods.mjs`, `activities.mjs` ve `facts.mjs` dosyalarında yazılır ve
`npm run content` ile aynı denetimden geçer. SQLite'a yüklenmez; uygulama paketindeki JSON'dan okunur.

- **Yöntemler (11):** her yöntemde kanıt düzeyi (`strong` / `moderate` / `limited`) ve gerekçesi zorunludur.
  `limited` olmayan bir yöntemin en az bir kaynağı olmalıdır. Abartılı vaatler ("zekânı artır",
  "beyin gücü" vb.) testte yakalanır.
- **Etkinlikler (61):** yalnızca ait oldukları dersin içeriğindeki bilgileri kullanır; yeni iddia eklemez.
  Kurgusal hikâyeler "kurgusal" diye etiketlenir; her benzetmenin sınırı yazılır.
- **Keşif kartları:** her kartın en az bir kaynağı olmalıdır. `source_checked` yalnızca kaynakların
  hepsi OpenAlex denetiminden geçtiyse verilebilir. Web sayfası kaynakları (NASA NSSDCA, Nobel sitesi)
  bu ortamda denetlenemediği için onlara dayanan kartlar `draft` kalır ve uygulamada
  "Taslak · editör incelemesi bekliyor" etiketiyle gösterilir.
- **Trend adayları** (YouTube) bu akışa doğrudan giremez; bkz. [TREND_HATTI.md](TREND_HATTI.md).
