import { useAppTheme } from '@/theme/ThemeProvider';
import type { EvidenceLevel } from '@/types/learning';

/** Kanıt düzeyi rengi: güçlü → yeşil, orta → mavi, sınırlı → turuncu */
export function useEvidenceColor() {
  const { colors } = useAppTheme();
  return (e: EvidenceLevel) => (e === 'strong' ? colors.success : e === 'moderate' ? colors.info : colors.warning);
}
