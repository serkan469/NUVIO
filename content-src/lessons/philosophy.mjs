/**
 * Felsefe ve Eleştirel Düşünce — pilot dersler.
 * Filozoflara doğrudan alıntı atfedilmez; görüşler özgün cümlelerle özetlenir.
 * SEP kaynakları bu ortamda çevrimiçi doğrulanamadığı için bu dersler 'draft' durumundadır.
 */
export default [
  {
    id: 'phi-arg-1', topic: 'phi-arguments', level: 'beginner', minutes: 3, status: 'draft',
    title: 'Öncül ve sonuç',
    summary: 'Bir argümanın iskeleti',
    objective: 'Bir metindeki argümanın öncüllerini ve sonucunu ayırabilmek.',
    sources: ['sep-logical-consequence'],
    sections: [
      ['Argüman nedir?', 'Felsefede argüman bir kavga değil, bir sonucu desteklemek için sunulan gerekçeler dizisidir. Gerekçelere öncül, desteklenen iddiaya sonuç denir.'],
      ['İpucu kelimeler', '"Çünkü", "zira", "… olduğu için" genellikle öncülü; "dolayısıyla", "bu yüzden", "o hâlde" genellikle sonucu haber verir.'],
      ['Standart biçim', 'Bir argümanı incelemenin ilk adımı onu numaralı satırlara yazmaktır: Ö1, Ö2, … ve S. Böylece gizli kalmış öncüller de ortaya çıkar.'],
    ],
    examples: ['"Bu kitabı okumalısın, çünkü kısa ve konuyu çok iyi özetliyor." → Ö1: Kitap kısa. Ö2: Konuyu iyi özetliyor. S: Okumalısın.'],
    cards: [
      ['Öncül', 'Sonucu destekleyen gerekçe', '"Çünkü" ile sık gelir', ''],
      ['Sonuç', 'Desteklenen iddia', '"Dolayısıyla" ile sık gelir', ''],
      ['Gizli öncül', 'Argümanda söylenmeyen ama varsayılan öncül', '', ''],
    ],
    questions: [
      ['"Yağmur yağacak, bu yüzden şemsiye almalısın." cümlesinde sonuç hangisidir?', ['Yağmur yağacak', 'Şemsiye almalısın', 'Bu yüzden', 'Cümlede sonuç yok'], 1, '"Bu yüzden" ifadesinden sonra gelen kısım sonuçtur.'],
      ['"Çünkü" kelimesi genellikle neyi haber verir?', ['Sonucu', 'Öncülü', 'Soruyu', 'Karşı örneği'], 1, '"Çünkü" ile başlayan kısım genellikle gerekçe, yani öncüldür.'],
    ],
  },
  {
    id: 'phi-arg-2', topic: 'phi-arguments', level: 'intermediate', minutes: 4, status: 'draft',
    title: 'Geçerlilik ve sağlamlık',
    summary: 'Doğru sonuca giden iki ayrı koşul',
    objective: 'Geçerli ama sağlam olmayan bir argümanı tanıyabilmek.',
    sources: ['sep-logical-consequence'],
    sections: [
      ['Geçerlilik', 'Bir argüman, öncüller doğru olduğu varsayıldığında sonucun yanlış olması imkânsızsa geçerlidir. Geçerlilik yapıyla ilgilidir; öncüllerin gerçekten doğru olup olmadığına bakmaz.'],
      ['Sağlamlık', 'Geçerli olan ve öncüllerinin hepsi gerçekten doğru olan argüman sağlamdır. Sağlam bir argümanın sonucu doğrudur.'],
      ['Örnek', '"Bütün balıklar uçar. Somon bir balıktır. O hâlde somon uçar." Bu argüman geçerlidir (yapı kusursuz), ama ilk öncül yanlış olduğu için sağlam değildir.'],
    ],
    examples: ['Geçerli ve sağlam: "Bütün memeliler omurgalıdır. Yunus bir memelidir. O hâlde yunus omurgalıdır."'],
    cards: [
      ['Geçerlilik', 'Öncüller doğruysa sonuç yanlış olamaz', 'Yapıyla ilgilidir', ''],
      ['Sağlamlık', 'Geçerli + öncüller gerçekten doğru', 'Sonuç doğrudur', ''],
    ],
    questions: [
      ['"Bütün kediler mordur. Tekir bir kedidir. O hâlde Tekir mordur." Bu argüman için hangisi doğrudur?', ['Geçerli ve sağlam', 'Geçerli ama sağlam değil', 'Geçersiz ama sağlam', 'Ne geçerli ne sağlam'], 1, 'Yapı geçerlidir, ancak "bütün kediler mordur" öncülü yanlış olduğu için argüman sağlam değildir.'],
      ['Sağlam bir argümanın sonucu yanlış olabilir.', ['Doğru', 'Yanlış'], 1, 'Sağlam argüman hem geçerli hem de doğru öncüllere sahiptir; bu durumda sonuç doğru olmak zorundadır.'],
    ],
  },
  {
    id: 'phi-fal-1', topic: 'phi-fallacies', level: 'beginner', minutes: 3, status: 'draft',
    title: 'Kişiye saldırı ve saman adam',
    summary: 'Argümana değil, kişiye ya da çarpıtılmış bir versiyona cevap vermek',
    objective: 'Kişiye saldırı (ad hominem) ve saman adam safsatalarını örnekte tanıyabilmek.',
    sources: ['sep-fallacies'],
    sections: [
      ['Kişiye saldırı (ad hominem)', 'Bir iddiayı, onu öne süren kişinin karakterine, geçmişine ya da özelliklerine saldırarak reddetmeye çalışmaktır. "Sen daha üniversiteyi bitirmedin, ekonomiden ne anlarsın?" iddianın kendisini tartışmaz.'],
      ['Saman adam', 'Karşı tarafın görüşünü daha zayıf ya da aşırı bir versiyona çevirip onu çürütmektir. "Okul saatleri biraz geç başlasın" diyen birine "Demek çocuklar hiç okula gitmesin istiyorsun" diye cevap vermek gibi.'],
      ['Nasıl karşılık verilir?', 'Karşı tarafın görüşünü önce onun da kabul edeceği şekilde özetle ("Yani … diyorsun, doğru mu?"), sonra gerekçeleri tartış.'],
    ],
    examples: ['"Bu öneriyi sigara içen biri yaptığı için ciddiye almam." → kişiye saldırı'],
    cards: [
      ['Ad hominem', 'İddia yerine kişiye saldırmak', 'Kişiye saldırı safsatası', ''],
      ['Saman adam', 'Karşı görüşü çarpıtıp çürütmek', '', ''],
    ],
    questions: [
      ['"Sağlıklı beslenmeyi savunuyorsun ama dün hamburger yedin, demek ki fikrin yanlış." Bu hangi safsatadır?', ['Saman adam', 'Kişiye saldırı', 'Yanlış ikilem', 'Kaygan zemin'], 1, 'İddia, kişinin davranışına işaret edilerek reddediliyor; iddianın kendisi tartışılmıyor.'],
      ['Saman adam safsatasından kaçınmanın bir yolu nedir?', ['Karşı görüşü onun kabul edeceği biçimde özetlemek', 'Sesini yükseltmek', 'Konuyu değiştirmek', 'Kişinin geçmişini hatırlatmak'], 0, 'Görüşü doğru özetlemek, çarpıtılmış bir versiyonla tartışmayı engeller.'],
    ],
  },
  {
    id: 'phi-fal-2', topic: 'phi-fallacies', level: 'intermediate', minutes: 4, status: 'draft',
    title: 'Yanlış ikilem ve kaygan zemin',
    summary: 'Seçenekleri daraltmak ve zinciri abartmak',
    objective: 'Yanlış ikilemi tanıyabilmek ve bir kaygan zemin argümanının ne zaman zayıf olduğunu değerlendirebilmek.',
    sources: ['sep-fallacies'],
    sections: [
      ['Yanlış ikilem', 'Aslında başka seçenekler de varken yalnızca iki seçenek varmış gibi sunmaktır. "Ya bu projeyi bu hafta bitiririz ya da şirket batar."'],
      ['Kaygan zemin', '"A olursa B, B olursa C… sonunda felaket olur" biçimindeki argümandır. Zincirdeki her halka için kanıt yoksa argüman zayıftır.'],
      ['Her zaman safsata mı?', 'Hayır. Zincirin halkalarını destekleyen güçlü kanıtlar varsa kaygan zemin biçimindeki bir uyarı makul olabilir. Değerlendirme, her adımın ne kadar olası olduğuna bakılarak yapılır.'],
    ],
    examples: ['"Ödevi bir gün geç teslim edersen notun düşer, sonra bursun kesilir, sonra okulu bırakırsın." → halkalar kanıtsızsa kaygan zemin'],
    cards: [
      ['Yanlış ikilem', 'Seçenekleri haksız yere ikiye indirmek', '"Ya … ya …"', ''],
      ['Kaygan zemin', 'Kanıtsız bir felaket zinciri', 'Her halka ayrı ayrı sorgulanır', ''],
    ],
    questions: [
      ['"Ya benimle aynı fikirdesin ya da bu işi hiç umursamıyorsun." Bu hangi safsatadır?', ['Yanlış ikilem', 'Kişiye saldırı', 'Saman adam', 'Geçerli bir argüman'], 0, 'Aynı fikirde olmayıp yine de önemseyen biri gibi başka seçenekler göz ardı ediliyor.'],
      ['Kaygan zemin biçimindeki her argüman otomatik olarak safsatadır.', ['Doğru', 'Yanlış'], 1, 'Halkalar güçlü kanıtla destekleniyorsa uyarı makul olabilir; zayıflık kanıtsız adımlardan gelir.'],
    ],
  },
  {
    id: 'phi-eth-1', topic: 'phi-ethics', level: 'beginner', minutes: 5, status: 'draft',
    title: 'Üç etik yaklaşım',
    summary: 'Sonuçlar, ödevler ve karakter',
    objective: 'Faydacılık, ödev etiği ve erdem etiğinin temel sorusunu ayırt edebilmek.',
    sources: ['sep-consequentialism', 'sep-deontology', 'sep-virtue'],
    sections: [
      ['Sonuççuluk ve faydacılık', 'Bir eylemin doğruluğunu sonuçlarına göre değerlendirir. Jeremy Bentham ve John Stuart Mill ile ilişkilendirilen faydacılık, etkilenen herkesin iyiliğini en çok artıran eylemi doğru sayar.'],
      ['Ödev etiği (deontoloji)', 'Bazı eylemlerin sonuçlarından bağımsız olarak doğru ya da yanlış olduğunu savunur. Immanuel Kant\'ın etiğinde insanlara asla yalnızca bir araç olarak davranılmaması ilkesi önemli bir yer tutar.'],
      ['Erdem etiği', 'Soruyu "Ne yapmalıyım?"dan "Nasıl bir insan olmalıyım?"ya kaydırır. Aristoteles\'e dayanan bu yaklaşımda cesaret, adalet ve pratik bilgelik gibi karakter özellikleri merkezdedir.'],
    ],
    examples: ['Bir arkadaşını kırmamak için yalan söylemek: faydacı → sonuçlara bakar; ödev etiği → yalan söylememe ödevine bakar; erdem etiği → dürüst ve şefkatli bir insanın ne yapacağına bakar.'],
    cards: [
      ['Faydacılık', 'En çok kişinin iyiliğini artıran eylem doğrudur', 'Bentham, Mill', ''],
      ['Ödev etiği', 'Bazı eylemler sonuçlarından bağımsız olarak doğru/yanlıştır', 'Kant', ''],
      ['Erdem etiği', 'İyi karakter ve pratik bilgelik', 'Aristoteles', ''],
    ],
    questions: [
      ['"Nasıl bir insan olmalıyım?" sorusunu merkeze alan yaklaşım hangisidir?', ['Faydacılık', 'Ödev etiği', 'Erdem etiği', 'Hiçbiri'], 2, 'Erdem etiği eylemden çok karaktere odaklanır.'],
      ['Bir eylemin doğruluğunu yalnızca sonuçlarına göre değerlendiren yaklaşım hangisidir?', ['Sonuççuluk', 'Ödev etiği', 'Erdem etiği', 'Göreceli etik'], 0, 'Sonuççuluk (faydacılık dahil), eylemleri sonuçlarına göre değerlendirir.'],
    ],
  },
  {
    id: 'phi-eth-2', topic: 'phi-ethics', level: 'intermediate', minutes: 4, status: 'draft',
    title: 'Tramvay ikilemi',
    summary: 'Beş kişi mi, bir kişi mi?',
    objective: 'Tramvay ikileminin iki versiyonu arasındaki farkı ve tartıştırdığı ahlaki sezgileri açıklayabilmek.',
    sources: ['foot1967', 'thomson1985', 'sep-deontology'],
    sections: [
      ['İlk versiyon', 'Kontrolden çıkmış bir tramvay raydaki beş kişiye doğru gidiyor. Bir makası çevirirsen tramvay yan yola sapacak ve oradaki bir kişiye çarpacak. Makası çevirir misin? Bu tür bir örnek ilk kez Philippa Foot tarafından 1967\'de tartışıldı.'],
      ['Köprü versiyonu', 'Judith Jarvis Thomson, problemi "tramvay problemi" adıyla geliştirdi. Bir versiyonda tramvayı durdurmanın tek yolu köprüdeki iri bir kişiyi raylara itmektir. Sayılar aynı olduğu hâlde pek çok kişi makası çevirmeyi kabul edilebilir, birini itmeyi ise kabul edilemez bulur.'],
      ['Neden önemli?', 'İkilem, sonuçların yanı sıra bir kişiyi araç olarak kullanmak ile bir zarara yol açmak arasında ahlaki bir fark olup olmadığını sorgulatır. Tek bir "doğru cevap" dayatmaz.'],
    ],
    examples: ['Otonom araçların kaza anındaki kararlarının nasıl programlanması gerektiği tartışmaları'],
    cards: [
      ['Tramvay problemi', 'Beş kişiyi kurtarmak için bir kişiye zarar vermek kabul edilebilir mi?', 'Foot (1967), Thomson', ''],
      ['Köprü versiyonu', 'Birini iterek tramvayı durdurmak', 'Çoğu kişinin sezgisi makas versiyonundan farklıdır', ''],
    ],
    questions: [
      ['Tramvay ikileminin makas ve köprü versiyonlarında hangisi aynıdır?', ['Kurtarılan ve zarar gören kişi sayısı', 'Eylemin türü', 'Çoğu kişinin sezgisi', 'Hiçbiri'], 0, 'Her iki versiyonda da bir kişi karşılığında beş kişi kurtarılır; farklı olan eylemin türüdür.'],
      ['"Tramvay problemi" adını problemi geliştiren hangi filozof kullanmıştır?', ['Immanuel Kant', 'Judith Jarvis Thomson', 'John Stuart Mill', 'Aristoteles'], 1, 'Thomson, Foot\'un örneğini geliştirip "trolley problem" adıyla tartıştı.'],
    ],
  },
  {
    id: 'phi-know-1', topic: 'phi-knowledge', level: 'intermediate', minutes: 4, status: 'draft',
    title: 'Bilgi: gerekçelendirilmiş doğru inanç mı?',
    summary: 'Üç sayfalık bir makalenin sarstığı tanım',
    objective: 'Bilginin geleneksel tanımını ve Gettier örneklerinin ona yönelttiği itirazı açıklayabilmek.',
    sources: ['gettier1963', 'sep-knowledge'],
    sections: [
      ['Geleneksel tanım', 'Uzun süre "S, p\'yi biliyor" ifadesinin üç koşula dayandığı düşünüldü: p doğrudur, S p\'ye inanır ve S\'nin bu inancı gerekçelendirilmiştir. Kısaca: gerekçelendirilmiş doğru inanç.'],
      ['Gettier\'in itirazı', 'Edmund Gettier 1963\'te Analysis dergisinde yayımlanan kısa makalesinde, üç koşulun da sağlandığı hâlde sezgisel olarak "bilgi" diyemeyeceğimiz örnekler sundu. Bu örneklerde kişi doğru bir inanca şans eseri, yanlış bir gerekçe üzerinden ulaşır.'],
      ['Bir örnek', 'Bozuk olduğunu bilmediğin bir saate bakıyorsun; saat 14.00\'ü gösteriyor ve tesadüfen saat gerçekten 14.00. İnancın doğru ve (saate bakmak makul olduğu için) gerekçeli; ama birçok filozofa göre saati bilmiyorsun. Bu "durmuş saat" örneği Gettier\'den önce de tartışılmıştı ve aynı sorunu gösterir.'],
    ],
    examples: ['Gettier sonrası tartışma: bilgi için dördüncü bir koşul gerekir mi?'],
    cards: [
      ['Bilginin klasik tanımı', 'Gerekçelendirilmiş doğru inanç', '', ''],
      ['Gettier örneği', 'Gerekçeli ve doğru olduğu hâlde bilgi sayılmayan inanç', 'Gettier (1963)', ''],
      ['Epistemoloji', 'Bilgi felsefesi', 'Bilgi nedir, nasıl gerekçelendirilir?', ''],
    ],
    questions: [
      ['Gettier örneklerinin hedef aldığı tanım hangisidir?', ['Bilgi duyusal deneyimdir', 'Bilgi gerekçelendirilmiş doğru inançtır', 'Bilgi kesinliktir', 'Bilgi toplumsal uzlaşıdır'], 1, 'Gettier, gerekçelendirilmiş doğru inancın bilgi için yeterli olmadığını gösteren örnekler sundu.'],
      ['Gettier örneklerinde kişinin inancı:', ['Yanlıştır', 'Doğrudur ama şans eseri doğrudur', 'Gerekçesizdir', 'Kişi inanmamaktadır'], 1, 'İnanç doğru ve gerekçelidir; ancak doğruluğu, gerekçeyle doğru biçimde bağlantılı değildir.'],
    ],
  },
];
