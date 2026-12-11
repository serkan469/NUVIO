/**
 * Ders etkinlikleri: kartların yanında farklı öğrenme yöntemleri.
 * Anahtar: ders kimliği. Her etkinliğin `type` alanı bir etkileşim biçimidir; yöntem (method)
 * türden otomatik gelir, istenirse `method` ile açıkça verilir (src/learning/methods.ts).
 *
 * Kurallar:
 * - Etkinlikler dersin kendi içeriğine ve kaynaklarına dayanır; derste olmayan yeni bir iddia eklenmez.
 * - Her derse her yöntem eklenmez; öğrenme amacına uyan 2–4 etkinlik seçilir.
 * - Elle etkinlik yazılmamış derslerde uygulama, dersin kart ve sorularından aktif hatırlama ve
 *   eşleştirme adımlarını kendisi türetir (src/services/learning.ts).
 */
export const ACTIVITIES = {
  // ───────────── Zihin ve Zekâ Gelişimi ─────────────
  'mind-memory-1': [
    { type: 'predict', question: 'Tekrar etmen engellendiğinde aklında aynı anda yaklaşık kaç "öbek" tutabilirsin?', options: ['2', '4', '9', '15'], answerIndex: 1, reveal: 'Cowan (2001), tekrar gibi stratejiler engellendiğinde sınırın yaklaşık dört öbek olduğunu savunur. Miller\'ın ünlü "7 ± 2" tahmini bu stratejilerin serbest olduğu durumlara daha yakındır.' },
    { type: 'memory', prompt: 'Aşağıdaki harfleri 6 saniye incele, sonra sırayla yaz.', items: ['T', 'H', 'Y', 'P', 'T', 'T', 'T', 'R', 'T'], seconds: 6, hint: 'İpucu: THY · PTT · TRT diye üç öbeğe ayırmayı dene.' },
    { type: 'analogy', concept: 'Kısa süreli bellek ve öbekler', analogy: 'Kısa süreli bellek, dört bölmeli küçük bir tepsi gibidir. Bölme sayısını artıramazsın ama her bölmeye tek tek fasulye yerine dolu bir kavanoz koyabilirsin. Gruplama, fasulyeleri kavanozlara doldurmaktır.', limit: 'Öbekler yalnızca anlamlı olduğunda işe yarar. Bir kavanozu tanımıyorsan (örneğin hiç duymadığın bir kısaltma), onu tek parça olarak taşıyamazsın.' },
  ],
  'mind-memory-2': [
    { type: 'story', title: 'Kurgusal bir örnek: market listesi yürüyüşü', text: 'Ece markete gidecek: süt, ekmek, elma, pil, zeytin. Gözlerini kapatıp evinin kapısında koca bir süt şişesinin kapıyı tıkadığını hayal ediyor. Koridordaki ayakkabılığın üstünde sıcak bir ekmek buharı tütüyor. Salondaki koltukta kocaman bir elma oturmuş televizyon izliyor. Mutfak lambasının yerinde pil ışık saçıyor; buzdolabını açınca içinden zeytinler yuvarlanıyor. Markette yalnızca evde yürümesi yetiyor.' },
    { type: 'order', prompt: 'Ece\'nin hafıza sarayındaki durakları yürüyüş sırasına koy.', items: ['Kapı: süt', 'Ayakkabılık: ekmek', 'Koltuk: elma', 'Mutfak lambası: pil', 'Buzdolabı: zeytin'], explain: 'Loci yönteminin gücü, tanıdık bir yolun sırasını hazır bir "çengel" olarak kullanmasından gelir.' },
    { type: 'feynman', prompt: 'Hafıza sarayı yöntemini, hiç duymamış bir arkadaşına iki üç cümleyle anlat.', keywords: ['tanıdık', 'yer', 'sıra', 'hayal'], hint: 'Tanıdık bir mekân, duraklar, abartılı imgeler ve yürüyüş sırası.', simpler: 'Evinin içinde bir yürüyüş düşün. Hatırlaman gereken her şeyi yolun üstündeki bir eşyaya tuhaf bir resim olarak koy. Sonra aynı yolu zihninde yeniden yürü.' },
  ],
  'mind-attention-1': [
    { type: 'predict', question: 'Basketbol pası sayan izleyicilerin bir kısmı, sahneden geçen goril kostümlü birini fark etmedi. Sence ne kadarı fark etmedi?', options: ['Neredeyse hiç kimse', 'Yaklaşık yarısı', 'Hemen herkes'], answerIndex: 1, reveal: 'Simons ve Chabris (1999) deneyinde katılımcıların yaklaşık yarısı gorili fark etmedi. Dikkat bir projektör gibidir: aydınlattığı yerin dışı karanlıkta kalır.' },
    { type: 'attention', prompt: 'Süre bitmeden aşağıdaki tabloda kaç tane ▲ olduğunu say.', target: '▲', distractors: ['△', '▴', '◆'], count: 7, size: 30, seconds: 20 },
    { type: 'scenario', situation: 'Yürürken telefonundan mesaj yazıyorsun. Karşıdan bisikletli biri geliyor.', options: [
      { text: 'Gözümün önündeyse nasılsa fark ederim.', feedback: 'Dikkat körlüğü tam da bunu gösterir: gözünün önündeki bir şeyi, dikkatin başka yerdeyken kaçırabilirsin.', best: false },
      { text: 'Mesajı durup yazarım ya da yürürken telefonu bırakırım.', feedback: 'Doğru. Dikkati tek bir işe vermek, önemli bir olayı kaçırma riskini azaltır.', best: true },
    ] },
  ],
  'mind-attention-2': [
    { type: 'compare', left: 'Tek işe odaklanma', right: 'Sık görev değiştirme', rows: [
      ['Zihin ne yapar?', 'Aynı kurallarla devam eder', 'Her geçişte kuralları ve hedefi yeniden kurar'],
      ['Yanıt hızı', 'Daha hızlı', 'Daha yavaş (geçiş maliyeti)'],
      ['Maliyet ne zaman büyür?', '—', 'Görevler karmaşıklaştıkça'],
    ], note: 'Rubinstein, Meyer ve Evans (2001): görev değiştirmenin süre maliyeti görevler karmaşıklaştıkça büyür.' },
    { type: 'scenario', situation: 'Bir rapor yazarken her bildirim geldiğinde telefonuna bakıyorsun. Ne yaparsın?', options: [
      { text: 'Bildirimleri 25 dakikalık bir blok boyunca kapatırım.', feedback: 'İyi seçim. Geçiş sayısını azaltmak, her geçişte ödenen zaman bedelini de azaltır.', best: true },
      { text: 'Hızlıca bakıp dönerim; nasılsa birkaç saniye.', feedback: 'Bakış kısa olsa da göreve dönüp kaldığın yeri bulmak ayrıca zaman alır.', best: false },
    ] },
  ],
  'mind-logic-1': [
    { type: 'compare', left: 'Tümdengelim', right: 'Tümevarım', rows: [
      ['Yön', 'Genelden özele', 'Özelden genele'],
      ['Öncüller doğruysa', 'Sonuç kesin doğrudur (geçerliyse)', 'Sonuç yalnızca olasıdır'],
      ['Örnek', 'Bütün insanlar ölümlüdür; Sokrates insandır; o hâlde Sokrates ölümlüdür.', 'Gördüğüm bütün kuğular beyazdı; o hâlde bütün kuğular beyazdır.'],
    ] },
    { type: 'match', prompt: 'Her çıkarımı türüyle eşleştir.', pairs: [
      ['Her sabah güneş doğdu; yarın da doğacak.', 'Tümevarım'],
      ['Tüm memeliler akciğerle solur; balina memelidir; balina akciğerle solur.', 'Tümdengelim'],
      ['Bu kutudaki ilk 20 elma tatlıydı; hepsi tatlı olmalı.', 'Tümevarım'],
    ] },
    { type: 'feynman', prompt: 'Tümdengelim ile tümevarımın farkını kendi cümlelerinle açıkla.', keywords: ['genel', 'özel', 'kesin', 'olası'], hint: 'Yönü (genel/özel) ve sonucun ne kadar güvenilir olduğunu düşün.', simpler: 'Tümdengelimde kuraldan başlayıp tek bir duruma varırsın; kural doğruysa sonuç kesindir. Tümevarımda tek tek durumlardan bir kurala varırsın; sonuç güçlü olabilir ama kesin değildir.' },
  ],
  'mind-learning-1': [
    { type: 'predict', question: 'Bir metni bir hafta sonra hatırlamak için hangisi daha etkilidir?', options: ['Metni yeniden okumak', 'Okuyup ardından kendini sınamak'], answerIndex: 1, reveal: 'Roediger ve Karpicke (2006): birkaç dakika sonra yeniden okuma grubu biraz daha iyiydi, ama bir hafta sonra kendini sınayan grup daha çok şey hatırladı.' },
    { type: 'recall', prompt: 'Kapatmadan önce: bu dersin ana fikri neydi? Önce aklından söyle, sonra cevabı aç.', answer: 'Bilgiyi hafızadan geri çağırmak (kendini sınamak), aynı metni tekrar okumaktan daha kalıcı öğrenme sağlar.', explain: 'Az önce yaptığın şey tam olarak aktif hatırlamaydı.' },
    { type: 'mindmap', center: 'Etkili çalışma', branches: [
      ['Kendini sına', ['Soru kartları', 'Ezbere yazma', 'Boş kâğıt yöntemi']],
      ['Aralıklı tekrar', ['Gün sonra', 'Hafta sonra', 'Ay sonra']],
      ['Daha zayıf kanıtlı', ['Altını çizme', 'Tekrar okuma']],
    ], note: 'Dunlosky ve ark. (2013), kendini sınama ve aralıklı tekrarı yüksek yararlı; altını çizme ve tekrar okumayı düşük yararlı olarak değerlendirdi.' },
  ],
  'mind-logic-2': [
    { type: 'fill', sentence: 'Yağmur yağarsa yer ıslanır. Yer ıslak değil. O hâlde yağmur ___.', options: ['yağdı', 'yağmadı', 'yağmış olabilir'], answer: 'yağmadı', explain: 'Bu, modus tollens: "P ise Q; Q değil; o hâlde P değil." Geçerli bir çıkarımdır.' },
    { type: 'fill', sentence: 'Yağmur yağarsa yer ıslanır. Yer ıslak. O hâlde yağmur ___.', options: ['kesinlikle yağdı', 'yağmış olabilir'], answer: 'yağmış olabilir', explain: '"Q, o hâlde P" demek sonucu doğrulama safsatasıdır: yer başka bir nedenle de ıslanmış olabilir.' },
    { type: 'scenario', method: 'problem', situation: 'Bir arkadaşın şöyle diyor: "Ateşi varsa hastadır. Ahmet hasta. O hâlde Ahmet\'in ateşi var." Bu çıkarım geçerli mi?', options: [
      { text: 'Evet, geçerli.', feedback: 'Bu, sonucu doğrulama tuzağıdır: Ahmet ateşi olmadan da başka bir nedenle hasta olabilir.', best: false },
      { text: 'Hayır; Ahmet ateşi olmadan da hasta olabilir.', feedback: 'Doğru. "P ise Q. Q. O hâlde P." geçersiz bir kalıptır.', best: true },
    ] },
  ],

  // ───────────── Yabancı Diller ─────────────
  'en-basics-1': [
    { type: 'listen', text: 'She is a teacher. They are at home. I am ready.', lang: 'en-US', translation: 'O bir öğretmen. Onlar evde. Ben hazırım.' },
    { type: 'fill', sentence: 'My brothers ___ at school today.', options: ['am', 'is', 'are'], answer: 'are', explain: 'Çoğul özne (my brothers) "are" alır.' },
    { type: 'fill', sentence: 'The coffee ___ too hot.', options: ['am', 'is', 'are'], answer: 'is', explain: 'Tekil özne (the coffee) "is" alır.' },
  ],
  'en-conv-3': [
    { type: 'dialog', title: 'Kafede sipariş', lines: [
      ['Barista', 'Hi! What can I get you?'],
      ['Sen', '___'],
      ['Barista', 'Sure. For here or to go?'],
      ['Sen', 'To go, please.'],
    ], options: ['Could I have a latte, please?', 'I am a latte.', 'Give latte now.'], answerIndex: 0, explain: '"Could I have …, please?" ve "I\'d like …, please." kibar sipariş kalıplarıdır.' },
    { type: 'listen', text: 'Could we have the bill, please?', lang: 'en-GB', translation: 'Hesabı alabilir miyiz, lütfen? (Amerikan İngilizcesinde genellikle "the check")' },
    { type: 'scenario', situation: 'Garson yanlış yemeği getirdi. Hangisini söylersin?', options: [
      { text: 'Excuse me, I think this isn\'t what I ordered.', feedback: 'Kibar ve açık. "I think" ifadesi cümleyi yumuşatır.', best: true },
      { text: 'This is wrong. Take it.', feedback: 'Anlaşılır ama kaba duyulur.', best: false },
    ] },
  ],
  'en-grammar-1': [
    { type: 'compare', left: 'Present Simple', right: 'Present Continuous', rows: [
      ['Ne anlatır?', 'Alışkanlık, genel gerçek', 'Şu an süren ya da geçici durum'],
      ['Yapı', 'I work / She works', 'I am working / She is working'],
      ['Sık kullanılan sözcükler', 'usually, every day, often', 'now, at the moment, today'],
    ] },
    { type: 'fill', sentence: 'Look! It ___ outside.', options: ['snows', 'is snowing'], answer: 'is snowing', explain: '"Look!" şu an olan bir şeyi gösterir: Present Continuous.' },
    { type: 'fill', sentence: 'Water ___ at 100 °C at sea level.', options: ['boils', 'is boiling'], answer: 'boils', explain: 'Genel gerçekler Present Simple ile anlatılır.' },
  ],
  'en-pron-1': [
    { type: 'listen', text: 'think, three, thank you', lang: 'en-US', translation: '/θ/: dil ucu dişlerin arasında, ses telleri titreşmez.' },
    { type: 'listen', text: 'this, that, mother', lang: 'en-US', translation: '/ð/: aynı ağız konumu, ama ses telleri titreşir.' },
    { type: 'match', prompt: 'Sözcükleri TH sesiyle eşleştir.', pairs: [['think', '/θ/'], ['this', '/ð/'], ['three', '/θ/'], ['mother', '/ð/']] },
  ],

  // ───────────── Genel Kültür ─────────────
  'hist-1': [
    { type: 'timeline', title: 'Yazı ve tarih çağları', events: [
      ['MÖ ~3200', 'Güney Mezopotamya\'da Sümerlerin çivi yazısı: kil tabletler, sivri uçlu kalem'],
      ['Yazıyla birlikte', 'Tarih öncesi çağlardan tarih çağlarına geçiş'],
      ['MÖ 2. binyıl başı', 'Asurlu tüccarlar çivi yazısını Anadolu\'ya getirir; Kültepe (Kaniş) tabletleri'],
    ] },
    { type: 'predict', question: 'Sence ilk yazılı belgelerin çoğu ne hakkındaydı?', options: ['Destanlar ve şiirler', 'Ticaret, vergi ve mal kayıtları', 'Mektuplar ve günlükler'], answerIndex: 1, reveal: 'İlk yazılı belgeler çoğunlukla ticaret, vergi ve mal kayıtlarıdır; örneğin kil tabletlerdeki arpa ve koyun sayımları.' },
  ],
  'evt-1': [
    { type: 'story', title: '20 Temmuz 1969', text: 'Apollo 11 görevinde üç astronot vardı. Michael Collins, Columbia adlı komuta modülünde Ay\'ın çevresinde dönmeye devam ederken Neil Armstrong ve Buzz Aldrin, Eagle adlı ay modülüyle yüzeye indi. Armstrong merdivenden inip Ay\'a ayak basan ilk insan oldu ve "Bir insan için küçük, insanlık için büyük bir adım" dedi. Ardından Aldrin onu izledi. Bu an, ABD ile Sovyetler Birliği arasındaki uzay yarışının en bilinen anlarından biri oldu.' },
    { type: 'recall', prompt: 'Ay\'a ilk inen görevin adı ve yılı neydi? Önce hatırla, sonra aç.', answer: 'Apollo 11, Temmuz 1969.', explain: 'Neil Armstrong ve Buzz Aldrin Ay yüzeyine indi; Michael Collins yörüngede kaldı.' },
  ],
  'sci-3': [
    { type: 'analogy', concept: 'Newton\'un üçüncü yasası', analogy: 'Kaykayın üzerindeyken duvarı ittiğinde sen geriye doğru kayarsın. Duvarı ne kadar güçlü itersen, duvar da seni o kadar güçlü iter.', limit: 'Kuvvetler eşit olsa da etkileri farklı görünebilir; duvar yere sabit olduğu için kıpırdamaz, sen hareket edersin.' },
    { type: 'match', prompt: 'Yasayı örneğiyle eşleştir.', pairs: [
      ['1. yasa (eylemsizlik)', 'Otobüs aniden durunca öne doğru savrulmak'],
      ['2. yasa (F = m·a)', 'Boş alışveriş arabasını itmek dolu olandan kolaydır'],
      ['3. yasa (etki-tepki)', 'Roketin gazı geriye itip ileri gitmesi'],
    ] },
  ],
  'art-1': [
    { type: 'mindmap', center: 'Rönesans', branches: [
      ['Nerede, ne zaman?', ['14. yy İtalya', 'Floransa', '15–16. yy Avrupa']],
      ['Sanatta yenilik', ['Doğrusal perspektif', 'Anatomiye dayalı figür', 'Işık-gölge']],
      ['Kimler?', ['Leonardo da Vinci', 'Michelangelo', 'Rafael', 'Brunelleschi']],
      ['Temeli', ['Antik Yunan ve Roma eserlerine ilgi']],
    ] },
  ],

  // ───────────── Psikoloji ve İnsan Davranışları ─────────────
  'psy-bias-anchor': [
    { type: 'predict', question: 'İki gruba aynı soru soruluyor: "Afrika ülkeleri BM üyelerinin yüzde kaçıdır?" Sorudan önce bir gruba 10, diğerine 65 sayısı gösteriliyor. Ne olur?', options: ['İki grubun tahmini aynı çıkar', '65 görenler daha yüksek tahmin eder'], answerIndex: 1, reveal: 'Tversky ve Kahneman (1974) bu deneyde rastgele sayının tahminleri kendine doğru çektiğini buldu: ortanca tahminler 25 ve 45 oldu.' },
    { type: 'scenario', situation: 'Bir mağazada ceketin etiketinde "3.000 TL yerine 1.500 TL" yazıyor. Ne düşünmelisin?', options: [
      { text: 'Yarı fiyatına, kaçırılmaz bir fırsat.', feedback: 'Üstü çizili 3.000 TL bir çapa olabilir. Asıl soru: bu ceket sana 1.500 TL değer mi?', best: false },
      { text: 'Benzer ceketlerin fiyatına bakıp öyle karar veririm.', feedback: 'Çapadan kurtulmanın iyi bir yolu, karşılaştırmayı başka bağımsız bir referansla yapmaktır.', best: true },
    ] },
  ],
  'psy-social-bystander': [
    { type: 'story', title: 'Kurgusal bir örnek: kalabalık bir istasyonda', text: 'Bir yolcu peronda fenalaşıyor. Onlarca kişi görüyor; herkes bir başkasının yardım edeceğini düşünüyor, birkaç saniye herkes birbirine bakıyor. Sonra biri doğrudan "Siz, kırmızı montlu bey, lütfen 112\'yi arayın!" diyor. Kırmızı montlu adam hemen arıyor.' },
    { type: 'scenario', situation: 'Kalabalık bir yerde birinin yardıma ihtiyacı var ve sen yardım istiyorsun. En etkili cümle hangisi?', options: [
      { text: '"Biri yardım etsin!"', feedback: 'Sorumluluk kalabalığa dağılır; herkes başkasını bekleyebilir.', best: false },
      { text: '"Mavi ceketli hanımefendi, lütfen ambulans çağırın."', feedback: 'Doğru. Kişiyi tek tek seçmek, sorumluluğun dağılmasını engeller.', best: true },
    ] },
    { type: 'feynman', prompt: 'Seyirci etkisini ve neden oluştuğunu kendi cümlelerinle açıkla.', keywords: ['kalabalık', 'sorumluluk', 'yardım'], hint: 'Kişi sayısı arttıkça sorumluluğa ne olur?', simpler: 'Bir olayı ne kadar çok kişi görürse, herkes "başkası yardım eder" diye düşünebilir. Sorumluluk paylaşılınca kimse üstlenmeyebilir. Fischer ve ark. (2011), tehlike açık olduğunda bu etkinin zayıfladığını da gösterir.' },
  ],
  'psy-research-corr': [
    { type: 'scenario', situation: 'Bir haber: "Çok çikolata tüketen ülkeler daha çok Nobel ödülü kazanıyor." Hangi sonuç doğru?', options: [
      { text: 'Çikolata zekâyı artırıyor.', feedback: 'Korelasyon nedensellik değildir. Zenginlik gibi üçüncü bir değişken ikisini birden etkileyebilir.', best: false },
      { text: 'İki değişken birlikte artıyor; neden olduğunu bu veri söylemez.', feedback: 'Doğru. Messerli (2012) bu ilişkiyi bildirdi, ama nedensellik kanıtlanmadı.', best: true },
    ] },
    { type: 'compare', left: 'Korelasyon', right: 'Nedensellik', rows: [
      ['Ne söyler?', 'İki şey birlikte değişiyor', 'Biri ötekine yol açıyor'],
      ['Nasıl gösterilir?', 'Gözlem verisiyle', 'Çoğunlukla kontrollü deneyle'],
      ['Tuzak', 'Üçüncü değişkeni gözden kaçırmak', 'Yönü ters okumak'],
    ] },
  ],
  'psy-cog-memory': [
    { type: 'predict', question: 'Bir kaza videosundan sonra soruda "çarpıştığında" yerine "parçalandığında" denirse ne olur?', options: ['Tahmin edilen hız değişmez', 'İnsanlar hızı daha yüksek tahmin eder'], answerIndex: 1, reveal: 'Loftus ve Palmer (1974): soruda kullanılan fiil hız tahminini değiştirdi. Hafıza bir kayıt cihazı gibi değil, her hatırlamada yeniden kurulur.' },
    { type: 'scenario', situation: 'Bir kazaya tanık olan arkadaşından ne gördüğünü anlatmasını istiyorsun. Hangi soruyla başlamak daha doğru?', options: [
      { text: '"Kırmızı arabanın hızla geldiğini gördün mü?"', feedback: 'Yönlendirici bir soru: "kırmızı" ve "hızla" bilgisini sen veriyorsun; bu, hatırlananı değiştirebilir.', best: false },
      { text: '"Ne gördün? Baştan anlatır mısın?"', feedback: 'Doğru. Açık uçlu soru, kişinin kendi hatırladığını anlatmasına izin verir.', best: true },
    ] },
  ],

  // ───────────── Felsefe ve Eleştirel Düşünce ─────────────
  'phi-eth-2': [
    { type: 'scenario', situation: 'Raylardan kontrolsüz bir tramvay geliyor. Bir makası çekersen beş kişi kurtulacak ama yan yoldaki bir kişi ölecek. Ne yaparsın?', options: [
      { text: 'Makası çekerim.', feedback: 'Sonuççu (faydacı) bir gerekçe: beş hayat bir hayattan fazladır.', best: null },
      { text: 'Çekmem.', feedback: 'Ödev etiğine yakın bir gerekçe: birini ölüme yönlendirmek, ölüme izin vermekten farklıdır.', best: null },
    ], note: 'Bu bir düşünce deneyidir; doğru tek bir cevap yoktur. Amaç, verdiğin cevabın gerekçesini görmektir.' },
    { type: 'socratic', questions: [
      'Makası çekmekle birini köprüden itmek arasında ahlaki bir fark var mı? Varsa ne?',
      'Sonuç aynı (bir kişi ölür, beş kişi yaşar) olduğu hâlde sezgilerimiz neden değişiyor?',
      'Otonom bir aracın kaza anında ne yapacağı önceden programlanacaksa, bu ikilem nasıl değişir?',
    ] },
  ],
  'phi-fal-1': [
    { type: 'match', prompt: 'Her ifadeyi safsatasıyla eşleştir.', pairs: [
      ['"Sen ki geçen yıl sınıfta kaldın, ekonomi hakkında ne bilirsin?"', 'Kişiye saldırı'],
      ['"Yani sen hiç ders çalışmayalım mı diyorsun?" (Karşı taraf yalnızca ödev süresinin kısalmasını önermişti.)', 'Saman adam'],
    ] },
    { type: 'scenario', situation: 'Biri, toplu taşımanın ücretsiz olmasını öneren arkadaşına "Sen zaten hiç vergi vermiyorsun" diyor. Bu cevap öneriyi çürütür mü?', options: [
      { text: 'Evet, öneren kişi güvenilmez.', feedback: 'Bu kişiye saldırıdır: önerinin kendisine değil, önerene yönelir.', best: false },
      { text: 'Hayır, önerinin kendi gerekçelerine bakmak gerekir.', feedback: 'Doğru. Bir argümanı değerlendirirken kimin söylediğine değil, ne söylendiğine bakılır.', best: true },
    ] },
  ],
  'phi-arg-1': [
    { type: 'order', prompt: 'Bu argümanın parçalarını öncüllerden sonuca doğru sırala.', items: ['Bütün kuşların tüyü vardır.', 'Penguen bir kuştur.', 'O hâlde penguenin tüyü vardır.'], explain: 'Önce genel öncül, sonra özel öncül, en sonda sonuç gelir.' },
    { type: 'socratic', questions: ['"O hâlde", "bu yüzden" gibi sözcükler argümanda neyi işaret eder?', 'Bir reklam cümlesinin içindeki gizli öncülü bulabilir misin?'] },
  ],

  // ───────────── İletişim ve Kişisel Gelişim ─────────────
  'com-2': [
    { type: 'scenario', situation: 'Ev arkadaşın bulaşıkları yine yıkamadı. Hangisini söylersin?', options: [
      { text: '"Sen hep böylesin, hiç sorumluluk almıyorsun."', feedback: 'Suçlayan "sen dili" ve "hep" genellemesi karşı tarafı savunmaya iter.', best: false },
      { text: '"Bulaşıklar birikince akşam yemek yapamıyorum ve geriliyorum. Yıkama işini paylaşabilir miyiz?"', feedback: 'Ben dili: durum + senin üzerindeki etkisi + bir istek. Karşı taraf suçlanmadan sorunu duyar.', best: true },
    ] },
    { type: 'fill', sentence: 'Toplantıda sözüm kesildiğinde ___ ve fikrimi tamamlamak istiyorum.', options: ['sen kabalık ediyorsun', 'söylemek istediğimi kaybediyorum'], answer: 'söylemek istediğimi kaybediyorum', explain: 'Ben dili, karşı tarafı yargılamak yerine durumun sende yarattığı etkiyi anlatır.' },
  ],
  'com-1': [
    { type: 'scenario', situation: 'Arkadaşın işten çıkarıldığını anlatıyor. Etkin dinlemeye en uygun cevap hangisi?', options: [
      { text: '"Boş ver, daha iyisini bulursun."', feedback: 'İyi niyetli ama duyguyu geçiştiriyor.', best: false },
      { text: '"Bu seni çok sarsmış gibi. En çok neye üzüldün?"', feedback: 'Duyguyu yansıtıp açık uçlu bir soru soruyor: etkin dinlemenin iki temel öğesi.', best: true },
      { text: '"Ben de geçen yıl benzer bir şey yaşamıştım…"', feedback: 'Konuyu kendine çeviriyor; karşı taraf dinlenmediğini hissedebilir.', best: false },
    ] },
  ],
  'time-1': [
    { type: 'match', prompt: 'İşleri Eisenhower matrisindeki yerleriyle eşleştir.', pairs: [
      ['Yarın teslim edilecek proje', 'Acil ve önemli: hemen yap'],
      ['Haftalık spor planı', 'Önemli ama acil değil: planla'],
      ['Önemsiz bir toplantı daveti', 'Acil ama önemsiz: devret ya da kısa tut'],
      ['Amaçsızca sosyal medyada gezinmek', 'Ne acil ne önemli: bırak'],
    ] },
    { type: 'scenario', situation: 'Bu hafta sınavın yok ama ay sonunda önemli bir sunum var. Bugün boş bir saatin oldu. Ne yaparsın?', options: [
      { text: 'Sunuma şimdiden bir saat ayırırım.', feedback: 'İyi seçim. "Önemli ama acil değil" işler ertelenmeye en açık olanlardır; onlara düzenli zaman ayırmak ileride kriz sayısını azaltır.', best: true },
      { text: 'Nasılsa vakit var; son haftaya bırakırım.', feedback: 'Bu, ikinci kutudaki bir işi zamanla "acil ve önemli" krize dönüştürebilir.', best: false },
    ] },
  ],
  'hab-1': [
    { type: 'order', prompt: 'Alışkanlık döngüsünün adımlarını sırala.', items: ['İşaret', 'Rutin', 'Ödül'], explain: 'Bir işaret davranışı (rutini) başlatır, ödül de döngüyü pekiştirir.' },
    { type: 'feynman', prompt: 'Kendi hayatından bir alışkanlığı işaret, rutin ve ödül olarak anlat.', keywords: ['işaret', 'rutin', 'ödül'], hint: 'Örneğin: telefon titreşir (işaret) → bakarım (rutin) → merakım giderilir (ödül).', simpler: 'Her alışkanlıkta önce bir tetikleyici vardır, sonra yaptığın şey, en sonda da kazandığın küçük bir his. Kötü bir alışkanlığı silmek yerine aynı işarete ve ödüle yeni bir rutin bağlamak daha kolay olabilir.' },
  ],
};
