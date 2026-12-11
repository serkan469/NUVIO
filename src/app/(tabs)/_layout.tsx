import { Tabs } from 'expo-router/js-tabs';
import { TabIcon, type TabIconName } from '@/components/TabIcon';
import { useAppTheme } from '@/theme/ThemeProvider';

const TABS: { name: string; title: string; icon: TabIconName }[] = [
  { name: 'index', title: 'Ana Sayfa', icon: 'home' },
  { name: 'kesfet', title: 'Keşfet', icon: 'explore' },
  { name: 'kartlarim', title: 'Kartlarım', icon: 'cards' },
  { name: 'ilerleme', title: 'İlerleme', icon: 'progress' },
  { name: 'profil', title: 'Profil', icon: 'profile' },
];

export default function TabsLayout() {
  const { colors } = useAppTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.text2,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{ title: t.title, tabBarIcon: ({ color, focused }) => <TabIcon name={t.icon} focused={focused} color={String(color ?? colors.text2)} /> }}
        />
      ))}
    </Tabs>
  );
}
