/**
 * Uygulamayla birlikte gelen (çevrimdışı) içerik paketi.
 * Ekranlar bu dosyayı doğrudan kullanmaz; içerik ilk açılışta SQLite'a yüklenir
 * (services/seed.ts) ve services/content.ts üzerinden okunur.
 */
import type { Category, ContentBundle, Flashcard, Lesson, Question, Source, Topic } from '@/types/content';
import categories from './categories.json';
import flashcards from './flashcards.json';
import lessons from './lessons.json';
import meta from './meta.json';
import questions from './questions.json';
import sources from './sources.json';
import topics from './topics.json';

export const contentBundle: ContentBundle = {
  version: meta.version,
  categories: categories as Category[],
  topics: topics as Topic[],
  lessons: lessons as Lesson[],
  flashcards: flashcards as Flashcard[],
  questions: questions as Question[],
  sources: sources as Source[],
};
