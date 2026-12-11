/**
 * Uygulama içi adresler tek yerden üretilir. tests/routes.test.ts her adresin
 * src/app altında karşılığı olan bir ekran dosyası olduğunu doğrular.
 */
import type { Href } from 'expo-router';
import { studyDeckKey, type StudyDeck } from '@/services/cards';
import { quizScopeKey, type QuizScope } from '@/services/quiz';

const seg = (v: string) => encodeURIComponent(v);

export const routes = {
  home: '/' as Href,
  explore: '/kesfet' as Href,
  myCards: '/kartlarim' as Href,
  progress: '/ilerleme' as Href,
  profile: '/profil' as Href,
  category: (id: string) => `/kategori/${seg(id)}` as Href,
  topic: (id: string) => `/konu/${seg(id)}` as Href,
  lesson: (id: string) => `/icerik/${seg(id)}` as Href,
  learn: (lessonId: string) => `/ogren/${seg(lessonId)}` as Href,
  methods: '/yontemler' as Href,
  method: (id: string) => `/yontem/${seg(id)}` as Href,
  discover: (factId?: string) => (factId ? `/kesif?id=${seg(factId)}` : '/kesif') as Href,
  study: (deck: StudyDeck) => `/calis/${seg(studyDeckKey(deck))}` as Href,
  quiz: (scope: QuizScope) => `/test/${seg(quizScopeKey(scope))}` as Href,
  quizResult: (id: number) => `/test-sonuc/${id}` as Href,
  cardEditor: (id?: string) => (id ? `/kart-duzenle?id=${seg(id)}` : '/kart-duzenle') as Href,
  history: '/gecmis' as Href,
  about: '/hakkinda' as Href,
  privacy: '/veri' as Href,
  onboarding: '/hosgeldin' as Href,
};
