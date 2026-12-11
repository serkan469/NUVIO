import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { Body, Heading, Label, Title } from '@/components/Typography';
import { countRows } from '@/db';

/** İlerleme: yerel veritabanından sayaçlar (iskelet; veritabanı bağlantısını doğrular) */
export default function ProgressScreen() {
  const db = useSQLiteContext();
  const [stats, setStats] = useState({ history: 0, quizzes: 0, favorites: 0 });
  useEffect(() => {
    Promise.all([countRows(db, 'history'), countRows(db, 'quiz_results'), countRows(db, 'favorites')]).then(
      ([history, quizzes, favorites]) => setStats({ history, quizzes, favorites }),
    );
  }, [db]);
  return (
    <Screen>
      <Title>İlerleme</Title>
      <Card>
        <Label>YEREL VERİTABANI</Label>
        <Heading>{`${stats.history} ders açıldı`}</Heading>
        <Body>{`${stats.quizzes} test çözüldü · ${stats.favorites} favori`}</Body>
      </Card>
    </Screen>
  );
}
