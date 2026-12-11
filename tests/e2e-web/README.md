# Web üzerinde uçtan uca gezinme testi

Bu test uygulamayı **web hedefinde** açıp Playwright ile gezer:
- İlk açılış tanıtımı (ilgi alanı, süre, dil seviyesi) ve Ana Sayfa (kişisel plan).
- Kategori → alt kategori → ders.
- Favori ekleme.
- Kart çevirme ve Tekrar / Zor / İyi / Kolay dereceleri.
- Dersi tamamlama.
- Test ve sonuç ekranı.
- Kartlarım ve kişisel kart ekleme.
- Arama, boş sonuç ve arşivlenmiş içeriğin gizlenmesi.
- İlerleme.
- Profil (koyu tema, günlük hedef).
- **Sayfa yenilendikten sonra verilerin korunması.**
- Bulunamadı ekranları.

iPhone/Android cihaz testinin yerini tutmaz. Ekranların, gezinmenin ve SQLite kalıcılığının gerçekten çalıştığını gösterir.

Web desteği uygulamanın parçası olmadığı için gerekli paketler **projenin geçici bir kopyasına** kurulur:

```bash
# 1) Geçici kopya (node_modules hariç) ve web paketleri
cp -r . /tmp/nuvio-web && cd /tmp/nuvio-web   # depo kökünden
npm install
npx expo install react-dom react-native-web
cp tests/e2e-web/metro.config.web.js metro.config.js   # expo-sqlite web: wasm + COOP/COEP başlıkları

# 2) Web sunucusu
npx expo start --web --port 8099

# 3) Başka bir terminalde (Playwright ve Chromium kurulu olmalı)
node tests/e2e-web/e2e.js
```

Ekran görüntüleri ve `e2e-result.json`, işletim sisteminin geçici klasöründeki `nuvio-e2e-shots/` altına yazılır.
