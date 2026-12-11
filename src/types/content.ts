/**
 * İçerik modeli: Kategori → Konu → Ders (bilgi/kelime kartları) → Sorular.
 * Veriler src/data/*.json dosyalarında durur; yeni kategori eklemek kod değişikliği gerektirmez.
 */

export type ID = string;

export interface Category {
  id: ID;
  title: string;
  description: string;
  /** Kategori vurgu rengi (#RRGGBB) */
  color: string;
  /** Sıralama */
  order: number;
}

export interface Topic {
  id: ID;
  categoryId: ID;
  title: string;
  description: string;
  order: number;
}

/** Bir dersin içindeki tek kart: kelime kartı ya da bilgi kartı */
export type LessonCard =
  | {
      kind: 'word';
      id: ID;
      term: string;
      phonetic?: string;
      meaning: string;
      example?: string;
    }
  | {
      kind: 'fact';
      id: ID;
      title: string;
      body: string;
    };

export interface Lesson {
  id: ID;
  topicId: ID;
  title: string;
  summary: string;
  /** Tahmini süre (dakika) */
  minutes: number;
  cards: LessonCard[];
}

export interface Question {
  id: ID;
  lessonId: ID;
  prompt: string;
  choices: string[];
  /** choices içindeki doğru cevabın sırası */
  answerIndex: number;
  explanation?: string;
}
