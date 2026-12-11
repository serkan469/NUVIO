/**
 * Psikoloji ve İnsan Davranışları — pilot dersler.
 * Eğitim amaçlıdır; tanı, tedavi ya da psikoterapi yerine geçmez.
 * Tek bir çalışma kesin kanıt gibi sunulmaz; bulgular kaynağıyla ve sınırlarıyla verilir.
 */
export default [
  {
    id: 'psy-bias-anchor', topic: 'psy-biases', level: 'beginner', minutes: 3, status: 'source_checked',
    title: 'Çapa etkisi',
    summary: 'İlk duyduğun sayı tahminini çeker',
    objective: 'Çapa etkisini tanımlayıp fiyat ve tahmin kararlarında fark edebilmek.',
    sources: ['tversky1974'],
    sections: [
      ['Deney', 'Tversky ve Kahneman 1974\'te katılımcıların önünde bir şans çarkı çevirdi; çark 10 ya da 65\'te duruyordu. Ardından Birleşmiş Milletler\'deki Afrika ülkelerinin oranını tahmin etmelerini istediler. Çarkta 10 görenlerin ortanca tahmini 25, 65 görenlerinki 45 oldu.'],
      ['Neden önemli?', 'Çark sayısının soruyla hiçbir ilgisi yoktu; yine de tahmini kendine doğru çekti. İlk görülen sayı bir "çapa" gibi davranır ve sonraki ayarlamalar genellikle yetersiz kalır.'],
      ['Günlük hayatta', 'İndirim etiketindeki "eski fiyat", pazarlıkta ilk söylenen rakam ya da maaş görüşmesinde ilk teklif çapa işlevi görebilir. Karar vermeden önce kendi bağımsız tahminini yapmak etkisini azaltabilir.'],
    ],
    examples: ['"Normal fiyatı 2.000 TL, bugün 1.200 TL" → 2.000 TL bir çapadır'],
    cards: [
      ['Çapa etkisi', 'İlk sunulan sayının tahmini kendine çekmesi', 'Tversky ve Kahneman (1974)', ''],
      ['Yetersiz ayarlama', 'Çapadan uzaklaşırken yeterince uzaklaşamamak', '', ''],
    ],
    questions: [
      ['Tversky ve Kahneman\'ın deneyinde çark sayısı ile soru arasında nasıl bir ilişki vardı?', ['Doğrudan ilişkiliydi', 'Hiçbir ilişki yoktu', 'Çark cevabı söylüyordu', 'Çark yalnızca bir gruba gösterildi'], 1, 'Çarkın soruyla ilgisi olmamasına rağmen tahminleri etkilemesi deneyin can alıcı noktasıdır.'],
      ['Bir pazarlıkta ilk söylenen fiyatın sonraki teklifleri etkilemesi hangi yanlılıkla açıklanır?', ['Halo etkisi', 'Çapa etkisi', 'Seyirci etkisi', 'Doğrulama yanlılığı'], 1, 'İlk rakam bir çapa işlevi görür.'],
    ],
  },
  {
    id: 'psy-bias-halo', topic: 'psy-biases', level: 'intermediate', minutes: 4, status: 'source_checked',
    title: 'Halo etkisi',
    summary: 'Tek bir olumlu özellik bütün yargıyı boyar',
    objective: 'Halo etkisini tanımlayıp değerlendirmelerde etkisini azaltacak yollar önerebilmek.',
    sources: ['thorndike1920', 'nisbett1977'],
    sections: [
      ['İlk gözlem', 'Psikolog Edward Thorndike 1920\'de, subayların askerleri farklı özellikler (zekâ, fiziksel görünüm, liderlik…) açısından puanlarken bu puanların birbirine beklenenden çok benzediğini fark etti. Genel bir izlenim, ayrı ayrı özelliklerin değerlendirmesine sızıyordu.'],
      ['Bir deney', 'Nisbett ve Wilson 1977\'de öğrencilere aynı öğretim üyesinin iki videosundan birini izletti: birinde sıcak ve samimi, diğerinde soğuk ve katıydı. Sıcak versiyonu izleyenler hocanın görünüşünü, tavırlarını ve aksanını daha olumlu değerlendirdi; üstelik çoğu bu değerlendirmenin hocanın sıcaklığından etkilendiğini fark etmedi.'],
      ['Etkisini azaltmak', 'Değerlendirmeyi önceden belirlenmiş ölçütlere böl, her ölçütü ayrı puanla ve mümkünse kimin yaptığını bilmeden değerlendir.'],
    ],
    examples: ['Sunumu akıcı olan birinin raporundaki hataları gözden kaçırmak', 'Mülakatta ilk izlenimin tüm cevapların değerlendirmesini etkilemesi'],
    cards: [
      ['Halo etkisi', 'Bir özellikten edinilen izlenimin diğer yargılara yayılması', 'Thorndike (1920)', ''],
      ['Ölçütlü değerlendirme', 'Her ölçütü ayrı ayrı puanlamak', 'Halo etkisini azaltır', ''],
    ],
    questions: [
      ['Nisbett ve Wilson (1977) deneyinde katılımcılar değerlendirmelerinin hocanın sıcaklığından etkilendiğini çoğunlukla fark etti mi?', ['Evet, hepsi fark etti', 'Çoğu fark etmedi', 'Deney bunu ölçmedi', 'Yalnızca soğuk grup fark etti'], 1, 'Katılımcıların çoğu etkiyi fark etmedi; bu, yanlılığın bilinç dışı işleyebildiğini gösterir.'],
      ['Halo etkisini azaltmak için hangisi önerilir?', ['Tek bir genel puan vermek', 'Ölçütleri ayrı ayrı puanlamak', 'İlk izlenime güvenmek', 'Değerlendirmeyi hızlı yapmak'], 1, 'Ayrı ölçütler, genel izlenimin her şeye yayılmasını zorlaştırır.'],
    ],
  },
  {
    id: 'psy-bias-loss', topic: 'psy-biases', level: 'intermediate', minutes: 3, status: 'source_checked',
    title: 'Kayıptan kaçınma',
    summary: 'Kaybetmek, aynı miktarı kazanmaktan daha çok koyar',
    objective: 'Kayıptan kaçınmayı tanımlayıp karar verirken çerçevelemenin etkisini fark edebilmek.',
    sources: ['kahneman1979'],
    sections: [
      ['Fikir', 'Kahneman ve Tversky\'nin 1979\'da yayımladığı beklenti kuramına (prospect theory) göre insanlar sonuçları bir referans noktasına göre kazanç ya da kayıp olarak değerlendirir ve kayıplar, aynı büyüklükteki kazançlardan daha güçlü hissedilir.'],
      ['Sonuçları', 'Bu yüzden yazı-tura gibi eşit olasılıklı bir bahiste kaybedilecek miktar kazanılacak miktara eşitse çoğu kişi bahse girmek istemez. Elindeki bir şeyi kaybetme ihtimali, kazanma ihtimalinden daha çok dikkat çeker.'],
      ['Çerçeveleme', 'Aynı seçenek "yüzde 10 kaybedersin" yerine "yüzde 90\'ını korursun" diye anlatıldığında farklı algılanabilir. Bir kararı her iki çerçeveden de okumak daha dengeli düşünmeye yardım eder.'],
    ],
    examples: ['"Bu fırsatı kaçırma!" mesajlarının kazanç değil kayıp üzerinden kurulması'],
    cards: [
      ['Kayıptan kaçınma', 'Kayıpların eşit kazançlardan güçlü hissedilmesi', 'Kahneman ve Tversky (1979)', ''],
      ['Referans noktası', 'Sonuçların kazanç ya da kayıp diye değerlendirildiği başlangıç', '', ''],
    ],
    questions: [
      ['Beklenti kuramına göre kayıplar ve aynı büyüklükteki kazançlar nasıl hissedilir?', ['Eşit', 'Kayıplar daha güçlü', 'Kazançlar daha güçlü', 'Kişiden kişiye tamamen rastgele'], 1, 'Kayıplar, aynı büyüklükteki kazançlardan daha güçlü hissedilir.'],
      ['"Paranın yüzde 90\'ını korursun" ifadesi ile "yüzde 10\'unu kaybedersin" ifadesi arasındaki fark neyle ilgilidir?', ['Çerçeveleme', 'Seçici dikkat', 'Gruplama', 'Halo etkisi'], 0, 'Aynı bilgi farklı çerçevelerle sunulduğunda kararlar değişebilir.'],
    ],
  },
  {
    id: 'psy-social-asch', topic: 'psy-social', level: 'beginner', minutes: 4, status: 'source_checked',
    title: 'Asch uyma deneyleri',
    summary: 'Grup yanılınca sen de yanılır mısın?',
    objective: 'Asch deneylerinin bulgularını ve uymayı azaltan etkenleri açıklayabilmek.',
    sources: ['asch1956'],
    sections: [
      ['Deney', 'Solomon Asch, katılımcılardan bir çizginin uzunluğunu üç seçenekle karşılaştırmalarını istedi. Gruptaki diğer kişiler aslında deneyciyle çalışan oyunculardı ve bazı denemelerde hep birlikte açıkça yanlış cevabı verdiler.'],
      ['Bulgular', 'Bu kritik denemelerde katılımcıların verdiği cevapların yaklaşık üçte biri grubun yanlış cevabına uydu. Katılımcıların yaklaşık dörtte biri ise hiç uymadı; yani bireyler arasında büyük farklar vardı.'],
      ['Uymayı azaltan şey', 'Gruptan tek bir kişinin bile doğru cevabı vermesi uymayı belirgin biçimde azalttı. Sonraki çalışmalar uyma oranlarının kültüre ve döneme göre değişebildiğini de gösterdi.'],
    ],
    examples: ['Toplantıda herkes bir fikre katılırken itiraz etmekte zorlanmak'],
    cards: [
      ['Uyma (conformity)', 'Davranışı ya da yargıyı grubunkine göre değiştirmek', 'Asch (1950\'ler)', ''],
      ['Tek muhalif etkisi', 'Bir kişinin bile farklı düşünmesi uymayı azaltır', '', ''],
    ],
    questions: [
      ['Asch deneylerinde kritik denemelerde cevapların yaklaşık ne kadarı gruba uydu?', ['Neredeyse hepsi', 'Yaklaşık üçte biri', 'Hiçbiri', 'Yarısından fazlası her zaman'], 1, 'Cevapların yaklaşık üçte biri grubun yanlış cevabına uydu.'],
      ['Uymayı en belirgin şekilde azaltan etken hangisiydi?', ['Grubun büyümesi', 'Gruptan tek bir kişinin doğru cevabı vermesi', 'Soruların zorlaşması', 'Ödül verilmesi'], 1, 'Tek bir destekçinin varlığı uymayı belirgin biçimde azalttı.'],
    ],
  },
  {
    id: 'psy-social-bystander', topic: 'psy-social', level: 'intermediate', minutes: 4, status: 'source_checked',
    title: 'Seyirci etkisi',
    summary: 'Ne kadar çok kişi varsa yardım o kadar gecikebilir',
    objective: 'Seyirci etkisini ve sorumluluğun dağılmasını açıklayıp acil bir durumda ne yapılabileceğini söyleyebilmek.',
    sources: ['darley1968', 'fischer2011'],
    sections: [
      ['Deney', 'Darley ve Latané 1968\'de katılımcıları ayrı odalara yerleştirip interkomla konuşturdu. Konuşmacılardan biri nöbet geçiriyormuş gibi yaptığında, ortamda başka dinleyiciler olduğunu düşünen katılımcılar daha az ve daha geç yardım etti.'],
      ['Sorumluluğun dağılması', 'Başkaları da varken "biri mutlaka yardım eder" düşüncesi kişisel sorumluluğu azaltır.'],
      ['Meta-analiz ne diyor?', 'Fischer ve arkadaşlarının 2011 meta-analizi seyirci etkisinin genel olarak var olduğunu, ancak durum açıkça tehlikeli olduğunda zayıfladığını buldu. Acil bir durumda belirli bir kişiyi işaret edip ("Mavi montlu, 112\'yi arar mısın?") görev vermek sorumluluğun dağılmasını azaltır.'],
    ],
    examples: ['Kalabalık bir sokakta yere düşen birine kimsenin yaklaşmaması'],
    cards: [
      ['Seyirci etkisi', 'Başkaları varken yardım etme olasılığının düşmesi', 'Darley ve Latané (1968)', ''],
      ['Sorumluluğun dağılması', '"Biri nasılsa yardım eder" düşüncesi', '', ''],
    ],
    questions: [
      ['Fischer ve ark. (2011) meta-analizine göre seyirci etkisi hangi durumda zayıflar?', ['Durum açıkça tehlikeli olduğunda', 'Seyirci sayısı arttığında', 'Gece olduğunda', 'Hiçbir durumda'], 0, 'Açıkça tehlikeli acil durumlarda seyirci etkisi zayıflar.'],
      ['Acil bir durumda sorumluluğun dağılmasını azaltmak için ne yapılabilir?', ['Genel olarak "Biri yardım etsin!" diye bağırmak', 'Belirli bir kişiyi işaret edip görev vermek', 'Beklemek', 'Fotoğraf çekmek'], 1, 'Belirli bir kişiye görev vermek sorumluluğu netleştirir.'],
    ],
  },
  {
    id: 'psy-cog-memory', topic: 'psy-cognitive', level: 'intermediate', minutes: 4, status: 'source_checked',
    title: 'Hafıza kayıt cihazı değildir',
    summary: 'Bir soru, hatırladığımızı nasıl değiştirir?',
    objective: 'Hafızanın yeniden kurulduğunu ve soruların ifade biçiminin hatırlamayı etkileyebileceğini açıklayabilmek.',
    sources: ['loftus1974'],
    sections: [
      ['Deney', 'Loftus ve Palmer 1974\'te katılımcılara trafik kazası videoları izletti. Ardından "Arabalar birbirine çarptığında (hit) ne hızla gidiyordu?" sorusunu, bazı gruplarda "çarpıp parçalandığında (smashed)" gibi daha güçlü fiillerle sordu.'],
      ['Bulgular', 'Daha güçlü fiil duyanlar daha yüksek hız tahmin etti. Bir hafta sonra "smashed" grubundakiler, videoda olmamasına rağmen kırık cam gördüklerini daha sık bildirdi.'],
      ['Ne öğreniyoruz?', 'Hatırlama, kaydı oynatmak gibi değil, eldeki ipuçlarıyla olayı yeniden kurmak gibidir. Bu yüzden tanık ifadeleri alınırken yönlendirici sorulardan kaçınmak önemlidir.'],
    ],
    examples: ['"Kırmızı arabayı gördün mü?" yerine "Ne gördün?" diye sormak'],
    cards: [
      ['Yeniden kurma', 'Hatırlarken olayın ipuçlarıyla yeniden oluşturulması', '', ''],
      ['Yönlendirici soru', 'Cevabı belli yöne iten soru', 'Loftus ve Palmer (1974)', ''],
    ],
    questions: [
      ['Loftus ve Palmer deneyinde "smashed" fiilini duyanlar ne yaptı?', ['Daha düşük hız tahmin etti', 'Daha yüksek hız tahmin etti', 'Soruyu cevaplamadı', 'Hiç fark yoktu'], 1, 'Daha güçlü fiil, daha yüksek hız tahminlerine yol açtı.'],
      ['Bu deneye göre hafıza, olayların değişmeyen bir kaydıdır.', ['Doğru', 'Yanlış'], 1, 'Sonradan verilen bilgi hatırlananı değiştirebilir; hafıza yeniden kurulur.'],
    ],
  },
  {
    id: 'psy-research-corr', topic: 'psy-research', level: 'beginner', minutes: 3, status: 'source_checked',
    title: 'Korelasyon nedensellik değildir',
    summary: 'Çikolata ve Nobel ödülleri üzerine',
    objective: 'İki değişken arasındaki ilişkinin neden-sonuç anlamına gelmediğini örnekle açıklayabilmek.',
    sources: ['messerli2012'],
    sections: [
      ['Korelasyon', 'İki değişkenin birlikte artması ya da azalması korelasyondur. Bu, birinin diğerine yol açtığını tek başına göstermez.'],
      ['Çikolata örneği', 'Kardiyolog Franz Messerli 2012\'de New England Journal of Medicine\'de ülkelerin kişi başı çikolata tüketimi ile nüfusa oranla Nobel ödülü sayısı arasında güçlü bir korelasyon olduğunu gösteren kısa bir yazı yayımladı. Bu ilişki, çikolatanın insanları ödül kazandırdığı anlamına gelmez: örneğin ülkelerin zenginliği her iki değişkeni de etkileyebilir.'],
      ['Üçüncü değişken', 'İki değişkeni birlikte etkileyen gizli etkene "karıştırıcı değişken" denir. Nedenselliği test etmenin güçlü yollarından biri, katılımcıların gruplara rastgele atandığı kontrollü deneylerdir.'],
    ],
    examples: ['Dondurma satışları ve boğulma vakaları yazın birlikte artar; ortak etken sıcak havadır.'],
    cards: [
      ['Korelasyon', 'İki değişkenin birlikte değişmesi', 'Neden-sonuç kanıtı değildir', ''],
      ['Karıştırıcı değişken', 'İki değişkeni birden etkileyen üçüncü etken', '', ''],
      ['Rastgele atama', 'Katılımcıları gruplara şansla dağıtmak', 'Nedensellik testinin temeli', ''],
    ],
    questions: [
      ['Dondurma satışları ile boğulma vakalarının birlikte artmasının en olası açıklaması nedir?', ['Dondurma boğulmaya yol açar', 'Boğulmalar dondurma satışını artırır', 'Sıcak hava ikisini de artırır', 'Tamamen tesadüftür, açıklaması olamaz'], 2, 'Sıcak hava hem dondurma tüketimini hem de yüzmeyi artıran ortak bir etkendir.'],
      ['Güçlü bir korelasyon, nedenselliği tek başına kanıtlar.', ['Doğru', 'Yanlış'], 1, 'Korelasyon, karıştırıcı değişkenler ya da tesadüf nedeniyle de ortaya çıkabilir.'],
    ],
  },
  {
    id: 'psy-research-styles', topic: 'psy-research', level: 'intermediate', minutes: 3, status: 'source_checked',
    title: 'Öğrenme stilleri miti',
    summary: '"Ben görsel öğreniciyim" fikri neden zayıf?',
    objective: 'Öğrenme stilleri iddiasının neyi öne sürdüğünü ve kanıtın neden yetersiz bulunduğunu açıklayabilmek.',
    sources: ['pashler2008'],
    sections: [
      ['İddia', 'Yaygın bir inanca göre insanlar görsel, işitsel ya da kinestetik gibi stillere ayrılır ve eğitim kişinin stiline uygun verilirse daha iyi öğrenir. Buna "eşleştirme hipotezi" denir.'],
      ['Kanıt', 'Pashler, McDaniel, Rohrer ve Bjork 2008\'de konuyu gözden geçirdi. Eşleştirme hipotezini düzgün test edecek deney tasarımlarının çok az olduğunu ve bu tasarımlarla yapılan çalışmaların hipotezi desteklemediğini bildirdiler.'],
      ['Ne yapmalı?', 'İnsanların tercihleri olabilir, ancak tercih ile öğrenme başarısı aynı şey değildir. İçeriğe uygun gösterim (haritayı görsel, telaffuzu işitsel çalışmak) ve kendini sınama gibi yöntemler daha sağlam bir temel sunar.'],
    ],
    examples: ['Telaffuzu yazılı metinden değil, sesten çalışmak — kişinin "stili" yüzünden değil, içeriğin doğası gereği'],
    cards: [
      ['Eşleştirme hipotezi', 'Öğretim kişinin stiline uyarsa öğrenme artar iddiası', 'Pashler ve ark. (2008): yeterli kanıt yok', ''],
      ['Tercih ≠ başarı', 'Sevdiğin yöntem en etkili yöntem olmayabilir', '', ''],
    ],
    questions: [
      ['Pashler ve ark. (2008) eşleştirme hipotezi hakkında ne sonucuna vardı?', ['Güçlü biçimde desteklendi', 'Uygun tasarımlı çalışmalar onu desteklemiyor', 'Yalnızca çocuklarda geçerli', 'Hiç incelenmemiş'], 1, 'Uygun deney tasarımıyla yapılan az sayıdaki çalışma hipotezi desteklemedi.'],
      ['Haritaları görsel çalışmak neden mantıklıdır?', ['Herkes görsel öğrenici olduğu için', 'İçeriğin kendisi mekânsal olduğu için', 'Kanıtlanmış öğrenme stili olduğu için', 'Daha kısa sürdüğü için'], 1, 'Gösterim, kişinin stiline değil içeriğin doğasına uygun seçilmelidir.'],
    ],
  },
];
