import Constants from 'expo-constants';
import { Card } from '@/components/Card';
import { LogoHeader } from '@/components/Logo';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { Body, Caption, Heading } from '@/components/Typography';
import meta from '@/data/meta.json';

/** Hakkında: sürüm, içerik istatistikleri ve içerik kaynakları */
export default function AboutScreen() {
  const version = Constants.expoConfig?.version ?? '—';
  return (
    <Screen>
      <LogoHeader />
      <Card>
        <Caption>{`Sürüm ${version} · İçerik ${meta.version}`}</Caption>
        <Heading>Her gün biraz öğren</Heading>
        <Body>
          Nuvio; dil, teknoloji, genel kültür ve kişisel gelişim konularında kısa dersler, çevrilebilir kartlar ve testler sunan çevrimdışı bir öğrenme
          uygulamasıdır.
        </Body>
      </Card>

      <SectionHeader title="İçerik" />
      <Card>
        <Caption>{`${meta.counts.categories} kategori · ${meta.counts.topics} alt kategori · ${meta.counts.lessons} ders`}</Caption>
        <Caption>{`${meta.counts.flashcards} kart · ${meta.counts.questions} soru`}</Caption>
        <Body>
          Dil, gramer, genel kültür ve kişisel gelişim dersleri bu uygulama için yazılmıştır; tarih ve olgular yaygın kabul gören kaynaklardaki bilgilere
          dayanır. Terim dersleri LEXICON’un iPhone ve Android sürümlerindeki {meta.deckTerms} terimlik destelerden otomatik oluşturulur; terim testlerindeki
          yanlış seçenekler aynı desteden rastgele seçilir.
        </Body>
        <Body>Bir hata görürsen içerik dosyalarında (content-src) düzeltip içeriği yeniden üretebilirsin.</Body>
      </Card>

      <SectionHeader title="Yöntem" />
      <Card>
        <Body>
          Kart tekrarları basit bir kutu (Leitner) sistemiyle planlanır: “Biliyorum” dediğin kartın tekrar aralığı 1, 3, 7, 14, 30 ve 60 güne doğru uzar;
          “Tekrar etmeliyim” dediğin kart hemen tekrar listesine döner.
        </Body>
      </Card>
    </Screen>
  );
}
