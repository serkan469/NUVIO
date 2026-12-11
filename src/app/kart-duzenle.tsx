import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { EmptyState, LoadingState } from '@/components/States';
import { TextField } from '@/components/TextField';
import { Body } from '@/components/Typography';
import { useDb } from '@/hooks/useDb';
import { createCustomCard, deleteCustomCard, getCustomCard, updateCustomCard } from '@/services/cards';
import { useAppTheme } from '@/theme/ThemeProvider';

/** Kişisel kart oluştur / düzenle / sil */
export default function CardEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const db = useDb();
  const { colors } = useAppTheme();
  const [form, setForm] = useState({ front: '', back: '', detail: '', example: '' });
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>(id ? 'loading' : 'ready');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getCustomCard(db, id)
      .then((c) => {
        if (!c) return setState('missing');
        setForm({ front: c.front, back: c.back, detail: c.detail ?? '', example: c.example ?? '' });
        setState('ready');
      })
      .catch(() => setState('missing'));
  }, [db, id]);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      if (id) await updateCustomCard(db, id, form);
      else await createCustomCard(db, form);
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setSaving(false);
    }
  };

  const remove = () => {
    if (!id) return;
    Alert.alert('Kart silinsin mi?', 'Bu kart ve tekrar geçmişi kalıcı olarak silinecek.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteCustomCard(db, id);
            router.back();
          } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
          }
        },
      },
    ]);
  };

  if (state === 'loading') return <Screen><LoadingState /></Screen>;
  if (state === 'missing') {
    return (
      <Screen>
        <EmptyState title="Kart bulunamadı" message="Bu kişisel kart silinmiş olabilir." action="Geri dön" onAction={() => router.back()} />
      </Screen>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Stack.Screen options={{ title: id ? 'Kartı düzenle' : 'Yeni kart' }} />
        <TextField label="Ön yüz *" value={form.front} onChangeText={set('front')} placeholder="ör. serendipity" maxLength={120} autoCapitalize="none" />
        <TextField label="Arka yüz *" value={form.back} onChangeText={set('back')} placeholder="ör. mutlu tesadüf" maxLength={200} />
        <TextField label="Açıklama" value={form.detail} onChangeText={set('detail')} placeholder="İsteğe bağlı not" multiline maxLength={500} />
        <TextField label="Örnek cümle" value={form.example} onChangeText={set('example')} placeholder="İsteğe bağlı" multiline maxLength={300} />
        {error ? <Body color={colors.danger}>{error}</Body> : null}
        <Button title={id ? 'Kaydet' : 'Kartı ekle'} icon={id ? 'checkmark' : 'add'} onPress={save} busy={saving} disabled={!form.front.trim() || !form.back.trim()} />
        {id ? <Button title="Kartı sil" icon="trash-outline" variant="danger" onPress={remove} /> : null}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
