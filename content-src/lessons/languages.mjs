/**
 * Yabancı Diller — elle yazılmış dersler.
 * Biçim: sections [başlık, metin], cards [ön, arka, açıklama?, örnek?], questions [soru, seçenekler, doğruSırası, açıklama]
 */
export default [
  {
    id: 'en-basics-1', topic: 'lang-english', level: 'beginner', minutes: 4,
    title: 'To be fiili: am / is / are',
    summary: 'İngilizcenin en temel fiili ve kişilere göre çekimi',
    sections: [
      ['Ne işe yarar?', '"To be" fiili Türkçedeki "-dır/-dir" ekinin ve "olmak" fiilinin karşılığıdır. Birinin kim olduğunu, nerede olduğunu ya da nasıl hissettiğini anlatırken kullanılır.'],
      ['Çekim', 'I → am, he / she / it → is, you / we / they → are. Konuşmada genellikle kısaltılır: I\'m, she\'s, they\'re.'],
      ['Olumsuz ve soru', 'Olumsuz yapmak için fiilden sonra "not" gelir: I am not, she is not (isn\'t), they are not (aren\'t). Soru yaparken fiil öne geçer: Are you ready? Is he at home?'],
    ],
    examples: ['I am a student. — Ben bir öğrenciyim.', 'She isn\'t at home. — O evde değil.', 'Are they your friends? — Onlar senin arkadaşların mı?'],
    cards: [
      ['I am', 'Ben …im', 'Birinci tekil şahıs; kısaltması I\'m', 'I am tired.'],
      ['He / She / It is', 'O …dir', 'Üçüncü tekil şahıs; kısaltması he\'s, she\'s, it\'s', 'It is cold today.'],
      ['You / We / They are', 'Sen(siz) / Biz / Onlar …dir', 'Çoğul ve ikinci şahıs; kısaltması you\'re, we\'re, they\'re', 'We are ready.'],
      ['isn\'t / aren\'t', 'değil', '"is not" ve "are not" kısaltmaları; "am not" kısaltılmaz (I\'m not)', 'They aren\'t here.'],
    ],
    questions: [
      ['"She ___ a doctor." boşluğa ne gelir?', ['am', 'is', 'are', 'be'], 1, 'Üçüncü tekil şahıs (he/she/it) ile "is" kullanılır.'],
      ['"They ___ at school." boşluğa ne gelir?', ['is', 'am', 'are', 'be'], 2, '"They" çoğul olduğu için "are" kullanılır.'],
      ['"Are you happy?" cümlesi nasıl bir cümledir?', ['Olumsuz', 'Soru', 'Emir', 'Geçmiş zaman'], 1, 'To be fiili öznenin önüne geçince cümle soru olur.'],
    ],
  },
  {
    id: 'en-basics-2', topic: 'lang-english', level: 'beginner', minutes: 4,
    title: 'Wh- soruları',
    summary: 'What, where, when, who, why, how ile soru sormak',
    sections: [
      ['Soru kelimeleri', 'Bilgi istemek için soru kelimesi cümlenin başına gelir: What (ne), Where (nerede), When (ne zaman), Who (kim), Why (neden), How (nasıl).'],
      ['Sıralama', 'Soru kelimesinden sonra yardımcı fiil, sonra özne gelir: Where do you live? What is your name? Why are you late?'],
      ['How ile kalıplar', 'How much (ne kadar — sayılamayan), How many (kaç tane — sayılabilen), How old (kaç yaşında), How long (ne kadar süre).'],
    ],
    examples: ['Where do you work? — Nerede çalışıyorsun?', 'How many brothers do you have? — Kaç erkek kardeşin var?', 'Why is the shop closed? — Dükkân neden kapalı?'],
    cards: [
      ['What', 'Ne', 'Bir şey hakkında bilgi sorar', 'What is this?'],
      ['Where', 'Nerede / nereye', 'Yer sorar', 'Where is the station?'],
      ['When', 'Ne zaman', 'Zaman sorar', 'When does the film start?'],
      ['Why', 'Neden', 'Sebep sorar; cevap genellikle "because" ile başlar', 'Why are you laughing?'],
      ['How many', 'Kaç tane', 'Sayılabilen isimlerle kullanılır', 'How many apples are there?'],
    ],
    questions: [
      ['"___ do you live?" — "In Ankara." Boşluğa ne gelir?', ['What', 'Where', 'Who', 'Why'], 1, 'Cevap bir yer olduğu için "Where" kullanılır.'],
      ['"___ water do you drink a day?" Boşluğa ne gelir?', ['How many', 'How much', 'How old', 'How long'], 1, 'Water sayılamayan bir isimdir; "How much" kullanılır.'],
      ['"Why" sorusuna verilen cevap genellikle hangi kelimeyle başlar?', ['Because', 'Then', 'Before', 'So'], 0, 'Sebep bildiren cevaplar çoğunlukla "because" ile başlar.'],
    ],
  },
  {
    id: 'en-grammar-1', topic: 'lang-grammar', level: 'beginner', minutes: 5,
    title: 'Present Simple ve Present Continuous',
    summary: 'Alışkanlık mı, şu anda olan bir şey mi?',
    sections: [
      ['Present Simple', 'Alışkanlıkları, tekrar eden olayları ve genel gerçekleri anlatır: I drink coffee every morning. Water boils at 100 °C (deniz seviyesinde). Üçüncü tekil şahısta fiile -s eklenir: She works.'],
      ['Present Continuous', 'Konuşma anında ya da bu günlerde süren eylemleri anlatır: am/is/are + fiil-ing. I am reading now. They are building a new bridge.'],
      ['İpucu kelimeler', 'Simple: always, usually, often, every day, never. Continuous: now, right now, at the moment, currently, these days.'],
    ],
    examples: ['He usually walks to work, but today he is taking the bus.', 'I don\'t eat meat. — Et yemem (genel).', 'Look! It is raining. — Bak! Yağmur yağıyor (şu an).'],
    cards: [
      ['Present Simple', 'Geniş zaman', 'Alışkanlık ve genel gerçek; 3. tekil şahısta -s', 'She plays tennis on Sundays.'],
      ['Present Continuous', 'Şimdiki zaman', 'am/is/are + -ing; şu an süren eylem', 'She is playing tennis now.'],
      ['at the moment', 'şu anda', 'Present Continuous ipucu', 'I am busy at the moment.'],
      ['usually', 'genellikle', 'Present Simple ipucu (sıklık zarfı)', 'We usually eat at seven.'],
    ],
    questions: [
      ['"Listen! Someone ___ the piano." Boşluğa ne gelir?', ['plays', 'is playing', 'play', 'played'], 1, '"Listen!" konuşma anını gösterir; Present Continuous kullanılır.'],
      ['"My father ___ coffee every morning." Boşluğa ne gelir?', ['drink', 'is drinking', 'drinks', 'drinking'], 2, '"Every morning" alışkanlık bildirir ve özne 3. tekil şahıs: drinks.'],
      ['Hangisi Present Continuous ipucu kelimesidir?', ['always', 'never', 'right now', 'every day'], 2, '"Right now" konuşma anını gösterir.'],
    ],
  },
  {
    id: 'en-grammar-2', topic: 'lang-grammar', level: 'beginner', minutes: 4,
    title: 'A, an, the: article kullanımı',
    summary: 'Belirsiz ve belirli tanımlıklar',
    sections: [
      ['A / An', 'Tekil ve sayılabilen bir şeyden ilk kez, belirsiz olarak söz ederken kullanılır. Seçim yazıma göre değil, sese göre yapılır: ünsüz sesle başlıyorsa "a", ünlü sesle başlıyorsa "an".'],
      ['Ses kuralı', 'a university (yu- sesiyle başlar), an hour (h okunmaz), an umbrella, a European country (yu- sesiyle başlar).'],
      ['The', 'Konuşanların ikisinin de bildiği, daha önce söz edilen ya da tek olan şeyler için kullanılır: the sun, the door (odadaki kapı), I bought a book. The book is great.'],
    ],
    examples: ['I saw a cat. The cat was black.', 'She is an engineer.', 'Can you close the window, please?'],
    cards: [
      ['a', 'bir (belirsiz)', 'Ünsüz sesle başlayan tekil sayılabilen isimlerden önce', 'a car, a university'],
      ['an', 'bir (belirsiz)', 'Ünlü sesle başlayan tekil sayılabilen isimlerden önce', 'an apple, an hour'],
      ['the', 'belirli tanımlık', 'Bilinen, daha önce geçen ya da tek olan şeyler için', 'the moon, the book I told you about'],
    ],
    questions: [
      ['"It takes ___ hour to get there." Boşluğa ne gelir?', ['a', 'an', 'the', '(boş)'], 1, '"Hour" sözcüğünde h okunmaz; ünlü sesle başladığı için "an" kullanılır.'],
      ['"She studies at ___ university in Izmir." Boşluğa ne gelir?', ['an', 'a', 'the', '(boş)'], 1, '"University" yu- (ünsüz) sesiyle başlar; "a" kullanılır.'],
      ['"Look at ___ moon!" Boşluğa ne gelir?', ['a', 'an', 'the', '(boş)'], 2, 'Ay tektir ve herkesçe bilinir; "the" kullanılır.'],
    ],
  },
  {
    id: 'en-grammar-3', topic: 'lang-grammar', level: 'intermediate', minutes: 5,
    title: 'Past Simple: düzenli ve düzensiz fiiller',
    summary: 'Geçmişte başlayıp bitmiş olaylar',
    sections: [
      ['Kullanım', 'Geçmişte belli bir zamanda olup bitmiş eylemleri anlatır: yesterday, last week, in 2010, two days ago gibi ifadelerle sık görülür.'],
      ['Düzenli fiiller', 'Fiile -ed eklenir: work → worked, play → played, study → studied (ünsüz + y ise y → i).'],
      ['Düzensiz fiiller', 'Ezberlenmesi gerekir: go → went, see → saw, buy → bought, eat → ate, write → wrote. Olumsuz ve soruda "did" kullanılır ve fiil yalın haline döner: I didn\'t go. Did you see it?'],
    ],
    examples: ['We visited Rome last summer.', 'She bought a new phone yesterday.', 'Did you finish your homework? — No, I didn\'t.'],
    cards: [
      ['go → went', 'gitmek → gitti', 'Düzensiz fiil', 'I went to the cinema.'],
      ['buy → bought', 'satın almak → aldı', 'Düzensiz fiil', 'He bought some bread.'],
      ['study → studied', 'çalışmak → çalıştı', 'Düzenli; ünsüz + y → -ied', 'They studied all night.'],
      ['did not (didn\'t)', 'yapmadı (olumsuz yardımcı)', 'Fiil yalın haline döner', 'She didn\'t call me.'],
    ],
    questions: [
      ['"go" fiilinin Past Simple hali hangisidir?', ['goed', 'gone', 'went', 'going'], 2, 'Go düzensizdir: go → went → gone. "Gone" üçüncü haldir.'],
      ['"I didn\'t ___ him yesterday." Boşluğa ne gelir?', ['saw', 'see', 'seen', 'seeing'], 1, '"Did/didn\'t" kullanıldığında fiil yalın haliyle gelir.'],
      ['"study" fiilinin Past Simple hali nasıl yazılır?', ['studyed', 'studied', 'studed', 'studies'], 1, 'Ünsüz + y ile biten fiillerde y → i olur ve -ed eklenir.'],
    ],
  },
  {
    id: 'en-grammar-4', topic: 'lang-grammar', level: 'advanced', minutes: 6,
    title: 'Koşul cümleleri (Conditionals)',
    summary: 'Zero, first, second ve third conditional',
    sections: [
      ['Zero conditional', 'Her zaman doğru olan sonuçlar: If + present, present. If you heat ice, it melts.'],
      ['First conditional', 'Gelecekte gerçekleşmesi olası durumlar: If + present, will + fiil. If it rains tomorrow, we will stay at home.'],
      ['Second conditional', 'Şu an için gerçek dışı ya da hayali durumlar: If + past, would + fiil. If I had more time, I would learn Japanese. Resmî kullanımda "If I were you" tercih edilir.'],
      ['Third conditional', 'Geçmişte olmamış bir durumun hayali sonucu: If + past perfect, would have + V3. If we had left earlier, we would have caught the train.'],
    ],
    examples: ['If you press this button, the machine starts.', 'If I were you, I would apologise.', 'If she had studied, she would have passed.'],
    cards: [
      ['First conditional', 'Olası gelecek', 'If + present, will + fiil', 'If you call me, I will come.'],
      ['Second conditional', 'Hayali şimdi', 'If + past, would + fiil', 'If I won the lottery, I would travel.'],
      ['Third conditional', 'Hayali geçmiş', 'If + had V3, would have V3', 'If I had known, I would have helped.'],
    ],
    questions: [
      ['"If it ___ tomorrow, we will cancel the picnic." Boşluğa ne gelir?', ['rained', 'rains', 'will rain', 'had rained'], 1, 'First conditional: if cümlesinde present simple, ana cümlede will kullanılır.'],
      ['"If I ___ rich, I would buy a boat." Boşluğa ne gelir?', ['am', 'will be', 'were', 'have been'], 2, 'Second conditional hayali bir durumu anlatır; "were" kullanılır.'],
      ['"If they had left earlier, they ___ the train." Boşluğa ne gelir?', ['would catch', 'will catch', 'would have caught', 'caught'], 2, 'Third conditional: would have + V3.'],
    ],
  },
  {
    id: 'en-daily-1', topic: 'lang-conversation', level: 'beginner', minutes: 3,
    title: 'Gün içinde: randevu ve işler',
    summary: 'Program yaparken kullanılan kalıplar',
    sections: [
      ['Randevu almak', 'Bir saat önermek için "Are you free on…?", "How about…?" ya da "Does 3 pm work for you?" kalıpları kullanılır.'],
      ['Ertelemek ve iptal', '"Can we reschedule?" (ertelemek), "I\'m afraid I have to cancel." (iptal) kibar ifadelerdir. "I\'m afraid" burada korku değil, kibarca kötü haber vermeyi anlatır.'],
    ],
    examples: ['Are you free on Thursday afternoon?', 'I\'m running late, I\'ll be there in ten minutes.', 'Can we push the meeting to Friday?'],
    cards: [
      ['Are you free on…?', '… günü müsait misin?', 'Randevu önerirken', 'Are you free on Monday?'],
      ['reschedule', 'yeniden planlamak, ertelemek', 'Bir randevuyu başka zamana almak', 'Can we reschedule our call?'],
      ['I\'m running late', 'Geç kalıyorum', 'Yoldayken gecikmeyi haber vermek', 'Sorry, I\'m running late.'],
    ],
    questions: [
      ['"Can we reschedule?" ne demektir?', ['İptal edelim mi?', 'Başka bir zamana alabilir miyiz?', 'Erken gelebilir miyim?', 'Kimle buluşuyoruz?'], 1, '"Reschedule" bir planı başka zamana almak demektir.'],
      ['"I\'m afraid I have to cancel." cümlesinde "I\'m afraid" neyi anlatır?', ['Korktuğunu', 'Kibarca kötü haber verdiğini', 'Sevindiğini', 'Emin olmadığını'], 1, 'Bu kalıpta "I\'m afraid" üzgünüm ama… anlamında kibar bir girişti.'],
    ],
  },
  {
    id: 'en-conv-2', topic: 'lang-conversation', level: 'beginner', minutes: 3,
    title: 'Tanışma ve selamlaşma',
    summary: 'İlk karşılaşmada söylenenler',
    sections: [
      ['Selamlaşma', 'Hello / Hi (merhaba), Good morning (günaydın), Good afternoon (tünaydın / iyi öğleden sonralar), Good evening (iyi akşamlar). "Good night" selam değil, vedalaşmada kullanılır.'],
      ['Tanışma', '"Nice to meet you." (Tanıştığımıza memnun oldum) — cevabı "Nice to meet you too." Kendini tanıtmak için: "I\'m Ali. I work as a designer."'],
      ['Hal hatır', '"How are you?" sorusuna kısa cevap: "I\'m fine, thanks. And you?" Gündelik dilde "How\'s it going?" da sık kullanılır.'],
    ],
    examples: ['Hi, I\'m Elif. Nice to meet you.', 'Good morning! How are you today?', 'See you later! / Have a nice day!'],
    cards: [
      ['Nice to meet you', 'Tanıştığımıza memnun oldum', 'İlk tanışmada söylenir', 'Nice to meet you, Mark.'],
      ['How\'s it going?', 'Nasıl gidiyor?', 'Gündelik hal hatır sorusu', 'Hey! How\'s it going?'],
      ['Good night', 'İyi geceler', 'Selam değil; vedalaşırken ya da yatmadan önce', 'Good night, see you tomorrow.'],
    ],
    questions: [
      ['Akşam bir yere girerken hangisiyle selam verilir?', ['Good night', 'Good evening', 'Good morning', 'Goodbye'], 1, '"Good night" yalnızca vedalaşırken kullanılır; giriş selamı "Good evening"dir.'],
      ['"Nice to meet you." cümlesine en uygun cevap hangisidir?', ['You\'re welcome.', 'Nice to meet you too.', 'I\'m sorry.', 'See you.'], 1, 'Aynı nezaket kalıbı "too" ile karşılık verilir.'],
    ],
  },
  {
    id: 'en-conv-3', topic: 'lang-conversation', level: 'beginner', minutes: 3,
    title: 'Kafede ve restoranda',
    summary: 'Sipariş vermek ve hesap istemek',
    sections: [
      ['Sipariş', 'Kibar sipariş kalıpları: "Could I have a latte, please?", "I\'d like the soup, please." ("I\'d like" = I would like).'],
      ['Sorular', '"Is this vegetarian?", "Can I pay by card?", "For here or to go?" (Burada mı, paket mi?) sık duyulan sorulardır.'],
      ['Hesap', 'İngiliz İngilizcesinde "Could we have the bill, please?", Amerikan İngilizcesinde genellikle "Could we get the check, please?" denir.'],
    ],
    examples: ['Could I have a glass of water, please?', 'I\'d like a table for two.', 'To go, please.'],
    cards: [
      ['I\'d like…', '… istiyorum (kibar)', 'I would like kısaltması', 'I\'d like a coffee, please.'],
      ['For here or to go?', 'Burada mı, paket mi?', 'Kafelerde sorulur', 'For here, please.'],
      ['the bill / the check', 'hesap', 'Bill: İngiliz, check: Amerikan İngilizcesinde yaygın', 'Could we have the bill?'],
    ],
    questions: [
      ['Kafede "To go, please." diyen kişi ne istiyor?', ['Masaya oturmak', 'Paket servis', 'Hesabı', 'Menüyü'], 1, '"To go" siparişi götürmek, yani paket anlamındadır.'],
      ['"I\'d like" hangi ifadenin kısaltmasıdır?', ['I did like', 'I would like', 'I had like', 'I do like'], 1, '"I\'d like" = "I would like", kibar istek kalıbıdır.'],
    ],
  },
  {
    id: 'en-pron-1', topic: 'lang-pronunciation', level: 'beginner', minutes: 3,
    title: 'TH sesleri: /θ/ ve /ð/',
    summary: 'Türkçede olmayan iki ses',
    sections: [
      ['Nasıl çıkarılır?', 'Dilin ucu üst ön dişlerin hafifçe arasına ya da arkasına konur ve hava dişlerle dil arasından üflenir. Dil dışarıda kalabilir; bu normaldir.'],
      ['Sessiz /θ/', 'Ses telleri titreşmez: think, three, bath, month. Türkçe konuşanlar bunu sık sık "t" ya da "s" gibi söyler (tink, sink).'],
      ['Sesli /ð/', 'Ses telleri titreşir: this, that, mother, the. Sık yapılan hata "d" ya da "z" gibi söylemektir.'],
    ],
    examples: ['think /θɪŋk/ — sink /sɪŋk/ ile karıştırmayın', 'three /θriː/ — tree /triː/ farkı', 'this /ðɪs/, those /ðoʊz/'],
    cards: [
      ['/θ/', 'sessiz th', 'Ses telleri titreşmez', 'think, three, mouth'],
      ['/ð/', 'sesli th', 'Ses telleri titreşir', 'this, mother, the'],
      ['three vs tree', '/θriː/ — /triː/', 'Üç ve ağaç: yalnızca th sesiyle ayrılır', 'I have three trees.'],
    ],
    questions: [
      ['"Mother" kelimesindeki th sesi hangisidir?', ['/θ/', '/ð/', '/t/', '/s/'], 1, 'Mother kelimesinde ses telleri titreşir; sesli /ð/ kullanılır.'],
      ['/θ/ sesi çıkarılırken ne olur?', ['Ses telleri titreşir', 'Dudaklar kapanır', 'Hava dil ile dişler arasından üflenir, ses telleri titreşmez', 'Ses burundan çıkar'], 2, '/θ/ sessiz bir sürtünmeli sestir.'],
    ],
  },
  {
    id: 'en-pron-2', topic: 'lang-pronunciation', level: 'intermediate', minutes: 3,
    title: 'Okunmayan harfler',
    summary: 'Yazılıp söylenmeyen harfler',
    sections: [
      ['Neden var?', 'İngilizce yazım, yüzyıllar önceki telaffuzu büyük ölçüde korur. Söyleyiş değiştikçe bazı harfler yazıda kaldı ama okunmaz oldu.'],
      ['Sık örüntüler', 'kn- başında k okunmaz (know, knife), wr- başında w okunmaz (write, wrong), -mb sonunda b okunmaz (climb, thumb), bazı kelimelerde h okunmaz (hour, honest).'],
    ],
    examples: ['know /noʊ/', 'write /raɪt/', 'climb /klaɪm/', 'honest /ˈɒnɪst/'],
    cards: [
      ['knife', '/naɪf/ — bıçak', 'Baştaki k okunmaz', 'Pass me the knife.'],
      ['thumb', '/θʌm/ — başparmak', 'Sondaki b okunmaz', 'I hurt my thumb.'],
      ['honest', '/ˈɒnɪst/ — dürüst', 'Baştaki h okunmaz; bu yüzden "an honest man"', 'He is an honest man.'],
    ],
    questions: [
      ['"Knee" kelimesinde hangi harf okunmaz?', ['n', 'k', 'e', 'Hepsi okunur'], 1, 'kn- ile başlayan kelimelerde k okunmaz.'],
      ['Neden "an honest person" denir?', ['honest sesli harfle yazılır', 'h okunmadığı için kelime ünlü sesle başlar', 'Kural dışıdır, anlamı yok', 'person kelimesi yüzünden'], 1, 'Article seçimi sese göre yapılır; honest /ɒ/ sesiyle başlar.'],
    ],
  },
  {
    id: 'en-pron-3', topic: 'lang-pronunciation', level: 'intermediate', minutes: 4,
    title: '-ed eki üç şekilde okunur',
    summary: '/t/, /d/ ve /ɪd/',
    sections: [
      ['/ɪd/', 'Fiil /t/ ya da /d/ sesiyle bitiyorsa -ed ayrı bir hece olur: wanted, needed, started.'],
      ['/t/', 'Fiil sessiz bir ünsüzle bitiyorsa (/p/, /k/, /s/, /ʃ/, /tʃ/, /f/): stopped /stɒpt/, looked, washed.'],
      ['/d/', 'Diğer tüm durumlarda (ünlüler ve sesli ünsüzler): played /pleɪd/, called, lived.'],
    ],
    examples: ['wanted /ˈwɒntɪd/', 'helped /helpt/', 'opened /ˈoʊpənd/'],
    cards: [
      ['/ɪd/', 'ayrı hece', 'Fiil t veya d sesiyle bitiyorsa', 'needed, decided'],
      ['/t/', 'kısa t sesi', 'Fiil sessiz ünsüzle bitiyorsa', 'worked, kissed'],
      ['/d/', 'd sesi', 'Ünlü veya sesli ünsüzle bitiyorsa', 'cleaned, played'],
    ],
    questions: [
      ['"Started" kelimesinde -ed nasıl okunur?', ['/t/', '/d/', '/ɪd/', 'Okunmaz'], 2, 'Start /t/ sesiyle bittiği için -ed ayrı hece olur: /ɪd/.'],
      ['"Washed" kelimesinde -ed nasıl okunur?', ['/t/', '/d/', '/ɪd/', '/ed/'], 0, 'Wash sessiz /ʃ/ sesiyle biter; -ed /t/ okunur.'],
    ],
  },
  {
    id: 'en-vocab-1', topic: 'lang-vocabulary', level: 'beginner', minutes: 4,
    title: 'Kelime öğrenme stratejileri',
    summary: 'Kelimeleri unutmamak için pratik yöntemler',
    sections: [
      ['Bağlam içinde öğren', 'Bir kelimeyi tek başına değil, bir örnek cümle içinde öğrenmek; anlamını, kullanımını ve birlikte geldiği kelimeleri aynı anda gösterir.'],
      ['Aralıklı tekrar', 'Yeni bir kelimeyi kısa aralıklarla, sonra giderek uzayan aralıklarla tekrar etmek kalıcılığı artırır. LEXICON\'daki "Tekrar etmeliyim" düğmesi bu yöntemi kullanır.'],
      ['Kendini sına', 'Kelimeyi yalnızca okumak yerine anlamını hatırlamaya çalışmak (geri çağırma) öğrenmeyi güçlendirir. Kartın ön yüzüne bakıp cevabı söyledikten sonra çevirmek bu yüzden işe yarar.'],
    ],
    examples: ['Kelime: "reluctant" → Cümle: "She was reluctant to leave." (gönülsüz)', 'Tekrar planı: bugün, yarın, 3 gün sonra, 1 hafta sonra'],
    cards: [
      ['Spaced repetition', 'Aralıklı tekrar', 'Tekrarlar arasındaki sürenin giderek uzatılması', 'I review my cards with spaced repetition.'],
      ['Active recall', 'Aktif hatırlama', 'Cevaba bakmadan hatırlamaya çalışma', 'Active recall is better than rereading.'],
      ['Collocation', 'Eşdizim', 'Birlikte kullanılan kelimeler: make a decision, heavy rain', 'Learn collocations, not just single words.'],
    ],
    questions: [
      ['Aşağıdakilerden hangisi aktif hatırlamaya örnektir?', ['Listeyi tekrar tekrar okumak', 'Kartın ön yüzüne bakıp cevabı söylemeye çalışmak', 'Kelimenin altını çizmek', 'Kelimeyi renkli kalemle yazmak'], 1, 'Aktif hatırlama, bilgiyi bakmadan zihinden geri çağırmaktır.'],
      ['"Make a decision" ifadesi neye örnektir?', ['Deyim', 'Eşdizim (collocation)', 'Atasözü', 'Phrasal verb'], 1, 'Make ve decision sık birlikte kullanılan bir eşdizimdir.'],
    ],
  },
];
