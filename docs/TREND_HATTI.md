# Trend hattı (YouTube / Instagram) — editör onaylı

Amaç: sosyal medyada ilgi gören konuları **fikir kaynağı** olarak görmek; Nuvio'ya giren her
bilgi yine bağımsız, birincil kaynakla doğrulanır ve editör tarafından yazılır.

## Akış

```
YouTube Data API v3 (resmi)  →  aday listesi (cikti/trendler/*.json, git'e girmez)
        →  editör: konuyu seçer, birincil kaynak bulur, kendi cümleleriyle yazar
        →  content-src/facts.mjs  →  npm run content (kaynak kuralları denetlenir)  →  uygulama
```

Hiçbir adım kendiliğinden yayın yapmaz. Aday dosyası uygulamaya hiç girmez; uygulama yalnızca
`content-src` içindeki, kurallardan geçen içerikleri gösterir.

## Çalıştırma

```bash
YOUTUBE_API_KEY=... npm run trends:youtube
```

- Anahtar Google Cloud Console'da "YouTube Data API v3" için oluşturulur. Ücretsiz günlük kota vardır;
  bu betik kategori başına bir istek atar (varsayılan 3 istek).
- Anahtar **yalnızca ortam değişkeninden** okunur. Uygulamaya, `app.json`'a ya da depoya yazılmaz
  (testler bunu denetler: `tests/trends.test.ts`).
- Anahtar yoksa betik çıkış kodu 2 ile durur ve hiçbir dosya üretmez. **Sahte trend verisi üretilmez.**
- `YOUTUBE_REGION` ile bölge değiştirilebilir (varsayılan `TR`).

## Aday kaydında ne tutulur, ne tutulmaz

| Tutulur | Tutulmaz |
| --- | --- |
| Video başlığı, kanal adı, bağlantı, yayın tarihi, kategori, izlenme sayısı | Video açıklaması, altyazı/metin, küçük resim, yorumlar |

Her adayın durumu `editor_review`'dur ve şu uyarıları taşır:
- İzlenme ve beğeni sayısı doğruluk göstergesi değildir.
- Videodaki iddialar bağımsız, birincil bir kaynakla doğrulanmadan yayımlanamaz.
- Video metni, açıklaması ve görselleri kopyalanmaz; konu Nuvio dilinde yeniden yazılır.

## Instagram

Instagram için hat **kurulmadı**. Nedenleri:
- Instagram'ın herkese açık bir "trend" API'si yok. Resmi Instagram API'leri (Meta) bağlı bir
  işletme/içerik üreticisi hesabı, Meta geliştirici uygulaması ve uygulama incelemesi gerektirir;
  erişim bu hesapla sınırlı veri ve sınırlı hashtag aramasıyla kısıtlıdır.
- Giriş gerektiren içeriği aşmak ya da sayfaları kazımak kullanım koşullarına aykırıdır ve
  görev tanımında açıkça yasaktır.

Bu erişim (hesap + onaylı Meta uygulaması) sağlanırsa aynı aday biçimiyle ikinci bir kaynak
eklenebilir. O zamana kadar Instagram'daki konular editörün elle not ettiği fikirler olarak kalır.

## Doğrulama durumu

- Betik, sabit bir **test örneği** API yanıtıyla test edildi (anahtarsız çalışmama, yalnızca resmi uç
  nokta, açıklamanın kopyalanmaması, tekrarların ayıklanması).
- Gerçek YouTube API'sine istek **atılmadı**: bu ortamda anahtar yok. İlk gerçek çalıştırmada
  çıktıyı gözden geçirin.
