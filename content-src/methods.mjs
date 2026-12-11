/**
 * Öğrenme yöntemleri kataloğu (A–K).
 *
 * Her yöntem için uygulamada gösterilenler: ad, nasıl çalıştığı, amacı, Nuvio'da nasıl uygulandığı,
 * kanıt düzeyi ve kaynakları. Kanıt düzeyleri bilerek temkinli yazıldı:
 *   strong   → birden çok deney ve gözden geçirmeyle desteklenen, farklı alanlarda tekrarlanmış etki
 *   moderate → destekleyen deneyler/meta-analizler var ama etki konuya, uygulamaya ya da yaş grubuna bağlı
 *   limited  → az sayıda ya da dolaylı kanıt; uygulamada yardımcı yöntem olarak kullanılır
 * "Şu yöntem öğrenmeyi %X artırır" gibi genel bir vaatte bulunulmaz.
 *
 * `components`: bu yöntemi uygulayan etkileşim türleri (content-src/activities.mjs → type).
 */
export const METHODS = [
  {
    id: 'retrieval', letter: 'A', title: 'Aktif hatırlama', icon: 'bulb-outline',
    how: 'Cevaba bakmadan önce bilgiyi hafızandan çağırırsın: soruyu cevaplar, boşluğu doldurur ya da önce tahmin edip sonra doğrusunu görürsün.',
    purpose: 'Bilgiyi geri çağırmak, onu yeniden okumaktan daha kalıcı bir iz bırakır.',
    application: 'Kart çevirmeden önce cevabı düşünme, boşluk doldurma, eşleştirme, sıralama ve "önce tahmin et" adımları.',
    evidence: 'strong',
    evidenceNote: 'Okuyup kendini sınayan öğrenciler, bir hafta sonra yalnızca yeniden okuyanlardan daha çok şey hatırladı. Kısa vadede (birkaç dakika sonra) yeniden okuma biraz daha iyi görünebilir. Bilmediğin bir soruyu önce tahmin etmek de, ardından doğru cevap gösterildiğinde öğrenmeye yardımcı olabilir.',
    sourceIds: ['roediger2006', 'dunlosky2013', 'richland2009'],
    components: ['recall', 'fill', 'match', 'order', 'predict', 'memory'],
  },
  {
    id: 'spaced', letter: 'B', title: 'Aralıklı tekrar', icon: 'calendar-outline',
    how: 'Aynı bilgiyi tek seferde değil, giderek uzayan aralıklarla tekrar edersin. Zor bulduğun kart daha erken, kolay bulduğun daha geç karşına çıkar.',
    purpose: 'Aynı toplam çalışma süresini zamana yaymak, tek seferde toplamaktan daha kalıcı öğrenme sağlar.',
    application: 'Kartlarım ekranındaki tekrar listesi. Her karta verdiğin "Tekrar / Zor / İyi / Kolay" cevabı bir sonraki tekrar tarihini belirler (SM-2 algoritması).',
    evidence: 'strong',
    evidenceNote: 'Çok sayıda çalışmayı bir araya getiren gözden geçirmeler, aralıklı çalışmanın toplu çalışmaya göre daha kalıcı olduğunu gösteriyor. En uygun aralık, bilginin ne kadar süre hatırlanmak istendiğine bağlıdır.',
    sourceIds: ['cepeda2006', 'dunlosky2013'],
    components: ['cards'],
  },
  {
    id: 'feynman', letter: 'C', title: 'Kendi cümlenle açıkla (Feynman)', icon: 'chatbox-ellipses-outline',
    how: 'Öğrendiğin fikri, konuyu hiç bilmeyen birine anlatır gibi kendi cümlelerinle yazarsın. Takıldığın yer, henüz anlamadığın yerdir. Sonra daha sade bir açıklamayla karşılaştırırsın.',
    purpose: 'Anlamadığın noktaları görünür kılmak ve bilgiyi kendi bildiklerine bağlamak.',
    application: 'Kısa bir açıklama yazarsın; uygulama anahtar kavramları kullanıp kullanmadığını gösterir ve sade bir örnek açıklama sunar. Yazdıkların yalnızca cihazında kalır.',
    evidence: 'moderate',
    evidenceNote: '"Feynman tekniği" popüler bir ad; araştırmalarda incelenen yakın uygulama "öz-açıklama"dır (self-explanation). Öğrencilerden okuduklarını kendilerine açıklamaları istendiğinde anlamanın arttığı bulunmuştur; etkinin büyüklüğü konuya ve açıklamanın niteliğine bağlıdır. Uygulamanın anahtar kavram denetimi yalnızca bir ipucudur, açıklamanın doğruluğunu değerlendirmez.',
    sourceIds: ['chi1994', 'dunlosky2013'],
    components: ['feynman'],
  },
  {
    id: 'story', letter: 'D', title: 'Hikâyeleştirme', icon: 'book-outline',
    how: 'Bilgi, bir olayın akışı içinde verilir: kim, nerede, ne oldu, sonra ne oldu?',
    purpose: 'Olay örgüsü bilgilere sıra ve bağlam kazandırır; hatırlamayı kolaylaştırabilir.',
    application: 'Kısa anlatılar. Kurgusal örnekler açıkça "kurgusal" diye etiketlenir; gerçek olaylar dersteki bilgilerle sınırlı tutulur.',
    evidence: 'moderate',
    evidenceNote: 'Bir meta-analiz, anlatı biçimindeki metinlerin bilgilendirici metinlere göre ortalamada daha iyi hatırlandığını ve anlaşıldığını buldu. Bu, her konunun hikâyeyle daha iyi öğrenileceği anlamına gelmez.',
    sourceIds: ['mar2021'],
    components: ['story'],
  },
  {
    id: 'analogy', letter: 'E', title: 'Analoji (benzetme)', icon: 'git-compare-outline',
    how: 'Yeni ve soyut bir fikir, zaten bildiğin bir şeye benzetilir. Ardından benzetmenin nerede bozulduğu da gösterilir.',
    purpose: 'Yeni kavramı tanıdık bir yapıya bağlayarak anlamayı hızlandırmak.',
    application: 'Her benzetmenin yanında "benzetmenin sınırı" notu yer alır; böylece benzetme yanlış bir genellemeye dönüşmez.',
    evidence: 'moderate',
    evidenceNote: 'Analojiler kavram öğrenmede ve aktarımda yararlı olabilir; ancak benzerlikler ve farklar açıkça gösterilmezse yanlış çıkarımlara da yol açabilir. Bu yüzden her benzetmeye bir sınır notu eklenir.',
    sourceIds: ['richland2015'],
    components: ['analogy'],
  },
  {
    id: 'visual', letter: 'F', title: 'Görsel ve işitsel anlatım', icon: 'git-network-outline',
    how: 'Bilgi, sözün yanında görsel bir yapıyla (zihin haritası, zaman çizelgesi, karşılaştırma tablosu) ya da sesli dinlemeyle desteklenir.',
    purpose: 'Söz ile görseli birleştirmek, ilişkileri ve sırayı tek bakışta görmeyi kolaylaştırır.',
    application: 'Zihin haritaları, zaman çizelgeleri ve İngilizce cümleleri cihazın kendi sesiyle dinleme.',
    evidence: 'moderate',
    evidenceNote: 'Söz ve uygun görselin birlikte sunulması, yalnızca sözden daha iyi öğrenmeyle ilişkilendirilmiştir. Öte yandan kişiyi "görsel" ya da "işitsel" öğrenen diye ayırıp öğretimi buna göre uyarlamanın faydasını destekleyen kanıt zayıftır; Nuvio bu yüzden herkese aynı karma anlatımı sunar.',
    sourceIds: ['mayer2003', 'pashler2008'],
    components: ['mindmap', 'timeline', 'listen'],
  },
  {
    id: 'scenario', letter: 'G', title: 'Senaryo ile öğrenme', icon: 'people-outline',
    how: 'Gerçekçi bir durumla karşılaşırsın ve ne yapacağını seçersin; her seçeneğin neden iyi ya da zayıf olduğu açıklanır.',
    purpose: 'Bilgiyi tanımaktan çıkarıp bir duruma uygulamak.',
    application: 'Psikoloji, iletişim, felsefe ve dil konularında seçimli senaryolar ve diyalog tamamlama. Bazı etik senaryolarda tek doğru cevap yoktur; bu açıkça belirtilir.',
    evidence: 'limited',
    evidenceNote: 'Senaryo temelli öğrenme eğitimde yaygın kullanılır, ancak buradaki kısa senaryoların etkisi ayrıca ölçülmedi. Faydasının önemli bir kısmı, bilgiyi geri çağırıp bir duruma uygulatmasından (aktif hatırlama) gelir.',
    sourceIds: [],
    components: ['scenario', 'dialog'],
  },
  {
    id: 'problem', letter: 'H', title: 'Problem çözme ve Sokratik soru', icon: 'help-buoy-outline',
    how: 'Hazır cevap verilmez; adım adım düşündüren sorular sorulur. Önce kendi cevabını oluşturursun, sonra gerekçeni sorgularsın.',
    purpose: 'Bilgiyi kullanarak akıl yürütmek ve kendi düşüncenin gerekçesini görmek.',
    application: 'Felsefe ve eleştirel düşünce derslerinde Sokratik sorular; mantık derslerinde çıkarım problemleri.',
    evidence: 'limited',
    evidenceNote: 'Pólya\'nın problem çözme adımları ve Sokratik sorgulama yaygın öğretim çerçeveleridir; ne kadar fayda sağladıkları konuya, soruların niteliğine ve geri bildirime bağlıdır. Bu uygulamada yardımcı yöntem olarak kullanılır.',
    sourceIds: ['polya1945'],
    components: ['socratic'],
  },
  {
    id: 'compare', letter: 'I', title: 'Karşılaştırmalı öğrenme', icon: 'swap-horizontal-outline',
    how: 'Birbirine benzeyen iki kavram ya da durum yan yana konur; benzerlikleri ve farkları tek tek görülür.',
    purpose: 'Kolayca karıştırılan kavramları ayırt etmek ve ortak yapıyı fark etmek.',
    application: 'Karşılaştırma tabloları (ör. tümdengelim / tümevarım, korelasyon / nedensellik, Present Simple / Continuous).',
    evidence: 'moderate',
    evidenceNote: 'Bir meta-analiz, örnekleri karşılaştırarak öğrenmenin örnekleri tek tek incelemeye göre ortalamada daha iyi sonuç verdiğini buldu; etki, karşılaştırmanın açıkça yönlendirildiği durumlarda daha belirgindi.',
    sourceIds: ['alfieri2013'],
    components: ['compare'],
  },
  {
    id: 'interleaved', letter: 'J', title: 'Karışık alıştırma', icon: 'shuffle-outline',
    how: 'Tek konuyu art arda çalışmak yerine, farklı konulardan sorular karışık sırayla gelir.',
    purpose: 'Hangi bilginin ya da yöntemin hangi duruma uyduğunu ayırt etmeyi öğrenmek.',
    application: '"Karışık test": çalıştığın farklı derslerden sorular tek bir testte karışık sırayla gelir.',
    evidence: 'moderate',
    evidenceNote: 'Karışık sıralı alıştırma, özellikle matematik ve kategori öğrenmede, blok halinde çalışmaya göre daha iyi sonuçlarla ilişkilendirilmiştir. Çalışırken daha zor hissettirir; bu beklenen bir durumdur. Diğer alanlarda kanıt daha sınırlıdır.',
    sourceIds: ['rohrer2007'],
    components: ['mixed'],
  },
  {
    id: 'exercise', letter: 'K', title: 'Dikkat ve hafıza egzersizi', icon: 'timer-outline',
    how: 'Kısa süreli hafıza ya da seçici dikkat gerektiren küçük, zamanlı görevler.',
    purpose: 'Dersteki kavramı (ör. öbekleme, dikkat körlüğü) kendi deneyiminle görmek.',
    application: 'Harf dizisini akılda tutma, belirli bir şekli sayma gibi kısa görevler.',
    evidence: 'limited',
    evidenceNote: 'Bu egzersizler dersteki fikri deneyimlemek içindir. "Beyin antrenmanı" türü egzersizlerin, çalışılan görevin dışındaki günlük becerileri ya da genel zekâyı geliştirdiğine dair kanıt zayıftır; Nuvio böyle bir iddiada bulunmaz.',
    sourceIds: ['simons2016'],
    components: ['attention'],
  },
];

/** Her etkileşim türünün varsayılan yöntemi (etkinlikte `method` alanıyla değiştirilebilir) */
export const COMPONENT_METHOD = Object.fromEntries(METHODS.flatMap((m) => m.components.map((c) => [c, m.id])));
