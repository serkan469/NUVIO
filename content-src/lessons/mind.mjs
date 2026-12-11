/**
 * Zihin ve Zekâ Gelişimi — pilot dersler.
 * Bu dersler belirli becerileri tanıtır ve çalıştırır; IQ artışı ya da "zekâ puanı" vaadi içermez.
 * Durum (status) ve kaynak kuralları için bkz. docs/ICERIK_DOGRULAMA.md.
 */
export default [
  {
    id: 'mind-logic-1', topic: 'mind-logic', level: 'beginner', minutes: 3, status: 'draft',
    title: 'Tümdengelim ve tümevarım',
    summary: 'Kesin sonuç ile olası sonuç arasındaki fark',
    objective: 'Bir akıl yürütmenin tümdengelim mi tümevarım mı olduğunu ayırt edebilmek.',
    sources: ['sep-logical-consequence'],
    sections: [
      ['Tümdengelim', 'Genel öncüllerden belirli bir sonuca gidilir. Öncüller doğruysa ve yapı geçerliyse sonuç zorunlu olarak doğrudur. "Bütün insanlar ölümlüdür. Sokrates bir insandır. O hâlde Sokrates ölümlüdür."'],
      ['Tümevarım', 'Tek tek gözlemlerden genel bir sonuca gidilir. Sonuç olasıdır, kesin değildir: yeni bir gözlem onu çürütebilir. "Gördüğüm bütün kuğular beyazdı, o hâlde bütün kuğular beyazdır" çıkarımı, siyah kuğular görülünce yanlışlanmıştır.'],
      ['Neden önemli?', 'Günlük hayattaki çıkarımların çoğu tümevarımdır. Bir sonucun ne kadar güçlü olduğunu sorgulamak için önce hangi tür akıl yürütmeyle elde edildiğini bilmek gerekir.'],
    ],
    examples: ['Tümdengelim: "Tüm üyeler giriş kartı taşır. Ayşe üyedir. Ayşe giriş kartı taşır."', 'Tümevarım: "Bu kafe son on ziyaretimde de kalabalıktı; yarın da kalabalık olacak."'],
    cards: [
      ['Tümdengelim', 'Genelden özele; sonuç zorunlu', 'Öncüller doğru ve yapı geçerliyse sonuç da doğrudur', ''],
      ['Tümevarım', 'Gözlemlerden genele; sonuç olası', 'Yeni bir gözlem sonucu çürütebilir', ''],
      ['Öncül', 'Sonucu desteklemek için öne sürülen önerme', '', ''],
    ],
    questions: [
      ['"Son beş yıldır her mart ayında yağmur yağdı, bu mart da yağacak." Bu hangi tür akıl yürütmedir?', ['Tümdengelim', 'Tümevarım', 'Safsata', 'Tanım'], 1, 'Geçmiş gözlemlerden geleceğe dair genel ve olası bir sonuç çıkarılıyor.'],
      ['Tümevarımla ulaşılan bir sonuç, öncüller doğru olsa bile yanlış çıkabilir.', ['Doğru', 'Yanlış'], 0, 'Tümevarımın sonucu olasıdır; tek bir karşı örnek onu yanlışlayabilir.'],
    ],
  },
  {
    id: 'mind-logic-2', topic: 'mind-logic', level: 'intermediate', minutes: 4, status: 'draft',
    title: 'Modus ponens, modus tollens ve iki tuzak',
    summary: '"Eğer … ise" cümleleriyle doğru çıkarım',
    objective: 'Koşullu önermelerden geçerli ve geçersiz çıkarımları ayırabilmek.',
    sources: ['sep-logical-consequence'],
    sections: [
      ['İki geçerli kalıp', 'Modus ponens: "P ise Q. P. O hâlde Q." Modus tollens: "P ise Q. Q değil. O hâlde P değil." Örnek: "Yağmur yağarsa yol ıslanır. Yol ıslak değil. O hâlde yağmur yağmadı."'],
      ['Sonucu doğrulama tuzağı', '"P ise Q. Q. O hâlde P." geçersizdir. Yol ıslaksa yağmur yağmış olmak zorunda değildir; belediye yolu yıkamış olabilir.'],
      ['Öncülü reddetme tuzağı', '"P ise Q. P değil. O hâlde Q değil." de geçersizdir. Yağmur yağmadı diye yolun kuru olduğu sonucu çıkmaz.'],
    ],
    examples: ['"Şifre doğruysa ekran açılır. Ekran açılmadı. O hâlde şifre yanlıştı." → modus tollens (geçerli)', '"Ateşi varsa hastadır. Hasta. O hâlde ateşi var." → sonucu doğrulama (geçersiz)'],
    cards: [
      ['Modus ponens', 'P ise Q; P; o hâlde Q', 'Geçerli', ''],
      ['Modus tollens', 'P ise Q; Q değil; o hâlde P değil', 'Geçerli', ''],
      ['Sonucu doğrulama', 'P ise Q; Q; o hâlde P', 'Geçersiz çıkarım', ''],
      ['Öncülü reddetme', 'P ise Q; P değil; o hâlde Q değil', 'Geçersiz çıkarım', ''],
    ],
    questions: [
      ['"Alarm kuruluysa sabah çalar. Alarm çaldı. O hâlde alarm kuruluydu." Bu çıkarım hangisidir?', ['Modus ponens', 'Modus tollens', 'Sonucu doğrulama', 'Öncülü reddetme'], 2, 'Sonuç (alarm çaldı) doğrulanarak öncül çıkarılıyor; başka bir neden de alarmı çaldırmış olabilir.'],
      ['Hangisi geçerli bir çıkarımdır?', ['P ise Q; Q; o hâlde P', 'P ise Q; P değil; o hâlde Q değil', 'P ise Q; Q değil; o hâlde P değil', 'P ise Q; o hâlde Q ise P'], 2, 'Modus tollens geçerlidir: sonuç yanlışsa öncül de yanlış olmalıdır.'],
    ],
  },
  {
    id: 'mind-memory-1', topic: 'mind-memory', level: 'beginner', minutes: 3, status: 'source_checked',
    title: 'Gruplama: aklında daha çoğunu tut',
    summary: 'Kısa süreli belleğin sınırı ve "chunk" fikri',
    objective: 'Kısa süreli belleğin sınırlı olduğunu ve bilgiyi anlamlı gruplara ayırmanın nasıl yardımcı olduğunu açıklayabilmek.',
    sources: ['miller1956', 'cowan2001'],
    sections: [
      ['Sınırlı bir alan', 'George Miller 1956\'daki ünlü makalesinde, insanların aynı anda akılda tutabildiği öğe sayısının yedi civarında (artı eksi iki) olduğunu öne sürdü. Nelson Cowan 2001\'deki gözden geçirmesinde, tekrar etme gibi stratejiler engellendiğinde bu sınırın daha çok dört öbek civarında olduğunu savundu.'],
      ['Öbek (chunk) nedir?', 'Öbek, tek bir birim gibi hatırlanan anlamlı bir gruptur. "1-9-2-3" dört rakamdır; Cumhuriyet\'in kuruluş yılını bilen biri için tek bir öbek olan "1923"tür.'],
      ['Nasıl kullanılır?', 'Uzun bir diziyi anlamlı ya da düzenli parçalara ayır: telefon numaralarını 3-3-2-2 gibi gruplamak, yeni kelimeleri konularına göre toplamak bu yüzden işe yarar.'],
    ],
    examples: ['05321234567 → 0532 123 45 67', 'THYPTTTRT → THY · PTT · TRT'],
    cards: [
      ['Öbek (chunk)', 'Tek birim gibi hatırlanan anlamlı grup', '', ''],
      ['Miller (1956)', 'Yaklaşık 7 ± 2 öğe', 'Kısa süreli bellek kapasitesi üzerine klasik makale', ''],
      ['Cowan (2001)', 'Yaklaşık 4 öbek', 'Tekrar stratejileri engellendiğinde ölçülen sınır', ''],
    ],
    questions: [
      ['Bir telefon numarasını 0532 123 45 67 biçiminde yazmak hangi tekniğe örnektir?', ['Gruplama', 'Hafıza sarayı', 'Aralıklı tekrar', 'Seçici dikkat'], 0, 'Rakamlar daha az sayıda anlamlı öbeğe ayrılıyor.'],
      ['Cowan\'ın 2001 gözden geçirmesine göre kısa süreli bellek sınırı yaklaşık kaç öbektir?', ['2', '4', '9', '12'], 1, 'Cowan, tekrar gibi stratejiler engellendiğinde sınırın dört öbek civarında olduğunu savunur.'],
    ],
  },
  {
    id: 'mind-memory-2', topic: 'mind-memory', level: 'intermediate', minutes: 4, status: 'source_checked',
    title: 'Hafıza sarayı (loci yöntemi)',
    summary: 'Bilgiyi tanıdık bir yolun durakları üzerine yerleştirmek',
    objective: 'Loci yöntemini kısa bir liste üzerinde uygulayabilmek.',
    sources: ['dresler2017'],
    sections: [
      ['Yöntem', 'İyi bildiğin bir yer seç: evin ya da okula giden yol. Üzerinde sıralı duraklar belirle (kapı, ayakkabılık, mutfak…). Hatırlanacak her öğeyi abartılı ve canlı bir imgeyle bir durağa yerleştir. Hatırlarken zihninde aynı yolu yürü.'],
      ['Neden işe yarar?', 'Yöntem, mekânsal hafızayı ve görsel imgeleri kullanarak soyut bir listeye düzen ve ipucu kazandırır. Sıra, yolun sırasından gelir.'],
      ['Araştırma ne diyor?', 'Dresler ve arkadaşlarının 2017\'de Neuron\'da yayımlanan çalışmasında, daha önce yöntemi bilmeyen katılımcılar birkaç haftalık düzenli loci antrenmanından sonra kelime listelerini belirgin biçimde daha iyi hatırladı. Bu, belirli bir hatırlama becerisinin geliştiğini gösterir; genel zekânın arttığını göstermez.'],
    ],
    examples: ['Market listesi: kapıda dev bir süt şişesi, ayakkabılıkta yumurtadan yapılmış ayakkabılar, mutfak tezgâhında dans eden ekmek'],
    cards: [
      ['Loci yöntemi', 'Öğeleri tanıdık bir yolun duraklarına yerleştirmek', 'Diğer adı: hafıza sarayı', ''],
      ['Durak', 'Yol üzerindeki sabit, sıralı konum', 'Her durağa bir öğe', ''],
      ['Canlı imge', 'Abartılı, hareketli, duyusal ayrıntılı görüntü', 'Hatırlamayı kolaylaştırır', ''],
    ],
    questions: [
      ['Loci yönteminde listedeki sıra nereden gelir?', ['Öğelerin alfabetik sırasından', 'Seçilen yolun durak sırasından', 'Öğelerin önemine göre', 'Rastgele'], 1, 'Durakların sırası, hatırlanan öğelerin sırasını belirler.'],
      ['Dresler ve ark. (2017) çalışması loci antrenmanının genel zekâyı (IQ) artırdığını göstermiştir.', ['Doğru', 'Yanlış'], 1, 'Çalışma, kelime listesi hatırlama performansındaki artışı inceler; genel zekâ artışı iddiası içermez.'],
    ],
  },
  {
    id: 'mind-attention-1', topic: 'mind-attention', level: 'beginner', minutes: 4, status: 'source_checked',
    title: 'Seçici dikkat ve dikkat körlüğü',
    summary: 'Gürültülü bir odada adını duymak, ortadaki gorili görmemek',
    objective: 'Dikkatin seçici olduğunu ve odak dışındaki belirgin olayların bile gözden kaçabileceğini açıklayabilmek.',
    sources: ['cherry1953', 'simons1999'],
    sections: [
      ['Kokteyl partisi etkisi', 'Colin Cherry 1953\'te katılımcılara iki kulaklarına farklı konuşmalar dinletti ve yalnızca birini takip etmelerini istedi. Takip edilmeyen konuşmanın içeriğinden çok az şey hatırlandı. Kalabalıkta tek bir konuşmaya odaklanabilmemiz bu seçiciliğin sonucudur.'],
      ['Görünmeyen goril', 'Simons ve Chabris\'in 1999 deneyinde izleyiciler bir videoda pasları saydı. Bu sırada sahneden goril kostümlü biri geçti. İzleyicilerin yaklaşık yarısı gorili fark etmedi. Bu olguya dikkat körlüğü (inattentional blindness) denir.'],
      ['Günlük hayatta', 'Telefonla meşgulken yürümek ya da araç kullanmak, gözünün önündeki önemli bir olayı kaçırma riskini artırır. "Baktım ama görmedim" deneyimi çoğu zaman dikkatin başka yerde olmasından kaynaklanır.'],
    ],
    examples: ['Kalabalık bir kafede yalnızca masandakini dinleyebilmek', 'Sınavda bir kelimeyi defalarca okuyup yazım hatasını görmemek'],
    cards: [
      ['Seçici dikkat', 'Bir uyarana odaklanıp diğerlerini filtrelemek', 'Cherry (1953)', ''],
      ['Dikkat körlüğü', 'Odak dışındaki belirgin bir olayı fark etmemek', 'Simons ve Chabris (1999)', ''],
    ],
    questions: [
      ['Simons ve Chabris\'in deneyinde izleyicilerin yaklaşık ne kadarı gorili fark etmedi?', ['Neredeyse hiçbiri', 'Yaklaşık yarısı', 'Neredeyse hepsi', 'Sadece çocuklar'], 1, 'İzleyicilerin yaklaşık yarısı paslara odaklandığı için gorili görmedi.'],
      ['Dikkat körlüğü en iyi hangi durumla açıklanır?', ['Görme bozukluğu', 'Dikkatin başka bir göreve odaklanmış olması', 'Hafıza kaybı', 'Yorgunluk olmadan da her şeyi görme'], 1, 'Gözler sağlıklıyken bile dikkat başka bir göreve verildiğinde belirgin olaylar kaçırılabilir.'],
    ],
  },
  {
    id: 'mind-attention-2', topic: 'mind-attention', level: 'intermediate', minutes: 3, status: 'source_checked',
    title: 'Görev değiştirmenin bedeli',
    summary: 'Aynı anda iki iş aslında hızlı geçiş demektir',
    objective: 'İşler arasında sık geçiş yapmanın zaman maliyetini açıklayıp odak blokları planlayabilmek.',
    sources: ['rubinstein2001'],
    sections: [
      ['Çoklu görev mi, geçiş mi?', 'Dikkat gerektiren iki işi "aynı anda" yaptığımızı düşündüğümüzde çoğu zaman aralarında hızla geçiş yaparız. Her geçişte zihin, kuralları ve hedefi yeniden kurmak zorundadır.'],
      ['Araştırma', 'Rubinstein, Meyer ve Evans 2001\'de görevler arasında geçiş yapan katılımcıların, aynı görevi sürdürenlere göre daha yavaş yanıt verdiğini ölçtü. Bu geçiş maliyeti, görevler karmaşıklaştıkça artıyordu.'],
      ['Odak bloğu', 'Benzer işleri bir araya topla, bildirimleri belirli bir süre kapat ve bir işi bitirince diğerine geç. Böylece geçiş sayısı azalır.'],
    ],
    examples: ['E-postalara gün içinde sürekli bakmak yerine günde iki kez topluca yanıt vermek'],
    cards: [
      ['Geçiş maliyeti', 'Görev değiştirirken kaybedilen zaman', 'Karmaşık görevlerde artar', ''],
      ['Odak bloğu', 'Tek işe ayrılmış, kesintisiz zaman dilimi', '', ''],
    ],
    questions: [
      ['Rubinstein ve arkadaşlarına göre görev değiştirme maliyeti hangi durumda artar?', ['Görevler basitleştikçe', 'Görevler karmaşıklaştıkça', 'Müzik dinlerken', 'Hiçbir zaman değişmez'], 1, 'Karmaşık görevlerde kuralları yeniden kurmak daha uzun sürer.'],
      ['Dikkat gerektiren iki işi aynı anda yapmak çoğu zaman aralarında hızlı geçiş yapmak demektir.', ['Doğru', 'Yanlış'], 0, 'Zihin bu işler arasında dönüşümlü olarak geçiş yapar ve her geçişin bir maliyeti vardır.'],
    ],
  },
  {
    id: 'mind-problem-1', topic: 'mind-problem', level: 'beginner', minutes: 4, status: 'draft',
    title: 'Pólya\'nın dört adımı',
    summary: 'Anla, planla, uygula, geriye bak',
    objective: 'Bir problemi dört adımlık bir yapıyla ele alabilmek.',
    sources: ['polya1945'],
    sections: [
      ['1. Problemi anla', 'Ne isteniyor? Elimde hangi veriler var? Bilinmeyen ne? Problemi kendi cümlelerinle yeniden yaz; gerekiyorsa bir şekil çiz.'],
      ['2. Plan yap', 'Daha önce benzer bir problem çözdün mü? Problemi daha küçük parçalara bölebilir misin? Daha basit bir versiyonunu çözmek yol gösterebilir.'],
      ['3. Planı uygula', 'Adımları sırayla uygula ve her adımın doğru olduğunu kontrol et. Plan işlemezse ikinci adıma dön.'],
      ['4. Geriye bak', 'Sonuç mantıklı mı? Başka bir yolla da bulunabilir mi? Bu çözümden başka problemlerde ne kullanabilirsin? Matematikçi George Pólya bu dört adımı 1945 tarihli "How to Solve It" kitabında anlatır.'],
    ],
    examples: ['Ev taşıma: neler taşınacak (anla) → oda oda kutulama ve tarih (planla) → kutulama (uygula) → bir dahakine neyi farklı yaparım (geriye bak)'],
    cards: [
      ['Pólya\'nın 1. adımı', 'Problemi anla', 'Veri, bilinmeyen ve koşul', ''],
      ['Pólya\'nın 4. adımı', 'Geriye bak', 'Sonucu kontrol et, yöntemi genelleştir', ''],
      ['Parçalara bölme', 'Büyük problemi küçük alt problemlere ayırmak', '', ''],
    ],
    questions: [
      ['Pólya\'ya göre çözümden sonra yapılması gereken adım hangisidir?', ['Problemi anlamak', 'Plan yapmak', 'Geriye bakmak', 'Yeni problem seçmek'], 2, 'Dördüncü adım "geriye bak"tır: sonucu ve yöntemi değerlendirmek.'],
      ['Plan işlemezse ne yapılır?', ['Problemi bırak', 'Plan adımına dön', 'Sonucu tahmin et', 'Veriyi değiştir'], 1, 'Uygulama başarısız olursa yeni bir plan için ikinci adıma dönülür.'],
    ],
  },
  {
    id: 'mind-learning-1', topic: 'mind-learning', level: 'beginner', minutes: 4, status: 'source_checked',
    title: 'Kendini sınamak, tekrar okumaktan güçlüdür',
    summary: 'Hatırlamaya çalışmak öğrenmenin parçasıdır',
    objective: 'Aktif hatırlama ve aralıklı tekrarın neden etkili olduğunu açıklayıp kendi çalışmana uygulayabilmek.',
    sources: ['roediger2006', 'dunlosky2013', 'cepeda2006'],
    sections: [
      ['Sınanma etkisi', 'Roediger ve Karpicke\'nin 2006 çalışmasında bir metni okuyup ardından hatırlama testi yapan öğrenciler, metni yeniden okuyanlara göre bir hafta sonra daha çok şey hatırladı. Kısa vadede (birkaç dakika sonra) ise yeniden okuma grubu biraz daha iyiydi.'],
      ['Aralıklı tekrar', 'Cepeda ve arkadaşlarının 2006 gözden geçirmesi, aynı toplam çalışma süresinin zamana yayılmasının, tek seferde toplanmasına göre daha kalıcı öğrenme sağladığını gösteren çok sayıda çalışmayı bir araya getirdi.'],
      ['Uygulama', 'Dunlosky ve arkadaşları 2013\'te öğrenme tekniklerini karşılaştırdı ve kendini sınamayı ile aralıklı çalışmayı "yüksek fayda" grubuna koydu. Nuvio\'daki kartlar ve mini testler bu iki fikre dayanır.'],
    ],
    examples: ['Bir sayfayı okuduktan sonra kitabı kapatıp ana fikirleri yazmak', 'Yeni kelimeleri bugün, yarın, 3 gün ve 1 hafta sonra tekrar etmek'],
    cards: [
      ['Sınanma etkisi', 'Hatırlamaya çalışmak kalıcılığı artırır', 'Roediger ve Karpicke (2006)', ''],
      ['Aralıklı tekrar', 'Çalışmayı zamana yaymak', 'Cepeda ve ark. (2006)', ''],
      ['Aktif hatırlama', 'Bilgiye bakmadan zihinden çağırmak', '', ''],
    ],
    questions: [
      ['Roediger ve Karpicke (2006) çalışmasında bir hafta sonra hangi grup daha çok hatırladı?', ['Metni tekrar okuyanlar', 'Hatırlama testi yapanlar', 'Hiç çalışmayanlar', 'Fark yoktu'], 1, 'Uzun vadede test yapan grup daha iyi hatırladı; kısa vadede ise tekrar okuma grubu biraz öndeydi.'],
      ['Dunlosky ve ark. (2013) hangi iki tekniği "yüksek fayda" grubuna koydu?', ['Altını çizme ve yeniden okuma', 'Kendini sınama ve aralıklı çalışma', 'Özet yazma ve müzik dinleme', 'Anahtar kelime ve imgeleme'], 1, 'Kendini sınama (practice testing) ve aralıklı çalışma (distributed practice) en yüksek faydalı bulunan tekniklerdir.'],
    ],
  },
  {
    id: 'mind-learning-2', topic: 'mind-learning', level: 'intermediate', minutes: 3, status: 'source_checked',
    title: 'Üstbiliş: ne bildiğini bilmek',
    summary: 'Kendi öğrenmeni izlemek ve yönetmek',
    objective: 'Üstbilişi tanımlayıp "biliyorum" hissinin yanıltıcı olabileceğini fark edebilmek.',
    sources: ['flavell1979', 'dunlosky2013'],
    sections: [
      ['Tanım', 'Üstbiliş (metacognition), kişinin kendi düşünme ve öğrenme süreçleri hakkındaki bilgisi ve bu süreçleri izleyip düzenlemesidir. Kavram, John Flavell\'in 1970\'lerdeki çalışmalarıyla yaygınlaştı.'],
      ['Bilme yanılsaması', 'Bir metni tekrar tekrar okumak onu tanıdık kılar ve "biliyorum" hissi verir. Oysa tanımak, hatırlamakla aynı şey değildir. Dunlosky ve ark. (2013) yeniden okuma ve altını çizmeyi "düşük fayda" grubunda değerlendirdi.'],
      ['Kendini izleme soruları', 'Kitabı kapatınca bunu anlatabilir miyim? Hangi kısımda takıldım? Sınavda bu soru gelse kaç alırdım? Bu soruların cevabı, neyi tekrar etmen gerektiğini gösterir.'],
    ],
    examples: ['Bir konuyu bir arkadaşına anlatmaya çalışınca nerede takıldığını fark etmek'],
    cards: [
      ['Üstbiliş', 'Kendi düşünme sürecini izlemek ve yönetmek', 'Flavell (1979)', ''],
      ['Bilme yanılsaması', 'Tanıdıklığı öğrenmekle karıştırmak', '', ''],
    ],
    questions: [
      ['Hangisi bir üstbiliş davranışıdır?', ['Metni beşinci kez okumak', 'Kitabı kapatıp konuyu anlatmaya çalışarak eksiklerini bulmak', 'Tüm satırların altını çizmek', 'Müzikle çalışmak'], 1, 'Kendi anlama düzeyini sınayıp eksikleri belirlemek, öğrenmeyi izlemenin bir örneğidir.'],
      ['Bir metnin tanıdık gelmesi, onu hatırlayabileceğin anlamına gelir.', ['Doğru', 'Yanlış'], 1, 'Tanıma, bilgiyi ipucu olmadan hatırlamaktan daha kolaydır; tanıdıklık yanıltıcı bir "biliyorum" hissi verebilir.'],
    ],
  },
];
