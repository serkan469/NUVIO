/** Teknoloji — elle yazılmış dersler (biçim için languages.mjs başlığına bakın) */
export default [
  {
    id: 'ai-1', topic: 'tech-ai', level: 'beginner', minutes: 4,
    title: 'Yapay zekâ nedir?',
    summary: 'Tanım, kısa tarihçe ve günlük hayattaki örnekler',
    sections: [
      ['Tanım', 'Yapay zekâ (artificial intelligence), normalde insan zekâsı gerektiren işleri — dil anlama, görüntü tanıma, karar verme gibi — bilgisayarların yapabilmesini amaçlayan bilgisayar bilimi alanıdır.'],
      ['Kısa tarihçe', '"Artificial intelligence" terimi 1956\'da Dartmouth Koleji\'nde düzenlenen bir yaz çalıştayının önerisiyle yaygınlaştı; öneriyi yazanlar arasında John McCarthy vardı. Alan, hızlı ilerleme ve hayal kırıklığı dönemlerinden ("yapay zekâ kışları") geçti.'],
      ['Dar ve genel yapay zekâ', 'Bugün kullanılan sistemler belirli görevlerde (çeviri, öneri, satranç) başarılı olan "dar" yapay zekâ örnekleridir. İnsan gibi her alanda öğrenip akıl yürütebilen "genel" yapay zekâ henüz bir araştırma hedefidir.'],
    ],
    examples: ['Telefonun yüz tanıma ile kilidi açması', 'E-postadaki istenmeyen posta (spam) filtresi', 'Haritaların trafik tahminiyle rota önermesi'],
    cards: [
      ['Artificial intelligence (AI)', 'Yapay zekâ', 'İnsan zekâsı gerektiren işleri yapabilen bilgisayar sistemleri alanı', 'AI helps doctors read X-rays.'],
      ['Narrow AI', 'Dar yapay zekâ', 'Tek bir görevde uzmanlaşmış sistem', 'A chess engine is narrow AI.'],
      ['Algorithm', 'Algoritma', 'Bir problemi çözmek için izlenen adımlar dizisi', 'The algorithm ranks the results.'],
    ],
    questions: [
      ['"Artificial intelligence" terimi hangi yıl düzenlenen Dartmouth çalıştayıyla yaygınlaştı?', ['1936', '1956', '1979', '1997'], 1, 'Terim 1956 Dartmouth yaz çalıştayı önerisiyle yaygınlaştı.'],
      ['Bugünkü çeviri ve öneri sistemleri genellikle hangi gruba girer?', ['Genel yapay zekâ', 'Dar yapay zekâ', 'Süper zekâ', 'Uzman olmayan sistem'], 1, 'Belirli bir görevde uzmanlaşmış sistemler dar yapay zekâdır.'],
    ],
  },
  {
    id: 'ai-2', topic: 'tech-ai', level: 'intermediate', minutes: 5,
    title: 'Makine öğrenmesinin üç türü',
    summary: 'Denetimli, denetimsiz ve pekiştirmeli öğrenme',
    sections: [
      ['Makine öğrenmesi', 'Kuralları tek tek yazmak yerine bilgisayarın örnek verilerden örüntü öğrenmesidir. Öğrenilen sonuç bir "model" olarak saklanır ve yeni veriler üzerinde tahmin yapar.'],
      ['Denetimli öğrenme', 'Veriler doğru cevaplarıyla (etiketleriyle) birlikte verilir. Örnek: "spam" ve "spam değil" diye etiketlenmiş e-postalarla bir filtre eğitmek.'],
      ['Denetimsiz öğrenme', 'Etiket yoktur; model verideki benzerlikleri kendi bulur. Örnek: müşterileri satın alma davranışına göre gruplara ayırmak (kümeleme).'],
      ['Pekiştirmeli öğrenme', 'Bir ajan, deneme yanılma ile ödül toplamayı öğrenir. Örnek: oyun oynayan ya da robot kolunu kontrol eden sistemler.'],
    ],
    examples: ['Ev fiyatı tahmini → denetimli (regresyon)', 'Haber makalelerini konularına göre gruplamak → denetimsiz', 'Oyunda puanı en çoklamayı öğrenen ajan → pekiştirmeli'],
    cards: [
      ['Supervised learning', 'Denetimli öğrenme', 'Etiketli verilerle eğitim', 'Spam filters use supervised learning.'],
      ['Unsupervised learning', 'Denetimsiz öğrenme', 'Etiketsiz verilerde örüntü bulma', 'Clustering is unsupervised.'],
      ['Reinforcement learning', 'Pekiştirmeli öğrenme', 'Ödül ve ceza ile deneme yanılma', 'The robot learned by reinforcement.'],
      ['Training data', 'Eğitim verisi', 'Modelin öğrendiği örnekler', 'More training data often helps.'],
    ],
    questions: [
      ['Etiketlenmiş fotoğraflarla kedi/köpek ayıran bir model hangi öğrenme türüdür?', ['Denetimsiz', 'Denetimli', 'Pekiştirmeli', 'Hiçbiri'], 1, 'Doğru cevaplar (etiketler) verildiği için denetimli öğrenmedir.'],
      ['Müşterileri etiket olmadan benzer gruplara ayırmak hangi türe örnektir?', ['Denetimli', 'Pekiştirmeli', 'Denetimsiz', 'Regresyon'], 2, 'Etiket olmadan gruplama (kümeleme) denetimsiz öğrenmedir.'],
      ['Ödül toplayarak deneme yanılma ile öğrenme hangisidir?', ['Pekiştirmeli öğrenme', 'Denetimli öğrenme', 'Kümeleme', 'Veri temizleme'], 0, 'Pekiştirmeli öğrenmede ajan ödül sinyaline göre davranışını düzeltir.'],
    ],
  },
  {
    id: 'ai-3', topic: 'tech-ai', level: 'advanced', minutes: 6,
    title: 'Büyük dil modelleri nasıl çalışır?',
    summary: 'Token, tahmin ve "halüsinasyon" kavramları',
    sections: [
      ['Temel fikir', 'Büyük dil modelleri (LLM) çok büyük metin kümeleri üzerinde, bir metnin devamında hangi parçanın geleceğini tahmin etmek üzere eğitilmiş yapay sinir ağlarıdır.'],
      ['Token', 'Model metni kelime ya da kelime parçalarından oluşan "token"lara böler. Cevap üretirken her adımda bir sonraki token\'ı seçer ve bunu tekrarlar.'],
      ['Transformer', 'Günümüz dil modellerinin çoğu, 2017\'de yayımlanan "Attention Is All You Need" makalesiyle tanıtılan transformer mimarisine dayanır. "Dikkat" (attention) mekanizması, cümledeki her parçanın diğerleriyle ilişkisini tartar.'],
      ['Sınırlar', 'Model akıcı ama yanlış bilgi üretebilir; buna halüsinasyon denir. Bu nedenle önemli bilgiler güvenilir kaynaklardan doğrulanmalıdır.'],
    ],
    examples: ['"Bugün hava çok…" → model en olası devamı tahmin eder: "güzel", "sıcak"…', 'Uzun bir kelime birden fazla token\'a bölünebilir.'],
    cards: [
      ['Large language model (LLM)', 'Büyük dil modeli', 'Metnin devamını tahmin etmek üzere eğitilmiş büyük sinir ağı', 'The LLM wrote a summary.'],
      ['Token', 'Belirteç', 'Modelin işlediği kelime ya da kelime parçası', 'This sentence has twelve tokens.'],
      ['Hallucination', 'Halüsinasyon', 'Modelin akıcı ama yanlış bilgi üretmesi', 'Always check for hallucinations.'],
      ['Transformer', 'Transformer mimarisi', 'Dikkat mekanizmasına dayalı sinir ağı mimarisi (2017)', 'Most modern LLMs are transformers.'],
    ],
    questions: [
      ['Bir dil modelinin akıcı ama yanlış bilgi üretmesine ne denir?', ['Overfitting', 'Halüsinasyon', 'Tokenizasyon', 'Normalizasyon'], 1, 'Bu durum halüsinasyon olarak adlandırılır; çıktılar doğrulanmalıdır.'],
      ['Transformer mimarisini tanıtan makale hangi yıl yayımlandı?', ['2007', '2012', '2017', '2022'], 2, '"Attention Is All You Need" 2017\'de yayımlandı.'],
      ['Dil modeli cevap üretirken her adımda ne yapar?', ['Tüm cevabı tek seferde kopyalar', 'Bir sonraki token\'ı seçer', 'İnternette arama yapar', 'Kelimeleri alfabetik sıralar'], 1, 'Model metni token token üretir.'],
    ],
  },
  {
    id: 'sw-1', topic: 'tech-software', level: 'beginner', minutes: 4,
    title: 'Algoritma, program ve programlama dili',
    summary: 'Yazılımın temel yapı taşları',
    sections: [
      ['Algoritma', 'Bir problemi çözmek için belirli, sıralı ve sonlu adımlar dizisidir. Yemek tarifi gündelik bir algoritma örneğidir.'],
      ['Program', 'Algoritmanın bilgisayarın çalıştırabileceği biçimde, bir programlama diliyle yazılmış halidir.'],
      ['Derleme ve yorumlama', 'Bazı diller (C, Rust) önceden makine koduna derlenir; bazıları (Python) bir yorumlayıcı tarafından satır satır çalıştırılır. Birçok dil (Java, JavaScript motorları) iki yaklaşımı birleştirir.'],
    ],
    examples: ['Algoritma: "Listedeki en büyük sayıyı bul" → ilk sayıyı en büyük kabul et, diğerleriyle tek tek karşılaştır, büyük olanı sakla.', 'Değişken: price = 100'],
    cards: [
      ['Variable', 'Değişken', 'Bir değeri saklayan, adı olan bellek alanı', 'Store the total in a variable.'],
      ['Loop', 'Döngü', 'Bir kod bloğunu koşul sağlandıkça tekrarlayan yapı', 'Use a loop to print each item.'],
      ['Compiler', 'Derleyici', 'Kaynak kodu makine koduna çeviren program', 'The compiler found an error.'],
      ['Bug', 'Hata', 'Programın beklenmedik davranmasına yol açan kusur', 'We fixed the bug yesterday.'],
    ],
    questions: [
      ['Bir problemi çözmek için sıralı ve sonlu adımlar dizisine ne denir?', ['Değişken', 'Algoritma', 'Derleyici', 'Veritabanı'], 1, 'Algoritma, sonlu ve sıralı çözüm adımlarıdır.'],
      ['Kaynak kodu çalıştırmadan önce makine koduna çeviren araç hangisidir?', ['Derleyici', 'Tarayıcı', 'Sürücü', 'Dosya yöneticisi'], 0, 'Derleyici (compiler) kaynak kodu makine koduna çevirir.'],
    ],
  },
  {
    id: 'pc-1', topic: 'tech-computer', level: 'beginner', minutes: 4,
    title: 'Bilgisayarın temel bileşenleri',
    summary: 'İşlemci, bellek, depolama ve anakart',
    sections: [
      ['İşlemci (CPU)', 'Komutları çalıştıran birimdir. Saniyede milyarlarca basit işlem yapabilir; çekirdek sayısı aynı anda yürütülebilen iş parçacıklarını etkiler.'],
      ['Bellek (RAM)', 'Çalışan programların ve verilerin geçici olarak tutulduğu hızlı bellektir. Bilgisayar kapanınca içeriği silinir.'],
      ['Depolama', 'SSD ve HDD gibi aygıtlar verileri kalıcı olarak saklar. SSD\'ler hareketli parça içermez ve genellikle HDD\'lerden çok daha hızlıdır.'],
      ['Anakart ve GPU', 'Anakart tüm bileşenleri birbirine bağlar. Ekran kartı (GPU) çok sayıda paralel hesap yapar; grafik ve yapay zekâ işlerinde kullanılır.'],
    ],
    examples: ['Çok sekme açınca yavaşlama çoğu zaman RAM yetersizliğindendir.', 'Dosyalar kapanınca kaybolmaz çünkü depolama birimine yazılmıştır.'],
    cards: [
      ['CPU', 'Merkezî işlem birimi', 'Komutları çalıştıran işlemci', 'This laptop has an eight-core CPU.'],
      ['RAM', 'Rastgele erişimli bellek', 'Geçici, hızlı çalışma belleği; elektrik kesilince silinir', '16 GB of RAM is enough for most users.'],
      ['SSD', 'Katı hâl sürücüsü', 'Flaş bellek tabanlı, hareketli parçası olmayan depolama', 'Replace the HDD with an SSD.'],
      ['GPU', 'Grafik işlem birimi', 'Paralel hesaplamada güçlü işlemci', 'Training models needs a GPU.'],
    ],
    questions: [
      ['Bilgisayar kapandığında içeriği silinen bellek hangisidir?', ['SSD', 'RAM', 'HDD', 'USB bellek'], 1, 'RAM geçici (uçucu) bellektir.'],
      ['Hareketli parça içermeyen depolama aygıtı hangisidir?', ['HDD', 'SSD', 'Disket sürücüsü', 'Optik sürücü'], 1, 'SSD flaş bellek kullanır, mekanik parçası yoktur.'],
    ],
  },
  {
    id: 'net-1', topic: 'tech-internet', level: 'intermediate', minutes: 5,
    title: 'Bir web sayfası nasıl açılır?',
    summary: 'Adres çubuğundan ekrana: DNS, TCP ve HTTP',
    sections: [
      ['1. DNS', 'Tarayıcıya yazılan alan adı (ör. ornek.com), DNS sistemi tarafından sunucunun IP adresine çevrilir. DNS, internetin "telefon rehberi" gibi çalışır.'],
      ['2. Bağlantı', 'Tarayıcı IP adresindeki sunucuya bağlanır (TCP ya da daha yeni sürümlerde QUIC). HTTPS kullanılıyorsa TLS ile şifreli bir kanal kurulur.'],
      ['3. HTTP isteği', 'Tarayıcı sayfayı bir HTTP isteğiyle (GET) ister. Sunucu durum koduyla cevap verir: 200 başarılı, 404 bulunamadı, 500 sunucu hatası.'],
      ['4. Görüntüleme', 'Tarayıcı gelen HTML\'i işler, CSS ve JavaScript dosyalarını da indirerek sayfayı ekrana çizer.'],
    ],
    examples: ['404 Not Found → istenen sayfa sunucuda yok', 'Adres çubuğundaki kilit simgesi → bağlantı HTTPS/TLS ile şifreli'],
    cards: [
      ['DNS', 'Alan adı sistemi', 'Alan adlarını IP adreslerine çevirir', 'The DNS server returned the IP address.'],
      ['IP address', 'IP adresi', 'Ağdaki bir cihazın sayısal adresi', 'Every device needs an IP address.'],
      ['HTTPS', 'Güvenli HTTP', 'TLS ile şifrelenmiş HTTP', 'Always log in over HTTPS.'],
      ['404', 'Bulunamadı', 'İstenen kaynağın sunucuda olmadığını bildiren HTTP durum kodu', 'The link gives a 404 error.'],
    ],
    questions: [
      ['Alan adını IP adresine çeviren sistem hangisidir?', ['HTTP', 'DNS', 'HTML', 'FTP'], 1, 'DNS alan adlarını IP adreslerine çözümler.'],
      ['HTTP 404 durum kodu ne anlama gelir?', ['Başarılı', 'Sunucu hatası', 'Bulunamadı', 'Yönlendirme'], 2, '404 istenen kaynağın bulunamadığını gösterir.'],
      ['HTTPS bağlantısında şifrelemeyi hangi protokol sağlar?', ['TLS', 'DNS', 'SMTP', 'DHCP'], 0, 'HTTPS, HTTP\'nin TLS üzerinden çalışan şifreli halidir.'],
    ],
  },
  {
    id: 'sec-1', topic: 'tech-security', level: 'beginner', minutes: 4,
    title: 'Güçlü parola ve çok faktörlü doğrulama',
    summary: 'Hesapları korumanın iki temel adımı',
    sections: [
      ['Güçlü parola', 'Uzunluk en önemli etkenlerden biridir. Birkaç rastgele kelimeden oluşan uzun bir parola (parola cümlesi) hem güçlü hem hatırlanabilir olabilir. Doğum tarihi, isim gibi tahmin edilebilir bilgiler kullanılmamalıdır.'],
      ['Her hesaba ayrı parola', 'Bir sitede sızan parola başka sitelerde denenir. Her hesap için farklı parola kullanmak ve bunları bir parola yöneticisinde saklamak bu riski azaltır.'],
      ['Çok faktörlü doğrulama (MFA)', 'Parolaya ek olarak ikinci bir kanıt istenir: telefondaki doğrulama uygulamasının ürettiği kod, güvenlik anahtarı ya da biyometrik doğrulama gibi. Parola çalınsa bile hesaba girmek zorlaşır.'],
    ],
    examples: ['Zayıf: Ali1990 · Daha güçlü: "mavi-kedi-tren-limon-yaz" gibi uzun, rastgele bir dizi', 'MFA: Parola + doğrulama uygulamasındaki 6 haneli kod'],
    cards: [
      ['Password manager', 'Parola yöneticisi', 'Parolaları şifreli bir kasada saklayan uygulama', 'I use a password manager for all accounts.'],
      ['Multi-factor authentication (MFA)', 'Çok faktörlü doğrulama', 'Paroladan başka bir kanıtın da istenmesi', 'Turn on MFA for your email.'],
      ['Passphrase', 'Parola cümlesi', 'Birkaç kelimeden oluşan uzun parola', 'A long passphrase is easier to remember.'],
    ],
    questions: [
      ['Aynı parolayı birçok sitede kullanmanın asıl riski nedir?', ['Parola daha kısa olur', 'Bir sızıntıda diğer hesaplar da ele geçirilebilir', 'Siteler yavaşlar', 'Risk yoktur'], 1, 'Sızan parolalar başka sitelerde otomatik olarak denenir.'],
      ['Aşağıdakilerden hangisi ikinci doğrulama faktörüne örnektir?', ['Kullanıcı adı', 'Doğrulama uygulamasının ürettiği kod', 'E-posta adresi', 'Profil fotoğrafı'], 1, 'Doğrulama uygulaması kodu "sahip olunan bir şey" faktörüdür.'],
    ],
  },
  {
    id: 'sec-2', topic: 'tech-security', level: 'beginner', minutes: 4,
    title: 'Oltalama (phishing) saldırılarını tanımak',
    summary: 'Sahte mesajların ortak işaretleri',
    sections: [
      ['Nedir?', 'Oltalama, saldırganın güvenilir bir kurum ya da kişi gibi davranarak parola, kart bilgisi gibi verileri ele geçirmeye çalışmasıdır. E-posta, SMS veya sosyal medya üzerinden gelebilir.'],
      ['Uyarı işaretleri', 'Acele ettiren dil ("hesabınız 24 saat içinde kapatılacak"), gönderenin adresiyle kurum adının uyuşmaması, beklenmedik ek dosyalar ve tıklanacak bağlantının gerçek adresinin farklı bir alan adına gitmesi.'],
      ['Ne yapmalı?', 'Bağlantıya tıklamak yerine kurumun sitesine adresi kendiniz yazarak girin ya da resmî numarasından arayın. Bilgi girdiyseniz parolanızı hemen değiştirin ve kurumu bilgilendirin.'],
    ],
    examples: ['"banka-guvenlik-dogrulama.xyz" gibi kurumun gerçek alan adı olmayan bağlantılar', '"Kargonuz bekliyor, ücreti ödeyin" içerikli beklenmedik SMS\'ler'],
    cards: [
      ['Phishing', 'Oltalama', 'Güvenilir biri gibi davranarak bilgi çalma girişimi', 'The email was a phishing attempt.'],
      ['Smishing', 'SMS oltalaması', 'SMS yoluyla yapılan oltalama', 'Be careful with smishing messages.'],
      ['Spoofing', 'Sahtecilik / kimlik taklidi', 'Gönderen bilgisini başkasıymış gibi göstermek', 'The sender address was spoofed.'],
    ],
    questions: [
      ['Aşağıdakilerden hangisi oltalama işareti olabilir?', ['Kurumun resmî alan adından gelen bilgilendirme', 'Acele ettiren dil ve beklenmedik bağlantı', 'Önceden kurduğunuz takvim hatırlatması', 'Kendi yazdığınız not'], 1, 'Aciliyet baskısı ve şüpheli bağlantı tipik oltalama işaretleridir.'],
      ['Şüpheli bir bankadan gelen bağlantı için en güvenli davranış hangisidir?', ['Bağlantıya tıklayıp kontrol etmek', 'Siteye adresi kendiniz yazarak girmek', 'Mesajı arkadaşlara iletmek', 'Kart bilgisini girip sonra iptal etmek'], 1, 'Adresi kendiniz yazmak sahte siteye yönlenmeyi önler.'],
    ],
  },
  {
    id: 'tech-mis-1', topic: 'tech-mis', level: 'beginner', minutes: 4,
    title: 'Veri, enformasyon, bilgi, bilgelik',
    summary: 'DIKW piramidi',
    sections: [
      ['Veri (data)', 'İşlenmemiş ham gerçeklerdir: "38", "Ankara", "12:30". Tek başına anlamı sınırlıdır.'],
      ['Enformasyon (information)', 'Verinin düzenlenip bağlama oturtulmuş halidir: "Ankara\'da saat 12:30\'da sıcaklık 38 °C."'],
      ['Bilgi ve bilgelik', 'Bilgi (knowledge), enformasyonun deneyimle birleşip nasıl kullanılacağının bilinmesidir. Bilgelik (wisdom) ise bu bilgiyle doğru kararı vermektir. Bu dört katmana DIKW piramidi denir; Yönetim Bilişim Sistemleri derslerinde sık kullanılan bir modeldir.'],
    ],
    examples: ['Veri: satış kayıtları · Enformasyon: "Bu ay satışlar %10 düştü" · Bilgi: düşüşün nedeni · Bilgelik: doğru aksiyon'],
    cards: [
      ['Data', 'Veri', 'İşlenmemiş ham gerçekler', 'Raw data is cleaned before analysis.'],
      ['Information', 'Enformasyon', 'Anlamlı hale getirilmiş veri', 'The report turns data into information.'],
      ['Knowledge', 'Bilgi, birikim', 'Deneyimle birleşmiş enformasyon', 'Knowledge comes from experience.'],
    ],
    questions: [
      ['İşlenmemiş ham gerçeklere ne denir?', ['Enformasyon', 'Bilgelik', 'Veri', 'Bilgi'], 2, 'Veri (data) işlenmemiş ham gerçeklerdir.'],
      ['"Bu ay satışlar %10 düştü" ifadesi DIKW piramidinde hangi katmandadır?', ['Veri', 'Enformasyon', 'Bilgelik', 'Hiçbiri'], 1, 'Veriler düzenlenip anlamlı bir ifadeye dönüşmüştür: enformasyon.'],
    ],
  },
];
