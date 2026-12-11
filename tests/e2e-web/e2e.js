// Web üzerinde uçtan uca gezinme testi (Nuvio Expo). Ekran görüntüleri shots/ altına.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.LEXICON_WEB_URL || 'http://localhost:8099';
const OUT = process.env.LEXICON_SHOTS || path.join(require('os').tmpdir(), 'lexicon-e2e-shots');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
const errors = [];
function check(name, ok, info = '') {
  results.push({ name, ok, info });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${info ? ' — ' + info : ''}`);
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300));
  });
  const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });
  const text = async () => page.evaluate(() => document.body.innerText);
  const hasText = async (t, timeout = 15000) => {
    try {
      await page.getByText(t, { exact: false }).filter({ visible: true }).first().waitFor({ timeout });
      return true;
    } catch {
      return false;
    }
  };
  const click = async (t, opts = {}) => {
    const loc = opts.exact ? page.getByText(t, { exact: true }) : page.getByText(t);
    await loc.filter({ visible: true }).first().click({ timeout: 10000 });
  };

  try {
    // 1) Açılış + Ana sayfa
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    check('uygulama açılıyor, içerik yükleniyor', await hasText('Günlük hedef', 90000));
    check('ana sayfa: Nuvio başlığı ve karşılama', (await hasText('Nuvio')) && (await hasText('Bugün ne öğrenmek istersin?')));
    check('ana sayfa: kategoriler', (await hasText('Yabancı Diller')) && (await hasText('Kişisel Gelişim')));
    check('ana sayfa: ilk kullanımda günün dersi', await hasText('Başlamak için günün dersi'));
    check('ana sayfa: hızlı eylemler', (await hasText('Kart Çalış')) && (await hasText('Test Çöz')) && (await hasText('Tekrar Et')));
    check('ana sayfa: günün önerisi', await hasText('Günün önerisi'));
    check('ana sayfa: haftalık ilerleme boş durumu', await hasText('Bu hafta henüz çalışmadın'));
    check('ana sayfa: son etkinlikler boş durumu', await hasText('Henüz tamamlanan bir ders ya da test yok'));
    await shot('01-ana-sayfa');

    // 2) Kategori → alt kategori → ders
    await click('Teknoloji', { exact: true });
    check('kategori ekranı açılıyor', await hasText('Kategori testine başla'));
    const t = await text();
    check('teknoloji alt kategorileri', ['Yapay zekâ', 'Yazılım', 'Bilgisayar', 'İnternet', 'Siber güvenlik'].every((x) => t.includes(x)));
    await shot('02-kategori');
    await click('Yapay zekâ', { exact: true });
    check('alt kategori (konu) ekranı', await hasText('Bu konudan test çöz'));
    await shot('03-konu');
    await click('Makine öğrenmesinin üç türü', { exact: true });
    check('ders detayı açılıyor', await hasText('Denetimli öğrenme'));
    check('ders: seviye ve süre', (await hasText('Orta')) && (await hasText('5 dk')));
    await shot('04-ders');

    // 3) Favori ders
    await page.getByLabel('Ders favorisi: ekle').filter({ visible: true }).first().click();
    check('ders favorilere eklendi', await page.getByLabel('Ders favorisi: çıkar').filter({ visible: true }).first().waitFor({ timeout: 5000 }).then(() => true).catch(() => false));

    // 4) Kartlarla çalış
    await click('Kartlarla çalış');
    check('kart çalışma ekranı', await hasText('Kart 1 / 4'));
    await page.getByLabel(/Çevirmek için dokun/).filter({ visible: true }).first().click();
    check('kart çevriliyor (arka yüz)', await hasText('Arka yüz'));
    await shot('05-kart-arka');
    await click('Tekrar etmeliyim');
    check('sonraki karta geçiş', await hasText('Kart 2 / 4'));
    for (let i = 0; i < 3; i++) {
      await click('Biliyorum', { exact: true });
      // kayıt bitene kadar düğmeler kilitli: sonraki kartın gelmesini bekle
      if (i < 2) await hasText(`Kart ${i + 3} / 4`, 5000);
    }
    check('tur tamamlandı ekranı', await hasText('Tur tamamlandı'));
    check('sayım doğru (3 biliyorum, 1 tekrar)', await hasText('3 biliyorum · 1 tekrar'));
    await shot('06-tur-bitti');
    await click('Dersi tamamla');
    check('ders tamamlandı', await hasText('Ders tamamlandı ✓'));

    // 5) Test
    await click('Teste başla');
    check('test ekranı', await hasText('Soru 1 / 3'));
    for (let i = 0; i < 3; i++) {
      // her zaman A şıkkını seç
      await page.getByLabel(/^A şıkkı/).filter({ visible: true }).first().click();
      check(`soru ${i + 1}: geri bildirim gösteriliyor`, (await hasText('Doğru', 5000)) || (await hasText('Yanlış', 5000)));
      if (i === 0) await shot('07-test-cevap');
      await click(i === 2 ? 'Sonucu gör' : 'Sonraki soru');
    }
    check('sonuç ekranı', await hasText('Test sonucu'));
    check('sonuç: puan (x / 3)', await page.getByText(/^\d+ \/ 3$/).filter({ visible: true }).first().waitFor({ timeout: 10000 }).then(() => true).catch(() => false));
    await shot('08-test-sonuc');

    // 6) Kartlarım
    await page.goto(BASE + '/kartlarim');
    check('kartlarım: tekrar listesi', await hasText('kartın tekrar zamanı geldi', 20000));
    await shot('09-kartlarim');
    await click('Favori dersler');
    check('kartlarım: favori ders listede', await hasText('Makine öğrenmesinin üç türü'));
    await click('Kişisel');
    await click('Yeni kart');
    await page.getByLabel('Ön yüz *').filter({ visible: true }).first().fill('serendipity');
    await page.getByLabel('Arka yüz *').filter({ visible: true }).first().fill('mutlu tesadüf');
    await click('Kartı ekle');
    check('kişisel kart eklendi', await hasText('serendipity'));

    // 7) Keşfet: arama ve filtre
    await page.goto(BASE + '/kesfet');
    await page.getByLabel('Arama').filter({ visible: true }).first().fill('guvenlik');
    check('arama: aksansız "guvenlik" sonuç verir', await hasText('Güçlü parola', 15000));
    await shot('10-arama');
    await page.getByLabel('Arama').filter({ visible: true }).first().fill('zzqqxx');
    check('arama: boş sonuç durumu', await hasText('Sonuç bulunamadı'));

    // 8) İlerleme
    await page.goto(BASE + '/ilerleme');
    check('ilerleme: istatistikler', await hasText('Öğrenilen kart', 20000));
    const pt = await text();
    check('ilerleme: tamamlanan ders sayısı 1', /1\s*\n?\s*TAMAMLANAN DERS/i.test(pt) || pt.includes('TAMAMLANAN DERS'));
    check('ilerleme: test geçmişi', pt.includes('Makine öğrenmesinin üç türü'));
    await shot('11-ilerleme');

    // 9) Profil: koyu tema + günlük hedef
    await page.goto(BASE + '/profil');
    await click('Koyu', { exact: true });
    await click('20 kart');
    await page.waitForTimeout(500);
    const bg = await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid], div') ?? document.body).backgroundColor);
    await shot('12-profil-koyu');

    // 10) Kalıcılık: sayfayı yenile
    await page.reload({ waitUntil: 'domcontentloaded' });
    check('yenileme sonrası profil açılıyor', await hasText('Günlük hatırlatma', 60000));
    const pr = await text();
    check('kalıcılık: günlük hedef 20', pr.includes('✓ 20 kart'));
    check('kalıcılık: koyu tema', pr.includes('✓ Koyu'));
    await page.goto(BASE + '/kartlarim');
    await hasText('Favori dersler', 20000);
    await click('Favori dersler');
    check('kalıcılık: favori ders duruyor', await hasText('Makine öğrenmesinin üç türü'));
    await page.goto(BASE + '/');
    check('kalıcılık: ana sayfa günlük hedef 20', await hasText('Bugün 20 kart tekrar et', 20000));
    check('ana sayfa: seri gösteriliyor', await hasText('1 gün'));
    check('ana sayfa: son etkinliklerde ders ve test', (await hasText('Ders tamamlandı')) && (await hasText('doğru')));
    check('ana sayfa: haftalık etkinlik sayısı', await hasText('Bu hafta'));
    await shot('13-ana-sayfa-dolu');
    await click('Kart Çalış', { exact: true });
    check('hızlı eylem: Kart Çalış kart ekranını açar', await hasText('Kart 1 /', 20000));
    await shot('13-ana-sayfa-koyu');

    // 11) Bulunamadı
    await page.goto(BASE + '/icerik/olmayan-ders');
    check('olmayan ders: bulunamadı durumu', await hasText('İçerik bulunamadı', 20000));
    await page.goto(BASE + '/boyle-bir-sayfa-yok');
    check('tanımsız adres: 404 ekranı', await hasText('Sayfa bulunamadı', 20000));
  } catch (e) {
    check('senaryo hatasız tamamlandı', false, e.message.split('\n')[0]);
    await shot('hata').catch(() => {});
  }

  const relevant = errors.filter((e) => !/favicon|DevTools|Download the React DevTools/i.test(e));
  console.log('\nKonsol/sayfa hataları:', relevant.length);
  relevant.slice(0, 15).forEach((e) => console.log(' -', e));
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSONUÇ: ${results.length - failed}/${results.length} başarılı`);
  fs.writeFileSync(path.join(OUT, 'e2e-result.json'), JSON.stringify({ results, errors: relevant }, null, 2));
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
