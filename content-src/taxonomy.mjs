/**
 * Kategori ve alt konu tanımları. Yeni kategori ya da alt konu eklemek için
 * yalnızca bu dosyayı düzenleyip `npm run content` çalıştırmak yeterlidir;
 * uygulama kodu kategorileri veriden okur.
 */

export const CATEGORIES = [
  { id: 'languages', title: 'Yabancı Diller', description: 'İngilizce kelime, gramer, konuşma ve telaffuz', color: '#0044FF' },
  { id: 'technology', title: 'Teknoloji', description: 'Yapay zekâ, yazılım, bilgisayar, internet ve güvenlik', color: '#141413' },
  { id: 'culture', title: 'Genel Kültür', description: 'Tarih, coğrafya, bilim, sanat ve önemli olaylar', color: '#FF4500' },
  { id: 'growth', title: 'Kişisel Gelişim', description: 'Zaman yönetimi, iletişim, alışkanlıklar ve psikoloji', color: '#1DB954' },
];

/** Alt konular (uygulamada "alt kategori") */
export const TOPICS = [
  // Yabancı diller
  { id: 'lang-english', categoryId: 'languages', title: 'İngilizce', description: 'Temel yapılar ve ilk adımlar' },
  { id: 'lang-vocabulary', categoryId: 'languages', title: 'Kelime bilgisi', description: 'Tıp, hukuk, felsefe ve edebiyat terimleri' },
  { id: 'lang-grammar', categoryId: 'languages', title: 'Gramer', description: 'Zamanlar, article kullanımı, koşul cümleleri' },
  { id: 'lang-conversation', categoryId: 'languages', title: 'Günlük konuşmalar', description: 'Selamlaşma, kafe, günlük ifadeler ve phrasal verb' },
  { id: 'lang-pronunciation', categoryId: 'languages', title: 'Telaffuz', description: 'Zor sesler ve okunmayan harfler' },
  { id: 'lang-business', categoryId: 'languages', title: 'İş İngilizcesi', description: 'Yönetim, finans, pazarlama, ofis ve kariyer' },
  // Teknoloji
  { id: 'tech-ai', categoryId: 'technology', title: 'Yapay zekâ', description: 'Makine öğrenmesi ve dil modelleri' },
  { id: 'tech-software', categoryId: 'technology', title: 'Yazılım', description: 'Programlama, web, test ve DevOps' },
  { id: 'tech-computer', categoryId: 'technology', title: 'Bilgisayar', description: 'Donanım, mimari ve dosya biçimleri' },
  { id: 'tech-internet', categoryId: 'technology', title: 'İnternet', description: 'Ağlar, protokoller, kablosuz ve bulut' },
  { id: 'tech-security', categoryId: 'technology', title: 'Siber güvenlik', description: 'Tehditler, şifreleme, gizlilik ve etik' },
  { id: 'tech-data', categoryId: 'technology', title: 'Veri ve veritabanı', description: 'SQL, veritabanı tasarımı ve analitik' },
  { id: 'tech-mis', categoryId: 'technology', title: 'Bilgi sistemleri (YBS)', description: 'Sistem türleri, strateji ve iş süreçleri' },
  // Genel kültür
  { id: 'cul-history', categoryId: 'culture', title: 'Tarih', description: 'Yazıdan Cumhuriyet\'e dönüm noktaları' },
  { id: 'cul-geography', categoryId: 'culture', title: 'Coğrafya', description: 'Kıtalar, okyanuslar ve Türkiye' },
  { id: 'cul-science', categoryId: 'culture', title: 'Bilim', description: 'Buluşlar ve temel kavramlar' },
  { id: 'cul-art', categoryId: 'culture', title: 'Sanat', description: 'Akımlar ve ustalar' },
  { id: 'cul-events', categoryId: 'culture', title: 'Önemli olaylar', description: 'Dünyayı değiştiren anlar' },
  // Kişisel gelişim
  { id: 'grw-time', categoryId: 'growth', title: 'Zaman yönetimi', description: 'Önceliklendirme ve odak teknikleri' },
  { id: 'grw-communication', categoryId: 'growth', title: 'İletişim', description: 'Dinleme ve geri bildirim' },
  { id: 'grw-habits', categoryId: 'growth', title: 'Alışkanlıklar', description: 'Alışkanlık nasıl oluşur, nasıl sürer' },
  { id: 'grw-productivity', categoryId: 'growth', title: 'Verimlilik', description: 'Daha az dağılarak daha çok iş' },
  { id: 'grw-psychology', categoryId: 'growth', title: 'Psikoloji', description: 'Zihniyet, önyargılar ve öğrenme' },
];

