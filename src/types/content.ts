/**
 * İçerik modeli: Kategori → Alt konu (Topic) → Ders (Lesson) → Kart (Flashcard) / Soru (Question).
 * Veriler scripts/build-content.mjs ile src/data/*.json olarak üretilir ve ilk açılışta SQLite'a yüklenir.
 * Yeni kategori veya alt konu eklemek kod değişikliği gerektirmez (content-src/taxonomy.mjs).
 */

export type ID = string;
export type Level = 'beginner' | 'intermediate' | 'advanced';

export const LEVELS: Level[] = ['beginner', 'intermediate', 'advanced'];
export const LEVEL_LABEL: Record<Level, string> = {
  beginner: 'Başlangıç',
  intermediate: 'Orta',
  advanced: 'İleri',
};

export interface Category {
  id: ID;
  title: string;
  description: string;
  /** Kategori vurgu rengi (#RRGGBB) */
  color: string;
  order: number;
  /** Arşivlenmiş kategori: gezinmede, keşfette ve günlük planda görünmez; ilerleme korunur */
  archived?: boolean;
}

export interface Topic {
  id: ID;
  categoryId: ID;
  title: string;
  description: string;
  order: number;
}

export interface LessonSection {
  heading: string;
  body: string;
}

export interface Lesson {
  id: ID;
  topicId: ID;
  title: string;
  summary: string;
  level: Level;
  /** Tahmini süre (dakika) */
  minutes: number;
  /** 'original' (elle yazıldı) ya da 'deck:<id>' (yerel uygulama destesi) */
  source: string;
  sections: LessonSection[];
  examples: string[];
  order: number;
  /** İçerik yaşam döngüsü durumu (docs/ICERIK_DOGRULAMA.md) */
  contentStatus: ContentStatus;
  /** 'ai_draft' (yapay zekâ taslağı), 'deck' (yerel uygulama destesi), 'human' (insan yazarı) */
  origin: 'ai_draft' | 'deck' | 'human';
  /** Öğrenme hedefi */
  objective: string;
  /** Kaynak kataloğundaki kayıtlar */
  sourceIds: ID[];
}

export type ContentStatus = 'draft' | 'source_checked' | 'fact_checked' | 'editor_review' | 'approved' | 'published' | 'needs_update' | 'rejected';

export const STATUS_LABEL: Record<ContentStatus, string> = {
  draft: 'Taslak',
  source_checked: 'Kaynak denetlendi',
  fact_checked: 'Doğrulandı',
  editor_review: 'Editör incelemesinde',
  approved: 'Onaylandı',
  published: 'Yayında',
  needs_update: 'Güncelleme gerekli',
  rejected: 'Reddedildi',
};

export interface Source {
  id: ID;
  type: string;
  title: string;
  authors: string;
  year: number | null;
  venue: string;
  doi?: string;
  url?: string;
  /** Kaynağın kendi lisans sınıfı (CC0, CC-BY, …, UNKNOWN) */
  license: string;
  /** 'reference_only' → yalnızca atıf; metin kopyalanmaz */
  usage: 'reference_only' | 'reuse_allowed';
  /** Künye denetimi sonucu: passed | failed | not_checkable | unchecked */
  check: string;
}

export interface Flashcard {
  id: ID;
  /** Kullanıcının kendi kartlarında null */
  lessonId: ID | null;
  front: string;
  back: string;
  detail?: string;
  phonetic?: string;
  example?: string;
}

export interface Question {
  id: ID;
  lessonId: ID;
  prompt: string;
  choices: string[];
  /** choices içindeki doğru cevabın sırası */
  answerIndex: number;
  explanation: string;
}

export interface ContentBundle {
  version: string;
  categories: Category[];
  topics: Topic[];
  lessons: Lesson[];
  flashcards: Flashcard[];
  questions: Question[];
  sources: Source[];
}
