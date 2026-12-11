/**
 * Öğrenme yöntemleri, ders etkinlikleri ve Genel Kültür keşif kartları.
 * Kaynak dosyalar: content-src/methods.mjs, activities.mjs, facts.mjs → scripts/build-content.mjs → src/data/*.json
 */
import type { ID } from './content';

export type MethodId =
  | 'retrieval'
  | 'spaced'
  | 'feynman'
  | 'story'
  | 'analogy'
  | 'visual'
  | 'scenario'
  | 'problem'
  | 'compare'
  | 'interleaved'
  | 'exercise';

export type EvidenceLevel = 'strong' | 'moderate' | 'limited';

export const EVIDENCE_LABEL: Record<EvidenceLevel, string> = {
  strong: 'Güçlü kanıt',
  moderate: 'Orta düzey kanıt',
  limited: 'Sınırlı kanıt',
};

export interface LearningMethod {
  id: MethodId;
  letter: string;
  title: string;
  icon: string;
  how: string;
  purpose: string;
  application: string;
  evidence: EvidenceLevel;
  evidenceNote: string;
  sourceIds: ID[];
  components: string[];
  order: number;
}

interface ActivityBase {
  id: ID;
  lessonId: ID;
  order: number;
  method: MethodId;
}

export type ScenarioOption = { text: string; feedback: string; best: boolean | null };

export type Activity = ActivityBase &
  (
    | { type: 'recall'; prompt: string; answer: string; explain?: string }
    | { type: 'predict'; question: string; options: string[]; answerIndex: number; reveal: string }
    | { type: 'memory'; prompt: string; items: string[]; seconds: number; hint?: string }
    | { type: 'analogy'; concept: string; analogy: string; limit: string }
    | { type: 'story'; title: string; text: string }
    | { type: 'order'; prompt: string; items: string[]; explain?: string }
    | { type: 'feynman'; prompt: string; keywords: string[]; hint: string; simpler: string }
    | { type: 'attention'; prompt: string; target: string; distractors: string[]; count: number; size: number; seconds: number }
    | { type: 'scenario'; situation: string; options: ScenarioOption[]; note?: string }
    | { type: 'compare'; left: string; right: string; rows: [string, string, string][]; note?: string }
    | { type: 'match'; prompt: string; pairs: [string, string][] }
    | { type: 'fill'; sentence: string; options: string[]; answer: string; explain: string }
    | { type: 'mindmap'; center: string; branches: [string, string[]][]; note?: string }
    | { type: 'timeline'; title: string; events: [string, string][] }
    | { type: 'listen'; text: string; lang: string; translation: string }
    | { type: 'dialog'; title: string; lines: [string, string][]; options: string[]; answerIndex: number; explain: string }
    | { type: 'socratic'; questions: string[] }
    /** Uygulamanın dersin kendi sorusundan türettiği çoktan seçmeli adım (içerik dosyasında yazılmaz) */
    | { type: 'choice'; questionId: ID; prompt: string; options: string[]; answerIndex: number; explain: string }
  );

export type ActivityType = Activity['type'];
export type ActivityOutcome = 'correct' | 'incorrect' | 'done' | 'skipped';

export type FactArea =
  | 'history'
  | 'geography'
  | 'science'
  | 'space'
  | 'body'
  | 'animals'
  | 'technology'
  | 'psychology'
  | 'art'
  | 'literature'
  | 'archaeology'
  | 'cultures'
  | 'inventions'
  | 'daily'
  | 'surprising';

export const FACT_AREA_LABEL: Record<FactArea, string> = {
  history: 'Tarih',
  geography: 'Coğrafya',
  science: 'Bilim',
  space: 'Uzay',
  body: 'İnsan vücudu',
  animals: 'Hayvanlar',
  technology: 'Teknoloji',
  psychology: 'Psikoloji',
  art: 'Sanat',
  literature: 'Edebiyat',
  archaeology: 'Arkeoloji',
  cultures: 'Kültürler',
  inventions: 'İcatlar',
  daily: 'Günlük hayat',
  surprising: 'Şaşırtıcı bilim',
};

export type FactFormat = 'didyouknow' | 'why' | 'truefalse' | 'oneminute' | 'world' | 'onthisday' | 'compare' | 'question' | 'visual';

export const FACT_FORMAT_LABEL: Record<FactFormat, string> = {
  didyouknow: 'Biliyor muydun?',
  why: 'Neden böyle?',
  truefalse: 'Gerçek mi, yanlış mı?',
  oneminute: 'Bir dakikada öğren',
  world: 'Dünyadan ilginç olaylar',
  onthisday: 'Tarihte bugün',
  compare: 'Şaşırtıcı karşılaştırma',
  question: 'Soruyla başlayan keşif',
  visual: 'Görselli anlatım',
};

export type FactInteraction =
  | { type: 'truefalse'; statement: string; answer: boolean; explain: string }
  | { type: 'predict'; question: string; options: string[]; answerIndex: number }
  | { type: 'bars'; unit: string; items: [string, number][] };

export interface Fact {
  id: ID;
  area: FactArea;
  format: FactFormat;
  status: 'draft' | 'source_checked';
  title: string;
  hook: string;
  body: string;
  background: string;
  sourceIds: ID[];
  lessonId?: ID;
  /** 'AA-GG' — Tarihte bugün */
  date?: string;
  interaction?: FactInteraction;
}
