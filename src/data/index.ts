/**
 * İçerik erişim katmanı. Ekranlar veriyi yalnızca buradan alır.
 * İleride içerik uzak sunucudan ya da SQLite'tan gelecekse yalnızca bu dosya değişir.
 */
import type { Category, Lesson, Question, Topic } from '@/types/content';
import categoriesJson from './categories.json';
import lessonsJson from './lessons.json';
import questionsJson from './questions.json';
import topicsJson from './topics.json';

const categories = (categoriesJson as Category[]).slice().sort((a, b) => a.order - b.order);
const topics = (topicsJson as Topic[]).slice().sort((a, b) => a.order - b.order);
const lessons = lessonsJson as Lesson[];
const questions = questionsJson as Question[];

export const content = {
  categories: () => categories,
  category: (id: string) => categories.find((c) => c.id === id),
  topics: (categoryId?: string) => (categoryId ? topics.filter((t) => t.categoryId === categoryId) : topics),
  topic: (id: string) => topics.find((t) => t.id === id),
  lessons: (topicId?: string) => (topicId ? lessons.filter((l) => l.topicId === topicId) : lessons),
  lesson: (id: string) => lessons.find((l) => l.id === id),
  questions: (lessonId: string) => questions.filter((q) => q.lessonId === lessonId),

  /** Günün içeriği: tarihe göre sabit, her gün değişen ders */
  lessonOfTheDay: (date = new Date()): Lesson | undefined => {
    if (lessons.length === 0) return undefined;
    const dayIndex = Math.floor(date.getTime() / 86_400_000);
    return lessons[dayIndex % lessons.length];
  },

  search: (query: string): Lesson[] => {
    const q = query.trim().toLocaleLowerCase('tr');
    if (!q) return [];
    return lessons.filter((l) => {
      const text = [l.title, l.summary, ...l.cards.map((c) => (c.kind === 'word' ? `${c.term} ${c.meaning}` : `${c.title} ${c.body}`))]
        .join(' ')
        .toLocaleLowerCase('tr');
      return text.includes(q);
    });
  },
};
