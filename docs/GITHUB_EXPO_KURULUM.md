# GitHub ve Expo entegrasyonu

Bu depo (`serkan469/nuvio`) üç yoldan çalıştırılabilir ve paketlenebilir. Hepsi aynı koddan beslenir.

| Yol | Ne verir | Hesap / maliyet |
|---|---|---|
| **Expo Go** (geliştirme) | Kodu telefonda anında açar | Ücretsiz, hesap gerekmez |
| **GitHub Actions → `derle.yml`** | Her `main` gönderiminde APK + imzasız IPA (`derlemeler` dalı) | GitHub'ın ücretsiz dakikaları |
| **GitHub Actions → `eas.yml`** ya da **expo.dev** | Expo'nun bulutunda imzalı APK/AAB ve iOS derlemesi | Expo hesabı (ücretsiz katman sınırlı); iOS için ücretli Apple Developer |

## 1. GitHub (bir kez)

1. github.com'da **yeni, boş, özel** bir depo açın: adı `nuvio`, README, .gitignore ve lisans eklemeyin.
2. Claude Code'a "nuvio deposunu açtım" deyin. Kod, geçmişiyle birlikte bu depoya taşınır.
3. Depo ayarları → **Actions → General → Workflow permissions** → "Read and write" seçili olmalı. `derle.yml` çıktıları `derlemeler` dalına yazar.

Her `main` gönderiminde:

- **`kontrol.yml`**: içerik, tip, lint ve testler.
- **`derle.yml`**: `Nuvio.apk` ve `Nuvio.ipa`, `derlemeler` dalına ve Actions eserlerine konur.

## 2. Expo (bir kez, kendi bilgisayarınızda)

Bu adımlar sizin hesabınızla yapılmalı. Claude Code sizin adınıza Expo'ya giriş yapmaz.

```powershell
npm install -g eas-cli
```
```powershell
eas login
```
```powershell
cd nuvio
```
```powershell
eas init
```

- `eas init`, expo.dev'de "nuvio" projesini oluşturur ve `app.json` dosyasına `extra.eas.projectId` ekler.
- Bu değişikliği commit edip gönderin. İsterseniz bana yollayın, ben eklerim.

Ardından:

1. **expo.dev → Account settings → Access tokens** bölümünden bir jeton (token) oluşturun.
2. GitHub'da **nuvio → Settings → Secrets and variables → Actions → New repository secret** yolunu izleyin.
   - Ad: `EXPO_TOKEN`
   - Değer: oluşturduğunuz jeton.
   - Jetonu sohbete yapıştırmayın.
3. İsteğe bağlı: **expo.dev → proje → GitHub** bölümünden depoyu bağlayın. Böylece derlemeleri expo.dev üzerinden de başlatabilirsiniz.

Sonra GitHub → Actions → **Expo (EAS) derlemesi** → Run workflow: `android` + `preview` seçin. Bu bir APK üretir. Bağlantıyı expo.dev'deki Builds sayfasında bulursunuz.

## 3. iPhone

| Seçenek | Ne gerekir |
|---|---|
| **Expo Go** | Hiçbir şey. Geliştirme ve deneme içindir. |
| **İmzasız IPA** (`derle.yml`) | AltStore ya da Sideloadly ile kendi Apple kimliğinizle imzalayıp kurarsınız. Ücretsiz Apple kimliğiyle imza 7 günde bir yenilenmelidir. |
| **TestFlight / App Store** | Apple Developer Program (yıllık ücretli), ardından `eas build -p ios --profile production` ve `eas submit`. |

## 4. Kimlikler

| | Değer |
|---|---|
| Uygulama adı | Nuvio |
| iOS bundle / Android paket | `com.serkan469.nuvio` |
| Expo slug / şema | `nuvio` (bağlantılar `nuvio://…`) |
| Yerel veritabanı | `nuvio.db` |

Bu kimlikler mağazaya çıktıktan sonra **değiştirilmemelidir**. Değiştirmek, telefonda ayrı bir uygulama ve kullanıcı verisinin kaybı demektir.

## 5. Bilinen sınırlar

- `derle.yml` APK'sı Android'in hata ayıklama anahtarıyla imzalanır. Bir sonraki APK eskisinin üzerine kurulmayabilir; o durumda eskisini silip kurun. Kalıcı imza için EAS'ın yönettiği anahtarı kullanın.
- EAS Update (kablosuz güncelleme) için `expo-updates` paketi gerekir; henüz eklenmedi.
