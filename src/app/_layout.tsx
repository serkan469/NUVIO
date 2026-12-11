import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Suspense } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { DB_NAME, initDatabase } from '@/db';
import { AppThemeProvider, useAppTheme } from '@/theme/ThemeProvider';
import { dark, light } from '@/theme/tokens';
import { useWidgetSync } from '@/widgets/useWidgetSync';

function RootStack() {
  const { colors, isDark } = useAppTheme();
  useWidgetSync();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '800' },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="kategori/[id]" options={{ title: 'Kategori' }} />
        <Stack.Screen name="konu/[id]" options={{ title: 'Konu' }} />
        <Stack.Screen name="icerik/[id]" options={{ title: 'Ders' }} />
        <Stack.Screen name="ogren/[id]" options={{ title: 'Öğren', gestureEnabled: false }} />
        <Stack.Screen name="yontemler" options={{ title: 'Öğrenme yöntemleri' }} />
        <Stack.Screen name="yontem/[id]" options={{ title: 'Yöntem' }} />
        <Stack.Screen name="kesif" options={{ title: 'Keşif' }} />
        <Stack.Screen name="calis/[deck]" options={{ title: 'Kart çalış' }} />
        <Stack.Screen name="test/[scope]" options={{ title: 'Test', gestureEnabled: false }} />
        <Stack.Screen name="test-sonuc/[id]" options={{ title: 'Test sonucu' }} />
        <Stack.Screen name="kart-duzenle" options={{ title: 'Kişisel kart', presentation: 'modal' }} />
        <Stack.Screen name="gecmis" options={{ title: 'Öğrenme geçmişi' }} />
        <Stack.Screen name="hakkinda" options={{ title: 'Hakkında' }} />
        <Stack.Screen name="veri" options={{ title: 'Veri ve gizlilik' }} />
        <Stack.Screen name="hosgeldin" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="+not-found" options={{ title: 'Bulunamadı' }} />
      </Stack>
    </>
  );
}

/** İlk açılışta içerik veritabanına yüklenirken gösterilir */
function Boot() {
  const c = useColorScheme() === 'dark' ? dark : light;
  return (
    <View style={[styles.boot, { backgroundColor: c.bg }]}>
      <Text accessibilityRole="header" style={[styles.brand, { color: c.primary }]}>Nuvio</Text>
      <ActivityIndicator color={c.primary} />
      <Text style={[styles.note, { color: c.text2 }]}>İçerik hazırlanıyor…</Text>
    </View>
  );
}

/** Veritabanı açılamazsa ya da beklenmeyen bir hata olursa (expo-router hata sınırı) */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const c = useColorScheme() === 'dark' ? dark : light;
  return (
    <View style={[styles.boot, { backgroundColor: c.bg }]}>
      <Text style={[styles.word, { color: c.text }]}>Bir sorun oluştu</Text>
      <Text style={[styles.note, { color: c.text2 }]}>{error.message}</Text>
      <Pressable accessibilityRole="button" onPress={retry} style={[styles.retry, { backgroundColor: c.primaryFill }]}>
        <Text style={{ color: c.onInk, fontWeight: '800' }}>Tekrar dene</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  return (
    <Suspense fallback={<Boot />}>
      <SQLiteProvider databaseName={DB_NAME} onInit={initDatabase} useSuspense>
        <AppThemeProvider>
          <RootStack />
        </AppThemeProvider>
      </SQLiteProvider>
    </Suspense>
  );
}

const styles = StyleSheet.create({
  boot: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32 },
  brand: { fontSize: 44, fontWeight: '800', letterSpacing: -1.4 },
  word: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4, textAlign: 'center' },
  note: { fontSize: 14, textAlign: 'center' },
  retry: { marginTop: 8, borderRadius: 14, paddingHorizontal: 22, paddingVertical: 12 },
});
