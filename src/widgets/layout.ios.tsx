/**
 * iOS widget görünümü (SwiftUI, @expo/ui). Tek görünüm 8 widget'ın hepsinde kullanılır;
 * içerik props ile gelir (src/services/widgets.ts).
 *
 * 'widget' yönergesi: bu fonksiyon ayrı bir çalışma ortamında, metin olarak derlenip çalışır.
 * Fonksiyon dışındaki hiçbir sabite, yardımcıya ya da hook'a erişemez; her şey içeride tanımlıdır.
 */
import { HStack, Image, ProgressView, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  minimumScaleFactor,
  tint,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import type { WidgetEnvironment } from 'expo-widgets';
import type { SFSymbol } from 'sf-symbols-typescript';
import type { WidgetCard } from '@/services/widgets';

export type IosWidgetProps = Omit<WidgetCard, 'icon'> & { icon: SFSymbol };

const NuvioWidgetLayout = (props: IosWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  const dark = environment.colorScheme === 'dark';
  const bg = dark ? '#1E1A29' : '#F6F2FD';
  const ink = dark ? '#F3F0FA' : '#252331';
  const sub = dark ? '#B9B2C9' : '#6E6A7B';
  const accent = dark ? '#B79CF0' : '#7050AF';
  const small = environment.widgetFamily === 'systemSmall';
  const large = environment.widgetFamily === 'systemLarge';

  return (
    <VStack
      alignment="leading"
      spacing={small ? 4 : 6}
      modifiers={[
        containerBackground(bg, 'widget'),
        widgetURL(props.url),
        frame({ maxWidth: 10000, maxHeight: 10000, alignment: 'topLeading' }),
      ]}
    >
      <HStack spacing={4}>
        <Image systemName={props.icon} size={11} color={accent} />
        <Text modifiers={[font({ size: 10, weight: 'bold' }), foregroundStyle(accent), lineLimit(1)]}>{props.kicker}</Text>
      </HStack>
      {props.big ? (
        <Text modifiers={[font({ size: small ? 34 : 40, weight: 'bold', design: 'rounded' }), foregroundStyle(ink), minimumScaleFactor(0.5), lineLimit(1)]}>
          {props.big}
        </Text>
      ) : null}
      <Text modifiers={[font({ size: small ? 15 : 17, weight: 'semibold' }), foregroundStyle(ink), lineLimit(small ? 3 : 2), minimumScaleFactor(0.8)]}>
        {props.title}
      </Text>
      {!small && props.body ? (
        <Text modifiers={[font({ size: 13 }), foregroundStyle(sub), lineLimit(large ? 6 : 3)]}>{props.body}</Text>
      ) : null}
      {large && props.extra ? (
        <Text modifiers={[font({ size: 13 }), foregroundStyle(ink), lineLimit(6)]}>{props.extra}</Text>
      ) : null}
      {props.progress >= 0 ? <ProgressView value={props.progress} modifiers={[tint(accent)]} /> : null}
      <Spacer />
      {!small && props.footer ? (
        <Text modifiers={[font({ size: 10 }), foregroundStyle(sub), lineLimit(1)]}>{props.footer}</Text>
      ) : null}
    </VStack>
  );
};

export default NuvioWidgetLayout;
