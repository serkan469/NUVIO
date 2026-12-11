# Kaynak ve lisans envanteri

Son inceleme: 2026-12-11. Bu belge, master talimatın 9. bölümündeki 18 kaynağı ve uygulamadaki ders kaynaklarını listeler.

## Nasıl incelendi, sınırlar

- Çalışma ortamının ağ izni dar. **api.openalex.org** ve **raw.githubusercontent.com** erişilebilir.
- Diğer resmî siteler ağ vekili tarafından engellendi (DNS ENOTFOUND). Bunlar: wikidata.org, wikimedia.org, tatoeba.org, commonvoice.mozilla.org, coe.int, wordnet.princeton.edu, si.edu, europeana.eu, loc.gov, crossref.org, openstax.org, nobaproject.com, apa.org, plato.stanford.edu, iep.utm.edu, open.edu, openlibrary.org.
- Bu yüzden lisanslar **yalnızca** iki yoldan doğrulandı:
  1. kaynağın kendi API yanıtından;
  2. kurumun **resmî** GitHub deposundaki LICENSE/README dosyasından.
- Doğrulanamayan her alan `UNKNOWN` / "doğrulanmadı" olarak bırakıldı. Bellekten lisans yazılmadı.
- Çevrimiçi doğrulama yapılana kadar hiçbir kaynaktan **metin, görsel ya da ses kopyalanmaz**.
- Dersler kendi cümlelerimizle yazılır; kaynaklar yalnızca atıf olarak gösterilir (`usage: reference_only`).

Lisans sınıfları: CC0 · CC-BY · CC-BY-SA · CC-BY-NC · CC-BY-ND · ALL-RIGHTS-RESERVED · MIXED (öğe bazında) · UNKNOWN.

## 18 kaynak (master talimat §9)

