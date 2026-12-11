import type { ID } from './content';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface LessonProgress {
  lessonId: ID;
  completed: boolean;
  lastOpenedAt: number;
}

export interface QuizResult {
  id: number;
  lessonId: ID;
  correct: number;
  total: number;
  finishedAt: number;
}

export interface Favorite {
  itemId: ID;
  kind: 'lesson' | 'card';
  createdAt: number;
}

export interface HistoryEntry {
  id: number;
  lessonId: ID;
  openedAt: number;
}
