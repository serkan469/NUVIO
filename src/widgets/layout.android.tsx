/**
 * Android widget görünümü (Jetpack Compose / Glance, @expo/ui). 8 widget'ın hepsi bu görünümü kullanır.
 *
 * Dokunma: expo-widgets Android'de dokununca adres açma desteği sunmuyor. Bu yüzden bütün kart bir
 * Button içine alınır; Button'un `target` değeri nuvio:/// adresidir ve plugins/withWidgetLinks.js'in
 * ürettiği alıcı bu adresi uygulamada açar.
 *
 * 'widget' yönergesi: fonksiyon ayrı bir çalışma ortamında çalışır; dışarıdaki sabitlere erişemez.
 */
import { Button, Column, LinearProgressIndicator, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import type { WidgetEnvironment } from 'expo-widgets';
import type { WidgetCard } from '@/services/widgets';

const NuvioWidgetLayout = (props: WidgetCard, environment: WidgetEnvironment) => {
  'widget';
  const dark = environment.colorScheme === 'dark';
  const bg = dark ? '#1E1A29' : '#F6F2FD';
  const ink = dark ? '#F3F0FA' : '#252331';
  const sub = dark ? '#B9B2C9' : '#6E6A7B';
  const accent = dark ? '#B79CF0' : '#7050AF';
  const tap = { target: props.url };

  return (
    <Button {...tap} colors={{ containerColor: bg, contentColor: ink }} modifiers={[fillMaxSize(), cornerRadius(20), background(bg)]}>
      <Column modifiers={[fillMaxSize(), paddingAll(14)]}>
        <Text color={accent} maxLines={1} style={{ fontSize: 11, fontWeight: 'bold' }}>
          {props.kicker}
        </Text>
        {props.big ? (
          <Text color={ink} maxLines={1} style={{ fontSize: 32, fontWeight: 'bold' }}>
            {props.big}
          </Text>
        ) : null}
        <Text color={ink} maxLines={2} style={{ fontSize: 16, fontWeight: 'bold' }}>
          {props.title}
        </Text>
        {props.body ? (
          <Text color={sub} maxLines={4} style={{ fontSize: 13 }}>
            {props.body}
          </Text>
        ) : null}
        {props.progress >= 0 ? <LinearProgressIndicator progress={props.progress} color={accent} trackColor={bg} modifiers={[fillMaxWidth()]} /> : null}
        {props.footer ? (
          <Text color={sub} maxLines={1} style={{ fontSize: 10 }}>
            {props.footer}
          </Text>
        ) : null}
      </Column>
    </Button>
  );
};

export default NuvioWidgetLayout;