| # | Kaynak | Lisans sınıfı | Nasıl doğrulandı | Ticari kullanım | Türev / çeviri | API anahtarı / limit | Karar |
|---|---|---|---|---|---|---|---|
| 1 | Wikidata | UNKNOWN | Site engelli | ? | ? | ? | Kullanılmıyor. Önce resmî lisans sayfası okunmalı. |
| 2 | Wikimedia REST / Commons | MIXED (Commons'ta lisans dosya bazındadır) | Site engelli | Dosyaya göre | Dosyaya göre | ? | Kullanılmıyor. Her dosya için ayrı lisans ve atıf gerekir. |
| 3 | Tatoeba | UNKNOWN | Resmî kod deposu README'si cümle lisansını belirtmiyor; site engelli | ? | ? | ? | Kullanılmıyor |
| 4 | Mozilla Common Voice | UNKNOWN | Resmî `cv-dataset` README: veri artık Mozilla Data Collective üzerinden dağıtılıyor; lisans README'de yok | ? | ? | MDC API / SDK | Kullanılmıyor (ses özelliği yok) |
| 5 | CEFR Companion Volume (Avrupa Konseyi) | UNKNOWN | Site engelli | ? | ? | — | Yalnızca kavramsal başvuru: A1–C2 seviye adları. Metin kopyalanmadı. |
| 6 | Princeton WordNet | UNKNOWN (WordNet License; metni doğrulanmadı) | Open English WordNet LICENSE dosyası, türevinin "WordNet License" altında olduğunu söylüyor | ? | ? | — | Kullanılmıyor |
| 6b | Open English WordNet (Princeton türevi) | **CC-BY** (CC BY 4.0) | Resmî `globalwordnet/english-wordnet` LICENSE.md: "Creative Commons Attribution 4.0"; Princeton WordNet ve OEW ekibine atıf zorunlu | Evet (CC BY) | Evet, atıfla | — | **Aday.** İngilizce tanımlar için ileride kullanılabilir; şu an kullanılmıyor. |
| 7 | Smithsonian Open Access | UNKNOWN | Resmî GitHub README lisansı belirtmiyor; veri AWS Open Data'ya taşınmış | ? | ? | ? | Kullanılmıyor |
| 8 | Europeana | MIXED (beklenen; doğrulanmadı) | Resmî API README'sinde lisans bilgisi yok | ? | ? | API anahtarı gerekir (doğrulanmadı) | Kullanılmıyor |
| 9 | Library of Congress | UNKNOWN | Site engelli | ? | ? | ? | Kullanılmıyor |
| 10 | **OpenAlex** | **CC0** | `https://api.openalex.org/` kök yanıtı: "Free, open data … (CC0)" | Evet | Evet | Anahtarsız çağrılar şu an çalışıyor. Ücretsiz anahtar, kullanıcının e-postasıyla alınır; fiyatlandırma sayfası var (okunmadı). | **Onaylı:** yalnızca künye doğrulama (DOI → başlık, yıl). `scripts/verify-sources.mjs` |
| 11 | Crossref | UNKNOWN | api.crossref.org engelli | ? | ? | ? | Kullanılmıyor. DOI doğrulaması OpenAlex ile yapılıyor. |
| 12 | OpenStax Psychology 2e | **CC-BY-NC-SA** (CC BY-NC-SA 4.0) — resmî kaynak deposuna göre | Resmî `openstax/osbooks-psychology` LICENSE dosyası. Kitabın web sayfası engelli olduğu için kitap metninin lisansı ayrıca doğrulanmadı. | **Hayır** (NC) | ShareAlike koşuluyla | — | **Yalnızca referans.** NC ve SA koşulları ücretli/kapalı bir uygulamayla uyumsuz olabilir; metin kopyalanmaz. |
| 13 | Noba Project | UNKNOWN | Site engelli | ? | ? | ? | Kullanılmıyor |
| 14 | APA Dictionary of Psychology | UNKNOWN (büyük olasılıkla tüm hakları saklı; doğrulanmadı) | Site engelli | ? | ? | ? | Kullanılmıyor. Tanım kopyalanmaz. |
| 15 | Stanford Encyclopedia of Philosophy | UNKNOWN | Site engelli | ? | ? | — | **Yalnızca referans:** felsefe derslerinde madde adıyla atıf; metin kopyalanmadı. |
| 16 | Internet Encyclopedia of Philosophy | UNKNOWN | Site engelli | ? | ? | — | Kullanılmıyor |
| 17 | OpenLearn (Open University) | UNKNOWN | Site engelli | ? | ? | ? | Kullanılmıyor |
| 18 | Open Library | UNKNOWN | Resmî depoya API ile erişilemedi; site engelli | ? | ? | ? | Kullanılmıyor |

### Özet karar

- **Uygulamada lisans açısından kullanılmasına onay verilen:**
  - **OpenAlex** (CC0). Yalnızca künye doğrulama verisi için kullanılıyor; uygulamaya içerik aktarılmıyor.
- **Aday (henüz kullanılmıyor):**
  - **Open English WordNet** (CC BY 4.0). Atıf koşuluyla.
- **Yalnızca referans:**
  - OpenStax Psychology 2e (NC-SA)
  - Stanford Encyclopedia of Philosophy (lisans bilinmiyor)
  - CEFR (kavram adları)
  - Dersin altındaki bütün akademik makaleler: atıf yapılır, metin kopyalanmaz.
- **Kullanılmayan:** diğer bütün kaynaklar. Lisansları çevrimiçi okunmadan veri aktarılmayacak.

### Sonraki adım (kullanıcı ya da editör)

1. Engelli sitelerin lisans/Terms sayfalarını bir tarayıcıdan okuyun ve bu tabloyu güncelleyin.
2. Çevrimdışı çalışan uygulamanın ihtiyacına en uygun 2–3 açık kaynakla başlayın. Öneriler:
   - dil için Open English WordNet;
   - genel kültür için Wikidata (CC0 doğrulanırsa);
   - telaffuz için Common Voice (lisansı doğrulanırsa).

## Uygulamadaki ders kaynakları (`content-src/sources.mjs`)

- Bunlar akademik makale ve kitaplardır; hepsi **yalnızca atıf** olarak kullanılır.
- DOI'li kayıtların başlık ve yılı `npm run content:verify-sources` ile OpenAlex'ten denetlenir. Sonuç `content-src/source-checks.json` dosyasına yazılır.
- Lisans sütunu yayınevinin hakkını değil, **bizim kullanım iznimizi** gösterir. Doğrulanmadıysa UNKNOWN yazar.

Not: Akademik makalelerde `ALL-RIGHTS-RESERVED`, açık bir lisans kanıtı bulunmadığı için telif hakkının saklı olduğunun varsayıldığını gösterir. Her makalenin lisansı tek tek doğrulanmadı.

| Kimlik | Künye | Lisans | Denetim |
|---|---|---|---|
| miller1956 | Miller, G. A. (1956). The magical number seven, plus or minus two: Some limits on our capacity for processing information. doi:10.1037/h0043158 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| cowan2001 | Cowan, N. (2001). The magical number 4 in short-term memory: A reconsideration of mental storage capacity. doi:10.1017/S0140525X01003922 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| dresler2017 | Dresler, M. ve ark. (2017). Mnemonic training reshapes brain networks to support superior memory. doi:10.1016/j.neuron.2017.02.003 | UNKNOWN | ✓ OpenAlex ile doğrulandı |
| roediger2006 | Roediger, H. L. & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. doi:10.1111/j.1467-9280.2006.01693.x | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| cepeda2006 | Cepeda, N. J. ve ark. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. doi:10.1037/0033-2909.132.3.354 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| dunlosky2013 | Dunlosky, J. ve ark. (2013). Improving students' learning with effective learning techniques. doi:10.1177/1529100612453266 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| flavell1979 | Flavell, J. H. (1979). Metacognition and cognitive monitoring: A new area of cognitive–developmental inquiry. doi:10.1037/0003-066X.34.10.906 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| murre2015 | Murre, J. M. J. & Dros, J. (2015). Replication and analysis of Ebbinghaus’ forgetting curve. doi:10.1371/journal.pone.0120644 | UNKNOWN | ✓ OpenAlex ile doğrulandı |
| cherry1953 | Cherry, E. C. (1953). Some experiments on the recognition of speech, with one and with two ears. doi:10.1121/1.1907229 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| simons1999 | Simons, D. J. & Chabris, C. F. (1999). Gorillas in our midst: Sustained inattentional blindness for dynamic events. doi:10.1068/p281059 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| rubinstein2001 | Rubinstein, J. S., Meyer, D. E. & Evans, J. E. (2001). Executive control of cognitive processes in task switching. doi:10.1037/0096-1523.27.4.763 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| polya1945 | Pólya, G. (1945). How to Solve It: A New Aspect of Mathematical Method | ALL-RIGHTS-RESERVED | — DOI yok, otomatik denetlenemez |
| wason1960 | Wason, P. C. (1960). On the failure to eliminate hypotheses in a conceptual task. doi:10.1080/17470216008416717 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| tversky1974 | Tversky, A. & Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. doi:10.1126/science.185.4157.1124 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| kahneman1979 | Kahneman, D. & Tversky, A. (1979). Prospect theory: An analysis of decision under risk. doi:10.2307/1914185 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| thorndike1920 | Thorndike, E. L. (1920). A constant error in psychological ratings. doi:10.1037/h0071663 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| nisbett1977 | Nisbett, R. E. & Wilson, T. D. (1977). The halo effect: Evidence for unconscious alteration of judgments. doi:10.1037/0022-3514.35.4.250 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| asch1956 | Asch, S. E. (1956). Studies of independence and conformity: I. A minority of one against a unanimous majority. doi:10.1037/h0093718 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| darley1968 | Darley, J. M. & Latané, B. (1968). Bystander intervention in emergencies: Diffusion of responsibility. doi:10.1037/h0025589 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| fischer2011 | Fischer, P. ve ark. (2011). The bystander-effect: A meta-analytic review on bystander intervention in dangerous and non-dangerous emergencies. doi:10.1037/a0023304 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| pashler2008 | Pashler, H., McDaniel, M., Rohrer, D. & Bjork, R. (2008). Learning styles: Concepts and evidence. doi:10.1111/j.1539-6053.2009.01038.x | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| messerli2012 | Messerli, F. H. (2012). Chocolate consumption, cognitive function, and Nobel laureates. doi:10.1056/NEJMon1211064 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| loftus1974 | Loftus, E. F. & Palmer, J. C. (1974). Reconstruction of automobile destruction: An example of the interaction between language and memory. doi:10.1016/S0022-5371(74)80011-3 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| openstax-psych2e | Spielman, R. M. ve ark. (OpenStax) (2020). Psychology 2e | CC-BY-NC-SA | — DOI yok, otomatik denetlenemez |
| gettier1963 | Gettier, E. L. (1963). Is justified true belief knowledge?. doi:10.1093/analys/23.6.121 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| foot1967 | Foot, P. (1967). The problem of abortion and the doctrine of the double effect | UNKNOWN | — DOI yok, otomatik denetlenemez |
| thomson1985 | Thomson, J. J. (1985). The trolley problem. doi:10.2307/796133 | ALL-RIGHTS-RESERVED | ✓ OpenAlex ile doğrulandı |
| sep-fallacies | Stanford Encyclopedia of Philosophy Fallacies | UNKNOWN | — DOI yok, otomatik denetlenemez |
| sep-consequentialism | Stanford Encyclopedia of Philosophy Consequentialism | UNKNOWN | — DOI yok, otomatik denetlenemez |
| sep-deontology | Stanford Encyclopedia of Philosophy Deontological Ethics | UNKNOWN | — DOI yok, otomatik denetlenemez |
| sep-virtue | Stanford Encyclopedia of Philosophy Virtue Ethics | UNKNOWN | — DOI yok, otomatik denetlenemez |
| sep-knowledge | Stanford Encyclopedia of Philosophy The Analysis of Knowledge | UNKNOWN | — DOI yok, otomatik denetlenemez |
| sep-logical-consequence | Stanford Encyclopedia of Philosophy Logical Consequence | UNKNOWN | — DOI yok, otomatik denetlenemez |

Toplam 33 kayıt: 24 passed, 9 not_checkable.
