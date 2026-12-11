import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentBundle } from '../../src/types/content';

const DATA = join(__dirname, '..', '..', 'src', 'data');
const read = (name: string) => JSON.parse(readFileSync(join(DATA, `${name}.json`), 'utf8'));

/** Uygulamayla gelen gerçek içerik paketi */
export function loadBundle(): ContentBundle {
  return {
    version: read('meta').version,
    categories: read('categories'),
    topics: read('topics'),
    lessons: read('lessons'),
    flashcards: read('flashcards'),
    questions: read('questions'),
    sources: read('sources'),
  };
}
