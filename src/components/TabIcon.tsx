import { Icon, type IconName } from './Icon';

/** Alt sekme ikonları: seçiliyken dolgulu, değilken çizgi */
export type TabIconName = 'home' | 'explore' | 'cards' | 'progress' | 'profile';

const ICONS: Record<TabIconName, [IconName, IconName]> = {
  home: ['home', 'home-outline'],
  explore: ['compass', 'compass-outline'],
  cards: ['albums', 'albums-outline'],
  progress: ['stats-chart', 'stats-chart-outline'],
  profile: ['person', 'person-outline'],
};

export function TabIcon({ name, color, focused }: { name: TabIconName; color: string; focused?: boolean }) {
  const [on, off] = ICONS[name];
  return <Icon name={focused ? on : off} size={22} color={color} />;
}
