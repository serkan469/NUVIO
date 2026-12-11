/**
 * Kişisel Gelişim — elle yazılmış dersler.
 * Teknikler genel yaklaşımlar olarak sunulur; bilimsel bulgu olarak geçenler kaynağıyla birlikte verilir.
 */
export default [
  {
    id: 'time-1', topic: 'grw-time', level: 'beginner', minutes: 4,
    title: 'Eisenhower matrisi',
    summary: 'Acil ile önemliyi ayırmak',
    sections: [
      ['Dört kutu', 'İşler iki soruya göre ayrılır: Acil mi? Önemli mi? 1) Acil ve önemli → hemen yap. 2) Önemli ama acil değil → planla. 3) Acil ama önemli değil → mümkünse devret. 4) Ne acil ne önemli → bırak.'],
      ['Asıl kazanç ikinci kutuda', 'Spor, öğrenme, planlama gibi önemli ama acil olmayan işler ertelenmeye en açık olanlardır. Bunlara takvimde düzenli zaman ayırmak, ileride "acil ve önemli" krizlerin sayısını azaltır.'],
      ['Adı nereden geliyor?', 'Yöntem, ABD Başkanı Dwight D. Eisenhower\'a atfedilen önem-aciliyet ayrımından adını alır; Stephen Covey\'nin kitaplarıyla yaygınlaşmıştır.'],
    ],
    examples: ['Yarın teslim edilecek ödev → acil ve önemli', 'Haftalık sınav çalışma planı → önemli, acil değil', 'Önemsiz bir bildirime hemen cevap vermek → acil görünen ama önemli olmayan'],
    cards: [
      ['Acil + önemli', 'Hemen yap', 'Kriz, son teslim tarihi', ''],
      ['Önemli, acil değil', 'Planla', 'Öğrenme, sağlık, ilişkiler', ''],
      ['Acil, önemli değil', 'Devret ya da sınırla', 'Kesintiler, bazı toplantılar', ''],
      ['Ne acil ne önemli', 'Bırak', 'Amaçsız gezinme', ''],
    ],
    questions: [
      ['Düzenli egzersiz yapmak Eisenhower matrisinde genellikle hangi kutudadır?', ['Acil ve önemli', 'Önemli ama acil değil', 'Acil ama önemli değil', 'Ne acil ne önemli'], 1, 'Sağlık önemlidir ama çoğu zaman acil görünmez; planlanması gerekir.'],
      ['"Acil ama önemli değil" kutusundaki işler için önerilen yaklaşım nedir?', ['Hemen kendin yap', 'Planla', 'Devret ya da sınırla', 'Asla yapma'], 2, 'Bu işler mümkünse devredilir ya da zamanı sınırlanır.'],
    ],
  },
  {
    id: 'time-2', topic: 'grw-time', level: 'beginner', minutes: 3,
    title: 'Pomodoro tekniği',
    summary: '25 dakika odak, 5 dakika mola',
    sections: [
      ['Nasıl uygulanır?', 'Bir iş seçilir, zamanlayıcı 25 dakikaya kurulur ve süre bitene kadar yalnızca o işe odaklanılır. Ardından 5 dakika mola verilir. Dört turdan sonra 15–30 dakikalık daha uzun bir mola verilir.'],
      ['Kökeni', 'Teknik 1980\'lerin sonunda Francesco Cirillo tarafından geliştirildi; adını domates biçimli mutfak zamanlayıcısından (İtalyanca "pomodoro") alır.'],
      ['Uyarlama', 'Süreler kesin kural değildir. Bazı kişiler 50/10 gibi daha uzun bloklarla daha verimli çalışır; önemli olan bölünmeden odaklanma ve düzenli molalardır.'],
    ],
    examples: ['09:00–09:25 rapor yaz · 09:25–09:30 mola · 4 turdan sonra 20 dk uzun mola'],
    cards: [
      ['Pomodoro', '25 dk odak + 5 dk mola', 'Francesco Cirillo, 1980\'lerin sonu', ''],
      ['Uzun mola', '4 turdan sonra 15–30 dk', 'Zihinsel yorgunluğu azaltır', ''],
    ],
    questions: [
      ['Klasik Pomodoro tekniğinde bir odak turu kaç dakikadır?', ['10', '25', '45', '60'], 1, 'Klasik uygulamada bir pomodoro 25 dakikadır.'],
      ['Kaç turdan sonra uzun mola önerilir?', ['2', '3', '4', '6'], 2, 'Dört pomodorodan sonra daha uzun mola verilir.'],
    ],
  },
  {
    id: 'com-1', topic: 'grw-communication', level: 'beginner', minutes: 4,
    title: 'Etkin dinleme',
    summary: 'Cevap vermek için değil, anlamak için dinlemek',
    sections: [
      ['Nedir?', 'Etkin dinleme, karşıdakine tüm dikkatini vermek, söylediğini doğru anladığını kontrol etmek ve bunu ona hissettirmektir. Terim, psikolog Carl Rogers ve Richard Farson\'ın 1950\'lerdeki çalışmalarıyla yaygınlaştı.'],
      ['Teknikler', 'Göz teması ve sözü kesmemek; söyleneni kendi cümlelerinle özetlemek ("Yani … demek istiyorsun, doğru mu?"); açık uçlu sorular sormak ("Bu seni nasıl etkiledi?").'],
      ['Kaçınılacaklar', 'Karşıdaki konuşurken kendi cevabını hazırlamak, hemen çözüm önermek ya da konuyu kendine çevirmek dinlemeyi zayıflatır.'],
    ],
    examples: ['"Sunumdan sonra kendini yetersiz hissettiğini söylüyorsun, doğru anladım mı?"', 'Kapalı soru: "Toplantı iyi miydi?" · Açık soru: "Toplantıda en çok ne dikkatini çekti?"'],
    cards: [
      ['Yansıtma', 'Duyduğunu kendi sözlerinle geri söylemek', 'Doğru anladığını kontrol eder', ''],
      ['Açık uçlu soru', 'Evet/hayır ile cevaplanamayan soru', '"Nasıl?", "Ne düşünüyorsun?"', ''],
      ['Etkin dinleme', 'Anlamaya odaklı dinleme', 'Carl Rogers ve Richard Farson', ''],
    ],
    questions: [
      ['Hangisi açık uçlu bir sorudur?', ['Geldin mi?', 'Yoruldun mu?', 'Bu projede seni en çok ne zorladı?', 'Bitti mi?'], 2, 'Açık uçlu sorular evet/hayır ile cevaplanamaz.'],
      ['Etkin dinlemede hangisinden kaçınılmalıdır?', ['Göz teması', 'Özetleyerek kontrol etmek', 'Karşı taraf konuşurken cevabı hazırlamak', 'Soru sormak'], 2, 'Cevabı hazırlamak dikkati karşıdakinden uzaklaştırır.'],
    ],
  },
  {
    id: 'com-2', topic: 'grw-communication', level: 'intermediate', minutes: 4,
    title: 'Ben dili ile geri bildirim',
    summary: 'Suçlamadan, gözleme dayalı konuşmak',
    sections: [
      ['Sen dili ve ben dili', '"Sen hep geç kalıyorsun" gibi sen dili suçlayıcı algılanır ve savunmaya iter. Ben dili ise kendi duygunu ve ihtiyacını anlatır: "Toplantıya geç başladığımızda planı yetiştiremeyeceğim diye endişeleniyorum."'],
      ['Basit kalıp', 'Gözlem (ne oldu?) + Etki / duygu (bende ne uyandırdı?) + İstek (bundan sonra ne olsun?). Gözlem yargı değil, somut bir olay olmalıdır.'],
      ['Zamanlama', 'Geri bildirim olaydan kısa süre sonra, sakin bir anda ve mümkünse baş başa verildiğinde daha kolay kabul görür.'],
    ],
    examples: ['Yargı: "Çok dağınıksın." · Gözlem: "Son iki raporda tablolar eksikti."', '"Rapordaki tablolar eksik olunca müşteriye açıklama yapmakta zorlandım. Bir sonrakinde göndermeden önce birlikte kontrol edebilir miyiz?"'],
    cards: [
      ['Ben dili', 'Kendi duygu ve ihtiyacını anlatmak', 'Suçlamak yerine etkiyi paylaşmak', ''],
      ['Gözlem', 'Somut, yargısız olay', '"Toplantı 15 dakika geç başladı."', ''],
      ['Geri bildirim kalıbı', 'Gözlem + Etki + İstek', '', ''],
    ],
    questions: [
      ['Hangisi ben diliyle kurulmuş bir cümledir?', ['Sen hiç dinlemiyorsun.', 'Sözüm kesildiğinde anlatmak istediğimi toparlayamıyorum.', 'Her zaman aynısını yapıyorsun.', 'Sen bencilsin.'], 1, 'Ben dili konuşanın kendi deneyimini anlatır.'],
      ['Hangisi yargı değil, gözlemdir?', ['Tembelsin.', 'Bu hafta iki toplantıya katılmadın.', 'Hiç sorumluluk almıyorsun.', 'Umursamıyorsun.'], 1, 'Gözlem somut ve doğrulanabilir bir olaydır.'],
    ],
  },
  {
    id: 'hab-1', topic: 'grw-habits', level: 'beginner', minutes: 4,
    title: 'Alışkanlık döngüsü',
    summary: 'İşaret, rutin, ödül',
    sections: [
      ['Döngü', 'Gazeteci Charles Duhigg\'in "Alışkanlıkların Gücü" (The Power of Habit, 2012) kitabıyla yaygınlaşan modele göre alışkanlıklar üç parçalı bir döngüdür: bir işaret (tetikleyici), bir rutin (davranış) ve bir ödül.'],
      ['Değiştirmek', 'Kötü bir alışkanlığı tamamen silmek yerine aynı işarete ve ödüle yeni bir rutin bağlamak daha kolay olabilir. Örneğin öğleden sonra yorgunluğu (işaret) geldiğinde tatlı yerine kısa bir yürüyüş (yeni rutin) ile mola ve enerji (ödül) aramak.'],
      ['Yeni alışkanlık', 'Yeni davranışı belirgin bir işarete bağlamak işe yarar: "Kahvemi koyduktan sonra 5 kelime tekrar edeceğim."'],
    ],
    examples: ['İşaret: telefon bildirimi → Rutin: uygulamayı açmak → Ödül: merak giderme', 'İşaret: dişlerini fırçalamak → Yeni rutin: 1 dakika esneme'],
    cards: [
      ['İşaret', 'Davranışı başlatan tetikleyici', 'Zaman, yer, duygu, önceki eylem', ''],
      ['Rutin', 'Alışkanlığın kendisi olan davranış', '', ''],
      ['Ödül', 'Döngüyü pekiştiren kazanç', 'Döngünün tekrar etmesini sağlar', ''],
    ],
    questions: [
      ['Alışkanlık döngüsünün üç parçası hangileridir?', ['Hedef, plan, sonuç', 'İşaret, rutin, ödül', 'Motivasyon, irade, disiplin', 'Başla, dur, tekrarla'], 1, 'Model işaret, rutin ve ödülden oluşur.'],
      ['Kötü bir alışkanlığı değiştirmek için modelin önerisi hangisidir?', ['İşareti yok saymak', 'Aynı işaret ve ödüle yeni bir rutin bağlamak', 'Ödülü artırmak', 'Hiçbir şey yapmamak'], 1, 'Rutin değiştirilirken işaret ve ödül korunabilir.'],
    ],
  },
  {
    id: 'hab-2', topic: 'grw-habits', level: 'intermediate', minutes: 4,
    title: 'Alışkanlık kaç günde oluşur?',
    summary: '"21 gün" efsanesi ve araştırma bulguları',
    sections: [
      ['21 gün efsanesi', 'Bir alışkanlığın 21 günde oluştuğu fikri çok yaygındır ama bu süreyi destekleyen sağlam bir bilimsel kanıt yoktur.'],
      ['Araştırma ne diyor?', 'Phillippa Lally ve arkadaşlarının 2009\'da yayımlanan çalışmasında (European Journal of Social Psychology) katılımcıların yeni bir davranışın otomatikleşmesi ortalama 66 gün sürdü; kişiden kişiye ve davranışa göre bu süre 18 ile 254 gün arasında değişti.'],
      ['Bir günü kaçırmak', 'Aynı çalışmada tek bir günü kaçırmanın alışkanlık oluşumunu belirgin şekilde bozmadığı görüldü. Önemli olan, uzun süre boyunca tutarlı biçimde devam etmektir.'],
    ],
    examples: ['Hedef: "Her gün 10 dakika İngilizce" — bir gün kaçırırsan ertesi gün kaldığın yerden devam et.'],
    cards: [
      ['66 gün', 'Lally ve ark. (2009) çalışmasında ortalama süre', 'Aralık: 18–254 gün', ''],
      ['21 gün', 'Yaygın ama kanıtlanmamış iddia', '', ''],
      ['Otomatiklik', 'Davranışın düşünmeden yapılması', 'Alışkanlığın ölçütü', ''],
    ],
    questions: [
      ['Lally ve arkadaşlarının çalışmasında bir davranışın otomatikleşmesi ortalama kaç gün sürdü?', ['7', '21', '66', '365'], 2, 'Ortalama 66 gün bulundu; aralık 18–254 gündü.'],
      ['Aynı çalışmaya göre tek bir günü kaçırmak ne sonuç verdi?', ['Her şey sıfırlandı', 'Alışkanlık oluşumunu belirgin biçimde bozmadı', 'Süre iki katına çıktı', 'Alışkanlık hemen kayboldu'], 1, 'Tek bir eksik gün süreci belirgin şekilde etkilemedi.'],
    ],
  },
  {
    id: 'growth-focus-1', topic: 'grw-productivity', level: 'intermediate', minutes: 4,
    title: 'Tek işe odaklan',
    summary: 'Görevler arasında geçiş yapmanın bedeli',
    sections: [
      ['Görev değiştirme maliyeti', 'Bilişsel psikoloji deneyleri, iki görev arasında geçiş yapmanın genellikle tepki süresini uzattığını ve hata oranını artırdığını gösterir. Buna görev değiştirme maliyeti (task-switching cost) denir.'],
      ['Çoklu görev yanılsaması', 'Aynı anda iki zihinsel işi yaptığımızı sandığımızda çoğu zaman aslında hızla ikisi arasında gidip geliriz.'],
      ['Uygulama', 'Bildirimleri belirli bir süre kapatmak, benzer küçük işleri gruplamak (e-postalara günde birkaç kez bakmak) ve tek bir işe ayrılmış zaman blokları oluşturmak.'],
    ],
    examples: ['Ders çalışırken telefonu başka odaya bırakmak', 'E-postalara 10:00 ve 16:00\'da toplu bakmak'],
    cards: [
      ['Görev değiştirme maliyeti', 'Görevler arası geçişte kaybedilen süre ve doğruluk', '', ''],
      ['Zaman bloğu', 'Tek işe ayrılmış takvim dilimi', '', ''],
      ['Gruplama (batching)', 'Benzer küçük işleri bir arada yapmak', '', ''],
    ],
    questions: [
      ['Sık görev değiştirmenin tipik etkisi nedir?', ['Hata oranı azalır', 'Tepki süresi uzar, hata artabilir', 'Hiçbir etkisi yoktur', 'Hafıza kalıcı olarak güçlenir'], 1, 'Geçişler her seferinde ek zaman ve dikkat ister.'],
      ['Hangisi "gruplama" uygulamasıdır?', ['Her bildirime hemen bakmak', 'E-postalara günde iki kez toplu bakmak', 'Aynı anda üç iş yapmak', 'Molayı atlamak'], 1, 'Benzer küçük işleri belirli zamanlarda toplu yapmak gruplamadır.'],
    ],
  },
  {
    id: 'prod-2', topic: 'grw-productivity', level: 'beginner', minutes: 3,
    title: 'Pareto ilkesi (80/20)',
    summary: 'Sonuçların çoğu az sayıda nedenden gelebilir',
    sections: [
      ['Kökeni', 'İtalyan ekonomist Vilfredo Pareto, 19. yüzyılın sonunda İtalya\'da toprakların büyük kısmının nüfusun küçük bir bölümüne ait olduğunu gözlemledi. Joseph Juran bu gözlemi kalite yönetimine uyarlayarak "Pareto ilkesi" adını yaygınlaştırdı.'],
      ['Ne söyler?', 'Birçok durumda sonuçların büyük kısmı nedenlerin küçük bir kısmından kaynaklanır. 80/20 kesin bir yasa değil, dengesizliği hatırlatan pratik bir kuraldır (rule of thumb); oranlar duruma göre değişir.'],
      ['Kullanımı', '"Hangi %20\'lik iş sonuçların çoğunu getiriyor?" sorusu önceliklendirmede yol gösterebilir.'],
    ],
    examples: ['Hataların çoğu birkaç modülden çıkıyorsa önce o modüller incelenir.', 'Sınavda en çok soru çıkan konulara öncelik vermek'],
    cards: [
      ['Pareto ilkesi', '80/20 kuralı', 'Kesin bir yasa değil, genel bir gözlem', ''],
      ['Vilfredo Pareto', 'İtalyan ekonomist', 'Toprak dağılımı gözlemi', ''],
    ],
    questions: [
      ['Pareto ilkesi için hangisi doğrudur?', ['Her durumda tam olarak %80/%20 geçerlidir', 'Sonuçların çoğunun az sayıda nedenden gelebileceğini anlatan genel bir gözlemdir', 'Bir fizik yasasıdır', 'Yalnızca ekonomide geçerlidir'], 1, 'Oranlar duruma göre değişir; ilke dengesizliği hatırlatır.'],
    ],
  },
  {
    id: 'prod-3', topic: 'grw-productivity', level: 'beginner', minutes: 3,
    title: 'İki dakika kuralı',
    summary: 'Küçük işleri biriktirmemek',
    sections: [
      ['Kural', 'David Allen\'ın "Getting Things Done" (2001) yönteminde yer alan kurala göre bir iş iki dakikadan kısa sürecekse, onu bir listeye yazmak yerine hemen yapmak daha verimlidir.'],
      ['Neden?', 'Küçük bir işi kaydetmek, takip etmek ve daha sonra hatırlamak, onu hemen yapmaktan daha fazla zaman ve zihinsel yük getirebilir.'],
      ['Sınırı', 'Kural, odak gerektiren bir işin ortasındayken her küçük işe atlamak anlamına gelmez; iş akışını gözden geçirirken uygulanır.'],
    ],
    examples: ['Kısa bir e-postaya hemen cevap vermek', 'Kullanılan bardağı hemen yıkamak'],
    cards: [
      ['İki dakika kuralı', '2 dakikadan kısa işi hemen yap', 'David Allen, Getting Things Done', ''],
    ],
    questions: [
      ['İki dakika kuralına göre 1 dakikalık bir iş için ne yapılır?', ['Listeye yazılır', 'Hemen yapılır', 'Haftaya ertelenir', 'Devredilir'], 1, 'İki dakikadan kısa işler hemen yapılır.'],
    ],
  },
  {
    id: 'psy-1', topic: 'grw-psychology', level: 'beginner', minutes: 4,
    title: 'Sabit ve gelişim zihniyeti',
    summary: 'Yetenek sabit mi, geliştirilebilir mi?',
    sections: [
      ['İki inanç', 'Psikolog Carol Dweck\'in "Mindset" (2006) kitabıyla yaygınlaşan kavramlara göre sabit zihniyette yeteneğin doğuştan ve değişmez olduğuna, gelişim zihniyetinde ise çaba, strateji ve geri bildirimle geliştirilebileceğine inanılır.'],
      ['Davranışa etkisi', 'Gelişim zihniyetiyle zorluk bir öğrenme fırsatı, hata ise bilgi olarak görülür. Sabit zihniyetle zorluk "yeteneksizlik" kanıtı gibi algılanabilir.'],
      ['Dikkat', 'Bu müdahalelerin akademik başarıya etkisi üzerine yapılan sonraki araştırmalarda etkilerin genellikle küçük olduğu ve koşullara göre değiştiği bildirilmiştir. Kavram yararlı bir bakış açısıdır, tek başına mucize çözüm değildir.'],
    ],
    examples: ['Sabit: "Ben matematikçi değilim." · Gelişim: "Bu konuyu henüz çözemedim, başka bir yöntem deneyeyim."'],
    cards: [
      ['Gelişim zihniyeti', 'Yetenek çabayla gelişebilir inancı', 'Carol Dweck, Mindset (2006)', ''],
      ['Sabit zihniyet', 'Yetenek doğuştan ve değişmez inancı', '', ''],
      ['"Henüz"', 'Gelişim zihniyetinin anahtar kelimesi', '"Henüz yapamıyorum."', ''],
    ],
    questions: [
      ['Hangisi gelişim zihniyetini yansıtan bir cümledir?', ['Ben bu işe uygun değilim.', 'Bunu henüz bilmiyorum ama öğrenebilirim.', 'Ya yetenek vardır ya yoktur.', 'Hata yapmak başarısızlıktır.'], 1, '"Henüz" sözcüğü gelişime açıklığı gösterir.'],
      ['Sonraki araştırmalar zihniyet müdahalelerinin etkisi hakkında ne bildirdi?', ['Etkiler her zaman çok büyüktür', 'Etkiler genellikle küçüktür ve koşullara göre değişir', 'Hiçbir araştırma yapılmadı', 'Etki yalnızca yetişkinlerde görülür'], 1, 'Etkilerin genellikle küçük ve bağlama bağlı olduğu raporlandı.'],
    ],
  },
  {
    id: 'psy-2', topic: 'psy-biases', level: 'intermediate', minutes: 4,
    title: 'Doğrulama yanlılığı',
    summary: 'İnandığımızı destekleyen bilgiyi seçmek',
    sections: [
      ['Tanım', 'Doğrulama yanlılığı (confirmation bias), insanların mevcut inançlarını destekleyen bilgileri arama, öyle yorumlama ve hatırlama eğilimidir. Karşıt kanıtlar ise gözden kaçabilir ya da küçümsenebilir.'],
      ['Örnekler', 'Yalnızca aynı görüşteki kaynakları takip etmek; belirsiz bir haberi zaten inandığımız şekilde yorumlamak.'],
      ['Azaltmak için', 'Bilinçli olarak karşıt görüşün en güçlü argümanını aramak, "Yanılıyor olsaydım bunu nasıl anlardım?" diye sormak ve kararları başkalarıyla tartışmak.'],
    ],
    examples: ['Bir hisse senedine yatırım yapan kişinin yalnızca olumlu haberleri okuması'],
    cards: [
      ['Confirmation bias', 'Doğrulama yanlılığı', 'İnancı destekleyen bilgiye öncelik verme eğilimi', ''],
      ['Bilişsel yanlılık', 'Düşüncede sistematik sapma', '', ''],
    ],
    questions: [
      ['Doğrulama yanlılığını azaltmak için hangisi yararlıdır?', ['Yalnızca aynı görüşteki kaynakları okumak', 'Karşıt görüşün en güçlü argümanını aramak', 'Kararı hızlıca vermek', 'Belirsiz bilgileri yok saymak'], 1, 'Karşıt kanıtı bilinçli aramak yanlılığı dengeler.'],
    ],
  },
  {
    id: 'psy-3', topic: 'grw-psychology', level: 'intermediate', minutes: 4,
    sources: ['murre2015', 'cepeda2006'],
    title: 'Unutma eğrisi ve aralıklı tekrar',
    summary: 'Ebbinghaus\'tan bugüne',
    sections: [
      ['Ebbinghaus', 'Hermann Ebbinghaus 1885\'te yayımladığı bellek çalışmasında anlamsız hecelerle kendi üzerinde deneyler yaptı ve öğrenilen bilginin tekrar edilmezse zamanla hızla unutulduğunu gösteren "unutma eğrisi"ni tanımladı.'],
      ['Aralıklı tekrar', 'Tekrarlar zamana yayıldığında, aynı sürede art arda yapılan tekrarlara göre bilgi genellikle daha kalıcı olur. Buna aralık etkisi (spacing effect) denir ve birçok çalışmada tekrarlanmış bir bulgudur.'],
      ['Nuvio\'da', 'Bir kartta "Tekrar" dediğinde kart kısa süre sonra yeniden karşına çıkar; "İyi" ya da "Kolay" dedikçe aradaki süre uzar.'],
    ],
    examples: ['1. gün öğren → 2. gün tekrar → 4. gün → 1 hafta → 2–3 hafta'],
    cards: [
      ['Unutma eğrisi', 'Tekrarsız bilginin zamanla azalması', 'Hermann Ebbinghaus, 1885', ''],
      ['Aralık etkisi', 'Zamana yayılmış tekrarın daha kalıcı olması', 'Spacing effect', ''],
    ],
    questions: [
      ['Unutma eğrisini tanımlayan araştırmacı kimdir?', ['Sigmund Freud', 'Hermann Ebbinghaus', 'Ivan Pavlov', 'Jean Piaget'], 1, 'Ebbinghaus 1885\'teki bellek çalışmasıyla unutma eğrisini tanımladı.'],
      ['Aralık etkisi neyi ifade eder?', ['Tek seferde uzun çalışmanın daha kalıcı olduğunu', 'Zamana yayılmış tekrarın daha kalıcı olduğunu', 'Uykunun belleğe etkisi olmadığını', 'Tekrarın gereksiz olduğunu'], 1, 'Tekrarlar zamana yayıldığında bilgi daha kalıcı olur.'],
    ],
  },
];