/**
 * Yerel uygulamaların destelerinden (android/app/src/main/assets/decks) üretilecek dersler.
 * Her deste konusu (topic) bir alt konuya eşlenir; uzun konular 10'ar terimlik derslere bölünür.
 * `level`: terim grubunun zorluk tahmini (içerik sahibinin değerlendirmesi, ölçülmüş bir değer değil).
 */
export const DECK_MAP = {
  daily: {
    EVERYDAY: ['lang-conversation', 'Günlük hayat kelimeleri', 'beginner'],
    'PHRASAL VERBS': ['lang-conversation', 'Sık kullanılan phrasal verb\'ler', 'intermediate'],
    EXPRESSIONS: ['lang-conversation', 'Günlük ifadeler', 'intermediate'],
  },
  medicine: {
    CLINICAL: ['lang-vocabulary', 'Tıp: klinik terimler', 'intermediate'],
    TREATMENT: ['lang-vocabulary', 'Tıp: tedavi', 'intermediate'],
    BODY: ['lang-vocabulary', 'Tıp: vücut', 'beginner'],
    HOSPITAL: ['lang-vocabulary', 'Tıp: hastane', 'beginner'],
  },
  law: {
    'CIVIL LAW': ['lang-vocabulary', 'Hukuk: medeni hukuk', 'intermediate'],
    PROCEDURE: ['lang-vocabulary', 'Hukuk: yargılama', 'advanced'],
    'PUBLIC LAW': ['lang-vocabulary', 'Hukuk: kamu hukuku', 'advanced'],
    'IP & TECH': ['lang-vocabulary', 'Hukuk: fikri mülkiyet ve teknoloji', 'advanced'],
  },
  philosophy: {
    BRANCHES: ['lang-vocabulary', 'Felsefe: dallar', 'intermediate'],
    REASONING: ['lang-vocabulary', 'Felsefe: akıl yürütme', 'intermediate'],
    SCHOOLS: ['lang-vocabulary', 'Felsefe: akımlar', 'advanced'],
    CONCEPTS: ['lang-vocabulary', 'Felsefe: kavramlar', 'advanced'],
  },
  literature: {
    GENRES: ['lang-vocabulary', 'Edebiyat: türler', 'beginner'],
    ELEMENTS: ['lang-vocabulary', 'Edebiyat: öğeler', 'intermediate'],
    DEVICES: ['lang-vocabulary', 'Edebiyat: söz sanatları', 'advanced'],
    PUBLISHING: ['lang-vocabulary', 'Edebiyat: yayıncılık', 'intermediate'],
  },
  business: {
    MANAGEMENT: ['lang-business', 'Yönetim', 'intermediate'],
    PROJECTS: ['lang-business', 'Proje yönetimi', 'intermediate'],
    FINANCE: ['lang-business', 'Finans', 'advanced'],
    MARKETING: ['lang-business', 'Pazarlama', 'intermediate'],
    HR: ['lang-business', 'İnsan kaynakları', 'intermediate'],
    'E-COMMERCE': ['lang-business', 'E-ticaret', 'intermediate'],
    OFFICE: ['lang-business', 'Ofis hayatı', 'beginner'],
    CAREER: ['lang-business', 'Kariyer', 'beginner'],
  },
  data: {
    DATA: ['tech-data', 'Veri kavramları', 'beginner'],
    DATABASE: ['tech-data', 'Veritabanı', 'intermediate'],
    ANALYTICS: ['tech-data', 'Analitik', 'intermediate'],
    'AI & ML': ['tech-ai', 'Yapay zekâ terimleri', 'advanced'],
  },
  software: {
    BASICS: ['tech-software', 'Programlama temelleri', 'beginner'],
    OOP: ['tech-software', 'Nesne yönelimli programlama', 'intermediate'],
    'DATA STRUCTURES': ['tech-software', 'Veri yapıları', 'intermediate'],
    WEB: ['tech-software', 'Web', 'beginner'],
    WORKFLOW: ['tech-software', 'Geliştirme akışı', 'intermediate'],
    TESTING: ['tech-software', 'Test', 'intermediate'],
    DEVOPS: ['tech-software', 'DevOps', 'advanced'],
    'UX & SECURITY': ['tech-software', 'UX ve güvenlik', 'intermediate'],
    PHRASES: ['tech-software', 'Yazılımcı ifadeleri', 'beginner'],
    'WEB & DEV': ['tech-software', 'Web geliştirme', 'intermediate'],
    PROGRAMMING: ['tech-software', 'Programlama', 'intermediate'],
    ENGINEERING: ['tech-software', 'Yazılım mühendisliği', 'advanced'],
  },
  hardware: {
    BASICS: ['tech-computer', 'Donanım temelleri', 'beginner'],
    ARCHITECTURE: ['tech-computer', 'Bilgisayar mimarisi', 'advanced'],
    FORMATS: ['tech-computer', 'Dosya biçimleri', 'intermediate'],
  },
  network: {
    NETWORKS: ['tech-internet', 'Ağ türleri', 'beginner'],
    CABLING: ['tech-internet', 'Kablolama', 'intermediate'],
    'DEVICES & MODELS': ['tech-internet', 'Ağ cihazları ve modeller', 'intermediate'],
    PROTOCOLS: ['tech-internet', 'Protokoller', 'advanced'],
    'WIRELESS & IEEE': ['tech-internet', 'Kablosuz ağlar', 'intermediate'],
    NETWORKING: ['tech-internet', 'Ağ kavramları', 'intermediate'],
    INTERNET: ['tech-internet', 'İnternet', 'beginner'],
    CLOUD: ['tech-internet', 'Bulut', 'intermediate'],
  },
  security: {
    SECURITY: ['tech-security', 'Güvenlik temelleri', 'beginner'],
    INFOSEC: ['tech-security', 'Bilgi güvenliği', 'intermediate'],
    PRIVACY: ['tech-security', 'Gizlilik', 'intermediate'],
    'LAW & ETHICS': ['tech-security', 'Hukuk ve etik', 'advanced'],
  },
  ybs: {
    FOUNDATIONS: ['tech-mis', 'YBS temelleri', 'beginner'],
    PROCESSES: ['tech-mis', 'İş süreçleri', 'intermediate'],
    'SYSTEM TYPES': ['tech-mis', 'Sistem türleri', 'intermediate'],
    DECISIONS: ['tech-mis', 'Karar verme', 'intermediate'],
    STRATEGY: ['tech-mis', 'Strateji', 'advanced'],
    TECHNOLOGY: ['tech-mis', 'Teknoloji altyapısı', 'intermediate'],
    'E-BUSINESS': ['tech-mis', 'E-iş', 'intermediate'],
    PEOPLE: ['tech-mis', 'İnsan ve organizasyon', 'beginner'],
    DEVELOPMENT: ['tech-mis', 'Sistem geliştirme', 'advanced'],
    SOCIETY: ['tech-mis', 'Toplum ve etik', 'intermediate'],
    SYSTEMS: ['tech-mis', 'Sistem kavramları', 'intermediate'],
  },
};
