/** Genel Kültür — elle yazılmış dersler. Tarihler genel kabul gören kaynaklardaki yaygın değerlerdir. */
export default [
  {
    id: 'hist-1', topic: 'cul-history', level: 'beginner', minutes: 4,
    title: 'Yazının icadı',
    summary: 'Tarih öncesinden tarih çağlarına geçiş',
    sections: [
      ['Sümerler ve çivi yazısı', 'Bilinen en eski yazı sistemlerinden biri, Güney Mezopotamya\'da Sümerlerin geliştirdiği çivi yazısıdır. İlk örnekler MÖ 4. binyılın sonlarına (yaklaşık MÖ 3200) tarihlenir ve kil tabletlere sivri uçlu kalemle yazılmıştır.'],
      ['Neden önemli?', 'Yazının kullanılmaya başlanması tarih öncesi çağlarla tarih çağları arasındaki sınır kabul edilir. İlk yazılı belgeler çoğunlukla ticaret, vergi ve mal kayıtlarıdır.'],
      ['Anadolu\'da yazı', 'Anadolu\'da tarih çağları, MÖ 2. binyılın başlarında Asurlu tüccarların getirdiği çivi yazısıyla başlar. Kayseri yakınlarındaki Kültepe\'de (antik Kaniş) bulunan binlerce tablet bu dönemin ticaretini anlatır.'],
    ],
    examples: ['Kil tablet üzerinde arpa ve koyun sayımı kayıtları', 'Kültepe tabletleri: Asur ile Anadolu arasındaki ticaret mektupları'],
    cards: [
      ['Çivi yazısı', 'Sümerlerin yazısı', 'Kil tabletlere çivi biçiminde izlerle yazılır', 'Yaklaşık MÖ 3200, Mezopotamya'],
      ['Tarih çağları', 'Yazının kullanılmasıyla başlar', 'Yazı öncesi döneme tarih öncesi çağlar denir', ''],
      ['Kültepe tabletleri', 'Anadolu\'nun ilk yazılı belgeleri', 'Asurlu tüccarların ticaret kayıtları (Kaniş)', 'Kayseri yakınları'],
    ],
    questions: [
      ['Çivi yazısını geliştiren uygarlık hangisidir?', ['Hititler', 'Sümerler', 'Romalılar', 'Frigler'], 1, 'Çivi yazısı Güney Mezopotamya\'da Sümerler tarafından geliştirildi.'],
      ['Tarih öncesi çağlarla tarih çağlarını ayıran olay nedir?', ['Ateşin bulunması', 'Tarımın başlaması', 'Yazının kullanılması', 'Tekerleğin icadı'], 2, 'Tarih çağları yazının kullanılmasıyla başlar.'],
      ['Anadolu\'da yazıyı kullanan ilk belgeler hangi yerde bulunmuştur?', ['Göbeklitepe', 'Kültepe (Kaniş)', 'Efes', 'Truva'], 1, 'Kültepe tabletleri Anadolu\'nun ilk yazılı belgeleri kabul edilir.'],
    ],
  },
  {
    id: 'hist-2', topic: 'cul-history', level: 'beginner', minutes: 5,
    title: 'Kurtuluştan Cumhuriyet\'e: önemli tarihler',
    summary: '1920–1924 arasındaki dönüm noktaları',
    sections: [
      ['TBMM\'nin açılışı', 'Türkiye Büyük Millet Meclisi 23 Nisan 1920\'de Ankara\'da açıldı. Bu tarih bugün Ulusal Egemenlik ve Çocuk Bayramı olarak kutlanır.'],
      ['Saltanatın kaldırılması ve Lozan', 'Saltanat 1 Kasım 1922\'de kaldırıldı. Lozan Barış Antlaşması 24 Temmuz 1923\'te imzalandı ve yeni Türk devletinin sınırları ile bağımsızlığı uluslararası alanda tanındı.'],
      ['Cumhuriyet', 'Cumhuriyet 29 Ekim 1923\'te ilan edildi ve Mustafa Kemal ilk cumhurbaşkanı seçildi. Halifelik 3 Mart 1924\'te kaldırıldı.'],
    ],
    examples: ['23 Nisan 1920 → TBMM açıldı', '24 Temmuz 1923 → Lozan', '29 Ekim 1923 → Cumhuriyet ilan edildi'],
    cards: [
      ['23 Nisan 1920', 'TBMM\'nin açılışı', 'Ulusal Egemenlik ve Çocuk Bayramı', ''],
      ['24 Temmuz 1923', 'Lozan Barış Antlaşması', 'Yeni devletin bağımsızlığı uluslararası alanda tanındı', ''],
      ['29 Ekim 1923', 'Cumhuriyetin ilanı', 'İlk cumhurbaşkanı Mustafa Kemal', ''],
      ['3 Mart 1924', 'Halifeliğin kaldırılması', 'Aynı gün Tevhid-i Tedrisat Kanunu da kabul edildi', ''],
    ],
    questions: [
      ['Cumhuriyet hangi tarihte ilan edildi?', ['23 Nisan 1920', '29 Ekim 1923', '24 Temmuz 1923', '1 Kasım 1922'], 1, 'Cumhuriyet 29 Ekim 1923\'te ilan edildi.'],
      ['Lozan Barış Antlaşması hangi tarihte imzalandı?', ['24 Temmuz 1923', '30 Ağustos 1922', '3 Mart 1924', '19 Mayıs 1919'], 0, 'Lozan Barış Antlaşması 24 Temmuz 1923\'te imzalandı.'],
      ['Saltanat hangi tarihte kaldırıldı?', ['29 Ekim 1923', '1 Kasım 1922', '23 Nisan 1920', '3 Mart 1924'], 1, 'Saltanat 1 Kasım 1922\'de kaldırıldı.'],
    ],
  },
  {
    id: 'hist-3', topic: 'cul-history', level: 'intermediate', minutes: 5,
    title: 'Sanayi Devrimi',
    summary: 'El emeğinden makineli üretime',
    sections: [
      ['Nerede ve ne zaman?', 'Sanayi Devrimi 18. yüzyılın ikinci yarısında İngiltere\'de başladı, 19. yüzyılda Avrupa\'ya ve Kuzey Amerika\'ya yayıldı.'],
      ['Buhar ve dokuma', 'Dokuma sektöründeki makineleşme ve James Watt\'ın geliştirdiği daha verimli buhar makinesi (patent 1769), fabrikalarda büyük ölçekli üretimi mümkün kıldı. Buhar gücü daha sonra demiryolları ve gemilerde de kullanıldı.'],
      ['Toplumsal sonuçları', 'Kentlere göç hızlandı, işçi sınıfı oluştu; uzun çalışma saatleri ve çocuk işçiliği gibi sorunlar zamanla iş hukukunun ve sendikaların doğmasına yol açtı.'],
    ],
    examples: ['Atölyeden fabrikaya geçiş', 'Demiryollarıyla ulaşım süresinin kısalması'],
    cards: [
      ['Sanayi Devrimi', 'Makineli üretime geçiş', '18. yüzyıl ikinci yarısı, İngiltere', ''],
      ['James Watt', 'Buhar makinesini geliştiren mühendis', 'Daha verimli buhar makinesi, 1769 patenti', ''],
      ['Kentleşme', 'Kırdan kente göç', 'Fabrikaların çevresinde büyüyen şehirler', ''],
    ],
    questions: [
      ['Sanayi Devrimi hangi ülkede başladı?', ['Fransa', 'Almanya', 'İngiltere', 'ABD'], 2, 'Sanayi Devrimi 18. yüzyılda İngiltere\'de başladı.'],
      ['Sanayi Devrimi\'nin toplumsal sonuçlarından biri hangisidir?', ['Kırsal nüfusun artması', 'Kentleşmenin hızlanması', 'Ticaretin durması', 'Yazının icadı'], 1, 'Fabrikalar iş gücünü kentlere çekti.'],
    ],
  },
  {
    id: 'geo-1', topic: 'cul-geography', level: 'beginner', minutes: 4,
    title: 'Kıtalar ve okyanuslar',
    summary: 'Dünya haritasının temel parçaları',
    sections: [
      ['Kıtalar', 'Yaygın kullanılan modelde yedi kıta vardır: Asya, Afrika, Kuzey Amerika, Güney Amerika, Antarktika, Avrupa ve Avustralya (Okyanusya). Yüzölçümü ve nüfus bakımından en büyük kıta Asya\'dır.'],
      ['Okyanuslar', 'Beş okyanus genellikle şöyle sayılır: Pasifik (Büyük Okyanus), Atlas, Hint, Güney (Antarktik) ve Arktik (Kuzey Buz Denizi). En büyüğü Pasifik, en küçüğü Arktik\'tir.'],
      ['Su ve kara', 'Dünya yüzeyinin yaklaşık %71\'i sularla kaplıdır.'],
    ],
    examples: ['Türkiye toprakları Asya ve Avrupa kıtalarında yer alır.', 'Antarktika en soğuk ve en kurak kıtadır.'],
    cards: [
      ['Asya', 'En büyük kıta', 'Yüzölçümü ve nüfus bakımından', ''],
      ['Pasifik Okyanusu', 'En büyük okyanus', 'Büyük Okyanus olarak da bilinir', ''],
      ['Arktik Okyanusu', 'En küçük okyanus', 'Kuzey Buz Denizi', ''],
    ],
    questions: [
      ['Dünyanın en büyük okyanusu hangisidir?', ['Atlas', 'Hint', 'Pasifik', 'Arktik'], 2, 'Pasifik (Büyük Okyanus) en büyük okyanustur.'],
      ['Dünya yüzeyinin yaklaşık ne kadarı sularla kaplıdır?', ['%30', '%50', '%71', '%90'], 2, 'Yüzeyin yaklaşık %71\'i sudur.'],
      ['Yüzölçümü en büyük kıta hangisidir?', ['Afrika', 'Asya', 'Kuzey Amerika', 'Antarktika'], 1, 'Asya hem yüzölçümü hem nüfus bakımından en büyük kıtadır.'],
    ],
  },
  {
    id: 'geo-2', topic: 'cul-geography', level: 'beginner', minutes: 4,
    title: 'Türkiye\'nin coğrafi bölgeleri',
    summary: 'Yedi bölge ve önemli yer şekilleri',
    sections: [
      ['Yedi bölge', 'Türkiye 1941\'de Ankara\'da toplanan Birinci Coğrafya Kongresi\'nde yedi bölgeye ayrıldı: Marmara, Ege, Akdeniz, İç Anadolu, Karadeniz, Doğu Anadolu ve Güneydoğu Anadolu.'],
      ['Zirveler ve göller', 'En yüksek dağ yaklaşık 5137 metre ile Ağrı Dağı, en büyük göl Van Gölü\'dür. Van Gölü sodalı (tuzlu-alkali) bir göldür.'],
      ['Akarsular', 'Tamamı Türkiye sınırları içinde kalan en uzun akarsu Kızılırmak\'tır. Fırat ve Dicle Türkiye\'den doğup Basra Körfezi\'ne ulaşır.'],
    ],
    examples: ['En büyük bölge yüzölçümü bakımından Doğu Anadolu\'dur.', 'Marmara bölgesi en kalabalık bölgedir.'],
    cards: [
      ['Ağrı Dağı', 'Türkiye\'nin en yüksek dağı', 'Yaklaşık 5137 m', ''],
      ['Van Gölü', 'Türkiye\'nin en büyük gölü', 'Sodalı bir göl', ''],
      ['Kızılırmak', 'Sınırlar içindeki en uzun akarsu', 'Karadeniz\'e dökülür', ''],
    ],
    questions: [
      ['Türkiye kaç coğrafi bölgeye ayrılır?', ['5', '6', '7', '8'], 2, '1941 Birinci Coğrafya Kongresi\'nde yedi bölge belirlendi.'],
      ['Türkiye\'nin en yüksek dağı hangisidir?', ['Erciyes', 'Ağrı Dağı', 'Uludağ', 'Süphan'], 1, 'Ağrı Dağı yaklaşık 5137 m ile en yüksek dağdır.'],
      ['Tamamı Türkiye sınırları içinde kalan en uzun akarsu hangisidir?', ['Fırat', 'Sakarya', 'Kızılırmak', 'Dicle'], 2, 'Kızılırmak tamamı yurt içinde kalan en uzun akarsudur.'],
    ],
  },
  {
    id: 'culture-science-1', topic: 'cul-science', level: 'beginner', minutes: 4,
    title: 'Matbaa ve hareketli harf',
    summary: 'Bilginin çoğaltılmasında devrim',
    sections: [
      ['Gutenberg', 'Johannes Gutenberg 15. yüzyılın ortalarında (yaklaşık 1450) Mainz\'da metal hareketli harflerle çalışan bir baskı sistemi geliştirdi. Gutenberg İncili 1450\'lerin ortasında basıldı.'],
      ['Daha önce de vardı', 'Hareketli harf fikri Avrupa\'dan önce Doğu Asya\'da biliniyordu: Çin\'de 11. yüzyılda Bi Sheng pişmiş kil harfler kullandı; Kore\'de 1377\'de metal harflerle basılmış "Jikji" günümüze ulaşan en eski metal harfli kitaplardandır.'],
      ['Etkisi', 'Kitaplar daha hızlı ve ucuza çoğaltılabildi; okuryazarlığın yayılmasına, Rönesans ve Reform düşüncelerinin dolaşımına katkı sağladı.'],
    ],
    examples: ['El yazması bir kitabın kopyalanması aylar sürebilirken baskıyla yüzlerce kopya üretilebildi.'],
    cards: [
      ['Johannes Gutenberg', 'Avrupa\'da metal hareketli harfli baskı', 'Mainz, yaklaşık 1450', ''],
      ['Jikji', 'Kore, 1377', 'Günümüze ulaşan en eski metal harfli kitaplardan', ''],
      ['Hareketli harf', 'Tek tek dizilebilen harf blokları', 'Her sayfa için yeniden düzenlenebilir', ''],
    ],
    questions: [
      ['Gutenberg baskı sistemini yaklaşık hangi yıllarda geliştirdi?', ['1050', '1250', '1450', '1650'], 2, 'Gutenberg\'in sistemi 15. yüzyıl ortasına, yaklaşık 1450\'ye tarihlenir.'],
      ['Hangisi doğrudur?', ['Hareketli harf ilk kez Avrupa\'da kullanıldı', 'Doğu Asya\'da hareketli harf Gutenberg\'den önce kullanılıyordu', 'Matbaa 19. yüzyılda icat edildi', 'Gutenberg kil harf kullandı'], 1, 'Çin\'de Bi Sheng (11. yy) ve Kore\'de Jikji (1377) daha önceki örneklerdir.'],
    ],
  },
  {
    id: 'sci-2', topic: 'cul-science', level: 'beginner', minutes: 4,
    title: 'Hücre: canlılığın temel birimi',
    summary: 'Hücrenin keşfi ve hücre teorisi',
    sections: [
      ['İlk gözlem', 'Robert Hooke 1665\'te yayımlanan "Micrographia" adlı eserinde mantar (şişe mantarı) dokusunu mikroskopla inceledi ve gördüğü küçük odacıklara "cell" (hücre) adını verdi.'],
      ['Hücre teorisi', '1838–1839 yıllarında Matthias Schleiden bitkilerin, Theodor Schwann hayvanların hücrelerden oluştuğunu öne sürdü. Rudolf Virchow 1855\'te "her hücre bir başka hücreden gelir" ilkesini yaygınlaştırdı.'],
      ['Temel ilkeler', 'Tüm canlılar bir ya da daha çok hücreden oluşur; hücre canlılığın temel yapı ve işlev birimidir; hücreler önceden var olan hücrelerin bölünmesiyle oluşur.'],
    ],
    examples: ['Bakteriler tek hücreli canlılardır.', 'İnsan vücudu trilyonlarca hücreden oluşur.'],
    cards: [
      ['Robert Hooke', '"Hücre" adını veren bilim insanı', 'Micrographia, 1665', ''],
      ['Hücre teorisi', 'Tüm canlılar hücrelerden oluşur', 'Schleiden ve Schwann, 1838–1839', ''],
      ['Rudolf Virchow', '"Her hücre bir hücreden gelir"', '1855', ''],
    ],
    questions: [
      ['"Hücre" (cell) adını ilk kez kullanan kimdir?', ['Isaac Newton', 'Robert Hooke', 'Charles Darwin', 'Louis Pasteur'], 1, 'Hooke 1665\'te mantar dokusundaki odacıklara cell adını verdi.'],
      ['Hücre teorisine göre aşağıdakilerden hangisi doğrudur?', ['Hücreler cansız maddeden kendiliğinden oluşur', 'Hücreler var olan hücrelerin bölünmesiyle oluşur', 'Yalnızca hayvanlar hücrelerden oluşur', 'Bitkilerde hücre yoktur'], 1, 'Virchow\'un ilkesi: her hücre bir başka hücreden gelir.'],
    ],
  },
  {
    id: 'sci-3', topic: 'cul-science', level: 'intermediate', minutes: 5,
    title: 'Newton\'un hareket yasaları',
    summary: 'Eylemsizlik, kuvvet ve etki-tepki',
    sections: [
      ['Principia', 'Isaac Newton hareket yasalarını 1687\'de yayımlanan "Philosophiæ Naturalis Principia Mathematica" adlı eserinde ortaya koydu. Aynı eserde evrensel çekim yasası da yer alır.'],
      ['1. yasa: eylemsizlik', 'Bir cisme net bir kuvvet etki etmedikçe cisim durgunsa durgun kalır, hareket ediyorsa sabit hızla düz bir çizgide hareketini sürdürür.'],
      ['2. yasa: F = m·a', 'Bir cisme etki eden net kuvvet, kütlesi ile ivmesinin çarpımına eşittir. Aynı kuvvet daha ağır bir cismi daha az hızlandırır.'],
      ['3. yasa: etki-tepki', 'Bir cisim diğerine kuvvet uygularsa, ikinci cisim de birinciye eşit büyüklükte ve zıt yönde kuvvet uygular.'],
    ],
    examples: ['Otobüs aniden fren yapınca yolcuların öne savrulması → eylemsizlik', 'Roketin gazları geriye itip ileri gitmesi → etki-tepki'],
    cards: [
      ['Eylemsizlik', 'Newton\'un 1. yasası', 'Net kuvvet yoksa hareket durumu değişmez', ''],
      ['F = m·a', 'Newton\'un 2. yasası', 'Kuvvet = kütle × ivme', ''],
      ['Etki-tepki', 'Newton\'un 3. yasası', 'Eşit büyüklükte, zıt yönde kuvvetler', ''],
    ],
    questions: [
      ['Roketin egzoz gazlarını geriye iterek ileri gitmesi hangi yasayla açıklanır?', ['Eylemsizlik', 'F = m·a', 'Etki-tepki', 'Evrensel çekim'], 2, 'Gazlara uygulanan kuvvetin tepkisi roketi ileri iter.'],
      ['Newton hareket yasalarını hangi eserinde yayımladı?', ['Micrographia', 'Principia', 'Türlerin Kökeni', 'Diyaloglar'], 1, 'Principia 1687\'de yayımlandı.'],
      ['Aynı kuvvet iki kat kütleli bir cisme uygulanırsa ivme nasıl değişir?', ['İki katına çıkar', 'Yarıya iner', 'Değişmez', 'Dört katına çıkar'], 1, 'a = F/m olduğundan kütle iki katına çıkınca ivme yarıya iner.'],
    ],
  },
  {
    id: 'art-1', topic: 'cul-art', level: 'intermediate', minutes: 5,
    title: 'Rönesans',
    summary: 'Avrupa\'da sanat ve düşüncede yeniden doğuş',
    sections: [
      ['Nerede başladı?', 'Rönesans ("yeniden doğuş") 14. yüzyılda İtalya\'da, özellikle Floransa\'da başladı ve 15–16. yüzyıllarda Avrupa\'ya yayıldı. Antik Yunan ve Roma eserlerine duyulan ilgi bu dönemin temelini oluşturdu.'],
      ['Sanattaki yenilikler', 'Doğrusal perspektif, anatomiye dayalı gerçekçi insan figürleri ve ışık-gölge kullanımı öne çıktı. Mimar Filippo Brunelleschi doğrusal perspektifin kurallarını ortaya koyanlar arasında sayılır.'],
      ['Ustalar', 'Leonardo da Vinci (Mona Lisa, Son Akşam Yemeği), Michelangelo (Davut heykeli, Sistina Şapeli tavan freskleri) ve Rafael (Atina Okulu) dönemin en tanınmış sanatçılarıdır.'],
    ],
    examples: ['Sistina Şapeli tavanı: Michelangelo, 1508–1512', 'Atina Okulu: Rafael, Vatikan'],
    cards: [
      ['Rönesans', '"Yeniden doğuş"', '14. yüzyıl İtalya, Floransa', ''],
      ['Leonardo da Vinci', 'Mona Lisa, Son Akşam Yemeği', 'Ressam, mühendis, bilim insanı', ''],
      ['Michelangelo', 'Davut, Sistina Şapeli tavanı', 'Heykeltıraş ve ressam', ''],
      ['Doğrusal perspektif', 'Derinlik yanılsaması tekniği', 'Paralel çizgiler bir kaçış noktasında birleşir', ''],
    ],
    questions: [
      ['Rönesans hangi ülkede başladı?', ['Fransa', 'İngiltere', 'İtalya', 'İspanya'], 2, 'Rönesans 14. yüzyılda İtalya\'da başladı.'],
      ['Sistina Şapeli\'nin tavan fresklerini kim yaptı?', ['Rafael', 'Michelangelo', 'Leonardo da Vinci', 'Botticelli'], 1, 'Tavan freskleri 1508–1512 arasında Michelangelo tarafından yapıldı.'],
      ['"Atina Okulu" freski hangi sanatçıya aittir?', ['Rafael', 'Donatello', 'Michelangelo', 'Rembrandt'], 0, 'Atina Okulu Rafael\'in Vatikan\'daki eseridir.'],
    ],
  },
  {
    id: 'art-2', topic: 'cul-art', level: 'beginner', minutes: 4,
    title: 'Mimar Sinan',
    summary: 'Klasik Osmanlı mimarisinin ustası',
    sections: [
      ['Hayatı', 'Mimar Sinan 16. yüzyılda yaşadı ve uzun yıllar Osmanlı\'nın baş mimarı (mimarbaşı) olarak çalıştı. 1588\'de İstanbul\'da öldü; türbesi Süleymaniye Camii\'nin yakınındadır.'],
      ['Çıraklık, kalfalık, ustalık', 'Sinan\'ın kendi eserleri için söylediği kabul edilen sınıflandırmaya göre İstanbul\'daki Şehzade Camii çıraklık, Süleymaniye Camii (1557) kalfalık, Edirne\'deki Selimiye Camii (1575) ustalık eseridir.'],
      ['Selimiye', 'Selimiye Camii ve Külliyesi 2011\'de UNESCO Dünya Mirası Listesi\'ne alındı. Kubbesi, merkezi mekân anlayışının en olgun örneklerinden sayılır.'],
    ],
    examples: ['Şehzade → çıraklık · Süleymaniye → kalfalık · Selimiye → ustalık'],
    cards: [
      ['Selimiye Camii', 'Sinan\'ın ustalık eseri', 'Edirne, 1575; UNESCO Dünya Mirası (2011)', ''],
      ['Süleymaniye Camii', 'Sinan\'ın kalfalık eseri', 'İstanbul, 1557', ''],
      ['Şehzade Camii', 'Sinan\'ın çıraklık eseri', 'İstanbul', ''],
    ],
    questions: [
      ['Mimar Sinan\'ın "ustalık eserim" dediği yapı hangisidir?', ['Süleymaniye Camii', 'Şehzade Camii', 'Selimiye Camii', 'Sultanahmet Camii'], 2, 'Selimiye Camii (Edirne) ustalık eseri kabul edilir.'],
      ['Selimiye Camii hangi şehirdedir?', ['Bursa', 'Edirne', 'Konya', 'İstanbul'], 1, 'Selimiye Camii Edirne\'dedir.'],
    ],
  },
  {
    id: 'evt-1', topic: 'cul-events', level: 'beginner', minutes: 4,
    title: 'Ay\'a ilk iniş: Apollo 11',
    summary: '20 Temmuz 1969',
    sections: [
      ['Görev', 'NASA\'nın Apollo 11 görevinde ay modülü "Eagle" 20 Temmuz 1969\'da Ay yüzeyine indi. Neil Armstrong Ay\'a ayak basan ilk insan oldu; onu Buzz Aldrin izledi. Michael Collins komuta modülünde Ay yörüngesinde kaldı.'],
      ['Ünlü söz', 'Armstrong\'un Ay\'a basarken söylediği söz: "That\'s one small step for man, one giant leap for mankind." (Bir insan için küçük, insanlık için büyük bir adım.)'],
      ['Bağlam', 'İniş, ABD ile Sovyetler Birliği arasındaki uzay yarışının en bilinen anlarından biridir. Apollo programı kapsamında 1969–1972 arasında toplam 12 astronot Ay\'a ayak bastı.'],
    ],
    examples: ['Eagle = ay modülü, Columbia = komuta modülü'],
    cards: [
      ['20 Temmuz 1969', 'Ay\'a ilk iniş', 'Apollo 11', ''],
      ['Neil Armstrong', 'Ay\'a ayak basan ilk insan', 'Apollo 11 komutanı', ''],
      ['Michael Collins', 'Yörüngede kalan astronot', 'Columbia komuta modülü', ''],
    ],
    questions: [
      ['Ay\'a ayak basan ilk insan kimdir?', ['Buzz Aldrin', 'Yuri Gagarin', 'Neil Armstrong', 'Michael Collins'], 2, 'Neil Armstrong Ay\'a ilk ayak basan insandır. Gagarin uzaya çıkan ilk insandır.'],
      ['Apollo 11 Ay\'a hangi yıl indi?', ['1961', '1969', '1972', '1975'], 1, 'Apollo 11 20 Temmuz 1969\'da Ay\'a indi.'],
    ],
  },
  {
    id: 'evt-2', topic: 'cul-events', level: 'intermediate', minutes: 4,
    title: 'World Wide Web\'in doğuşu',
    summary: 'İnternet ile Web aynı şey değil',
    sections: [
      ['Öneri', 'Tim Berners-Lee, Mart 1989\'da CERN\'de çalışırken bilgiyi birbirine bağlı belgelerle paylaşmayı sağlayacak bir sistem önerdi. HTML, HTTP ve URL kavramları bu sistemin temelidir.'],
      ['Halka açılış', 'İlk web sitesi CERN\'de yayımlandı; web 1991\'de CERN dışındaki kullanıcılara açıldı. CERN 1993\'te web yazılımını telifsiz olarak herkesin kullanımına sundu.'],
      ['İnternet ≠ Web', 'İnternet, bilgisayar ağlarını birbirine bağlayan altyapıdır ve kökleri 1960\'ların sonundaki ARPANET\'e dayanır. Web ise bu altyapı üzerinde çalışan hizmetlerden biridir; e-posta gibi başka hizmetler de internet üzerinde çalışır.'],
    ],
    examples: ['URL: https://ornek.com/sayfa', 'E-posta interneti kullanır ama web değildir.'],
    cards: [
      ['Tim Berners-Lee', 'Web\'in mucidi', 'CERN, 1989 önerisi', ''],
      ['World Wide Web', 'Birbirine bağlı belgeler sistemi', 'HTML + HTTP + URL', ''],
      ['ARPANET', 'İnternetin öncüsü', '1960\'ların sonu, ABD', ''],
    ],
    questions: [
      ['World Wide Web\'i kim önerdi?', ['Bill Gates', 'Tim Berners-Lee', 'Steve Jobs', 'Alan Turing'], 1, 'Tim Berners-Lee 1989\'da CERN\'de öneriyi yazdı.'],
      ['Aşağıdakilerden hangisi doğrudur?', ['Web ve internet aynı şeydir', 'Web, internet üzerinde çalışan bir hizmettir', 'İnternet 1991\'de icat edildi', 'E-posta web\'in bir parçasıdır'], 1, 'Web, internet altyapısı üzerinde çalışan hizmetlerden biridir.'],
    ],
  },
  {
    id: 'evt-3', topic: 'cul-events', level: 'intermediate', minutes: 4,
    title: 'Berlin Duvarı\'nın yıkılışı',
    summary: '9 Kasım 1989',
    sections: [
      ['Duvar', 'Berlin Duvarı 13 Ağustos 1961\'de Doğu Almanya tarafından inşa edildi ve Doğu Berlin\'i Batı Berlin\'den ayırdı. Soğuk Savaş\'ın en güçlü simgelerinden biri oldu.'],
      ['Yıkılış', '9 Kasım 1989 akşamı sınır kapılarının açılmasıyla binlerce kişi geçiş yaptı ve duvarın yıkılması başladı.'],
      ['Sonrası', 'Doğu ve Batı Almanya 3 Ekim 1990\'da yeniden birleşti. Bu tarih Almanya\'da Birlik Günü olarak kutlanır.'],
    ],
    examples: ['1961 → Duvar inşa edildi · 1989 → Duvar yıkıldı · 1990 → Almanya birleşti'],
    cards: [
      ['13 Ağustos 1961', 'Berlin Duvarı inşa edildi', 'Doğu Almanya', ''],
      ['9 Kasım 1989', 'Berlin Duvarı\'nın yıkılışı', 'Sınır kapıları açıldı', ''],
      ['3 Ekim 1990', 'Almanya\'nın yeniden birleşmesi', 'Birlik Günü', ''],
    ],
    questions: [
      ['Berlin Duvarı hangi tarihte yıkıldı?', ['9 Kasım 1989', '3 Ekim 1990', '13 Ağustos 1961', '1 Ocak 1993'], 0, 'Duvar 9 Kasım 1989\'da açıldı.'],
      ['Almanya hangi yıl yeniden birleşti?', ['1989', '1990', '1991', '1995'], 1, 'Doğu ve Batı Almanya 3 Ekim 1990\'da birleşti.'],
    ],
  },
];
