import Constants from 'expo-constants';
import { Card } from '@/components/Card';
import { LogoHeader } from '@/components/Logo';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { Body, Caption, Heading } from '@/components/Typography';
import lessons from '@/data/lessons.json';
import meta from '@/data/meta.json';

const statusCount = (s: string) => (lessons as { contentStatus: string }[]).filter((l) => l.contentStatus === s).length;

/** Hakkında: sürüm, içerik istatistikleri, içerik durumu ve yöntem */
export default function AboutScreen() {
  const version = Constants.expoConfig?.version ?? '—';
  return (
    <Screen>
      <LogoHeader />
      <Card>
        <Caption>{`Sürüm ${version} · İçerik ${meta.version}`}</Caption>
        <Heading>Kısa zamanları öğrenmeye dönüştür</Heading>
        <Body>
          Nuvio; zihin ve zekâ gelişimi, yabancı diller, genel kültür, psikoloji, felsefe ve iletişim alanlarında birkaç dakikalık dersler, kartlar ve mini
          testler sunan çevrimdışı bir mikro öğrenme uygulamasıdır.
        </Body>
        <Caption>
          Zihin egzersizleri belirli becerileri çalıştırır; IQ artışı vaat etmez. Psikoloji içerikleri eğitim amaçlıdır; tanı ya da tedavi yerine geçmez.
        </Caption>
      </Card>

      <SectionHeader title="İçerik ve doğrulama" />
      <Card>
        <Caption>{`${meta.counts.lessons} ders · ${meta.counts.flashcards} kart · ${meta.counts.questions} soru · ${meta.counts.sources} kaynak kaydı`}</Caption>
        <Body>
          {`Derslerin ${statusCount('source_checked')} tanesinde kaynakların künyesi (DOI) OpenAlex üzerinden otomatik doğrulandı. ${statusCount('draft')} ders taslak durumunda. Henüz hiçbir ders bir uzman editör tarafından incelenip onaylanmadı; her dersin sayfasında içerik durumu ve kaynakları gösterilir.`}
        </Body>
        <Body>
          {`Dersler yapay zekâ yardımıyla özgün olarak yazıldı; kaynak metinler kopyalanmaz, yalnızca atıf yapılır. Terim dersleri uygulamanın kelime destelerindeki ${meta.deckTerms} terimden otomatik oluşturulur.`}
        </Body>
      </Card>

      <SectionHeader title="Yöntem" />
      <Card>
        <Body>
          Kart tekrarları açık bir SM-2 uyarlamasıyla planlanır: “Tekrar” dediğin kart hemen tekrar listesine döner; “Zor”, “İyi” ve “Kolay” cevaplarında
          tekrar aralığı giderek uzar. Günlük plan; ilgi alanların, ayırdığın süre, tekrar bekleyen kartlar, dil seviyen ve son test sonuçlarına göre
          kurallarla hazırlanır ve her öğenin neden önerildiği yazılır.
        </Body>
      </Card>
    </Screen>
  );
}
