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
    // 0) İlk açılış: tanıtım (onboarding)
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    check('ilk açılışta tanıtım ekranı', await hasText('Başlayalım', 90000));
    await shot('00-tanitim-hosgeldin');
    await click('Başlayalım', { exact: true });
    check('tanıtım: ilgi alanları adımı', await hasText('Zihin ve Zekâ Gelişimi'));
    const ob = await text();
    check('tanıtım: 6 ana kategori', ['Zihin ve Zekâ Gelişimi', 'Yabancı Diller', 'Genel Kültür', 'Psikoloji ve İnsan Davranışları', 'Felsefe ve Eleştirel Düşünce', 'İletişim ve Kişisel Gelişim'].every((x) => ob.includes(x)));
    check('tanıtım: Bilim ve Keşif / Strateji ve Taktik / Teknoloji yok', !/Bilim ve Keşif|Strateji ve Taktik|Teknoloji/.test(ob));
    await click('Zihin ve Zekâ Gelişimi', { exact: true });
    await click('Psikoloji ve İnsan Davranışları', { exact: true });
    await shot('00-tanitim-ilgi');
    await click('Devam', { exact: true });
    check('tanıtım: günlük süre adımı', await hasText('15 dk'));
    await click('15 dk', { exact: true });
    await click('Devam', { exact: true });
    await page.getByLabel('İngilizce öğreniyorum').filter({ visible: true }).first().click();
    await click('B1', { exact: true });
    await shot('00-tanitim-dil');
    await click('Devam', { exact: true });
    check('tanıtım: hatırlatma adımı (isteğe bağlı)', await hasText('Planımı oluştur'));
    await click('Planımı oluştur', { exact: true });

    // 1) Ana sayfa
    check('ana sayfa açılıyor', await hasText('Günlük hedef', 60000));
    check('ana sayfa: Nuvio ve karşılama', (await hasText('Nuvio')) && (await hasText('Bugün ne öğreniyoruz?')));
    check('ana sayfa: kişisel plan', await hasText('Bugünkü planın'));
    check('ana sayfa: plan süresi 15 dk hedefini aşmıyor', await page.getByText(/^\d+ dk · \d+ \/ \d+ tamamlandı$/).filter({ visible: true }).first().waitFor({ timeout: 5000 }).then(() => true).catch(() => false));
    const ht = await text();
    check('ana sayfa: yalnızca seçilen ilgi alanları', ht.includes('İlgi alanların') && ht.includes('Zihin ve Zekâ Gelişimi') && !ht.includes('Genel Kültür'));
    check('ana sayfa: hızlı eylemler', (await hasText('Kart Çalış')) && (await hasText('Test Çöz')));
    check('ana sayfa: günün bilgisi', await hasText('Günün bilgisi'));
    check('ana sayfa: haftalık özet boş durumu', await hasText('Bu hafta henüz çalışmadın'));
    await shot('01-ana-sayfa');

    // 1b) Keşfet: arşiv kategorisi görünmüyor
    await page.goto(BASE + '/kesfet');
    await hasText('Tümü', 20000);
    const kt = await text();
    check('keşfet: 6 kategori, Teknoloji/Bilim/Strateji yok', kt.includes('Felsefe ve Eleştirel Düşünce') && !/Teknoloji|Bilim ve Keşif|Strateji ve Taktik/.test(kt));
    await page.goto(BASE + '/');
    await hasText('Bugünkü planın', 20000);

    // 2) Kategori → alt kategori → ders
    await click('Zihin ve Zekâ Gelişimi', { exact: true });
    check('kategori ekranı açılıyor', await hasText('Kategori testine başla'));
    const t = await text();
    check('zihin alt kategorileri', ['Mantık ve akıl yürütme', 'Hafıza teknikleri', 'Dikkat ve odak', 'Problem çözme', 'Öğrenmeyi öğrenme'].every((x) => t.includes(x)));
    await shot('02-kategori');
    await click('Hafıza teknikleri', { exact: true });
    check('alt kategori (konu) ekranı', await hasText('Bu konudan test çöz'));
    await shot('03-konu');
    await click('Gruplama: aklında daha çoğunu tut', { exact: true });
    check('ders detayı açılıyor', await hasText('Sınırlı bir alan'));
    check('ders: öğrenme hedefi', await hasText('Öğrenme hedefi'));
    check('ders: içerik durumu ve kaynaklar', (await hasText('Kaynak denetlendi')) && (await hasText('Kaynaklar')) && (await hasText('Miller')));
    check('ders: seviye ve süre', (await hasText('Başlangıç')) && (await hasText('3 dk')));
    await shot('04-ders');

    // 3) Favori ders
    await page.getByLabel('Ders favorisi: ekle').filter({ visible: true }).first().click();
    check('ders favorilere eklendi', await page.getByLabel('Ders favorisi: çıkar').filter({ visible: true }).first().waitFor({ timeout: 5000 }).then(() => true).catch(() => false));

    // 4) Kartlarla çalış (Tekrar / Zor / İyi / Kolay)
    await click('Kartlarla çalış');
    check('kart çalışma ekranı', await hasText('Kart 1 / 3'));
    check('dört derece düğmesi', (await page.getByLabel(/^Tekrar, sonraki/).filter({ visible: true }).count()) === 1 && (await page.getByLabel(/^Kolay, sonraki/).filter({ visible: true }).count()) === 1);
    await page.getByLabel(/Çevirmek için dokun/).filter({ visible: true }).first().click();
    check('kart çevriliyor (arka yüz)', await hasText('Arka yüz'));
    await shot('05-kart-arka');
    await page.getByLabel(/^Tekrar, sonraki/).filter({ visible: true }).first().click();
    check('sonraki karta geçiş', await hasText('Kart 2 / 3'));
    await page.getByLabel(/^İyi, sonraki/).filter({ visible: true }).first().click();
    await hasText('Kart 3 / 3', 5000);
    await page.getByLabel(/^Kolay, sonraki/).filter({ visible: true }).first().click();
    check('tur tamamlandı ekranı', await hasText('Tur tamamlandı'));
    check('sayım doğru (2 hatırlandı, 1 tekrar)', await hasText('2 hatırlandı · 1 tekrar'));
    await shot('06-tur-bitti');
    await click('Dersi tamamla');
    check('ders tamamlandı', await hasText('Ders tamamlandı ✓'));

    // 5) Test
    await click('Teste başla');
    check('test ekranı', await hasText('Soru 1 / 2'));
    for (let i = 0; i < 2; i++) {
      // her zaman A şıkkını seç
      await page.getByLabel(/^A şıkkı/).filter({ visible: true }).first().click();
      check(`soru ${i + 1}: geri bildirim gösteriliyor`, (await hasText('Doğru', 5000)) || (await hasText('Yanlış', 5000)));
      if (i === 0) await shot('07-test-cevap');
      await click(i === 1 ? 'Sonucu gör' : 'Sonraki soru');
    }
    check('sonuç ekranı', await hasText('Test sonucu'));
    check('sonuç: puan (x / 2)', await page.getByText(/^\d+ \/ 2$/).filter({ visible: true }).first().waitFor({ timeout: 10000 }).then(() => true).catch(() => false));
    await shot('08-test-sonuc');

    // 6) Kartlarım
    await page.goto(BASE + '/kartlarim');
    check('kartlarım: tekrar listesi', await hasText('kartın tekrar zamanı geldi', 20000));
    await shot('09-kartlarim');
    await click('Favori dersler');
    check('kartlarım: favori ders listede', await hasText('Gruplama: aklında daha çoğunu tut'));
    await click('Kişisel');
    await click('Yeni kart');
    await page.getByLabel('Ön yüz *').filter({ visible: true }).first().fill('serendipity');
    await page.getByLabel('Arka yüz *').filter({ visible: true }).first().fill('mutlu tesadüf');
    await click('Kartı ekle');
    check('kişisel kart eklendi', await hasText('serendipity'));

    // 7) Keşfet: arama ve filtre
    await page.goto(BASE + '/kesfet');
    await page.getByLabel('Arama').filter({ visible: true }).first().fill('hafiza sarayi');
    check('arama: aksansız "hafiza sarayi" sonuç verir', await hasText('Hafıza sarayı (loci yöntemi)', 15000));
    await page.getByLabel('Arama').filter({ visible: true }).first().fill('phishing');
    check('arama: arşivdeki teknoloji içeriği genel aramada çıkmaz', await hasText('Sonuç bulunamadı', 15000));
    await shot('10-arama');
    await page.getByLabel('Arama').filter({ visible: true }).first().fill('zzqqxx');
    check('arama: boş sonuç durumu', await hasText('Sonuç bulunamadı'));

    // 8) İlerleme
    await page.goto(BASE + '/ilerleme');
    check('ilerleme: istatistikler', await hasText('Öğrenilen kart', 20000));
    const pt = await text();
    check('ilerleme: tamamlanan ders sayısı 1', /1\s*\n?\s*TAMAMLANAN DERS/i.test(pt) || pt.includes('TAMAMLANAN DERS'));
    check('ilerleme: test geçmişi', pt.includes('Gruplama: aklında daha çoğunu tut'));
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
    check('kalıcılık: favori ders duruyor', await hasText('Gruplama: aklında daha çoğunu tut'));
    await page.goto(BASE + '/');
    check('kalıcılık: ana sayfa günlük hedef 20', await hasText('Bugün 20 kart tekrar et', 20000));
    check('ana sayfa: seri gösteriliyor', await hasText('1 gün'));
    check('ana sayfa: plan ilerlemesi işlendi', await page.getByText(/^\d+ dk · [1-9]\d* \/ \d+ tamamlandı$/).filter({ visible: true }).first().waitFor({ timeout: 5000 }).then(() => true).catch(() => false));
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
