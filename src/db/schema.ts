/**
 * Yerel veritabanı şeması (expo-sqlite). Sürümler PRAGMA user_version ile takip edilir;
 * her adım bir kez ve sırayla çalışır. Var olan adımlar DEĞİŞTİRİLMEZ, yalnızca yenisi eklenir.
 *
 * İçerik tabloları (categories, topics, lessons, flashcards, questions) uygulamayla gelen
 * paketten doldurulur (services/seed.ts). Kullanıcı tabloları içerik ID'lerine bağlanır;
 * içerik güncellense bile kullanıcı verisi silinmez.
 */
export const MIGRATIONS: string[] = [
  // 1: ilk sürüm (iskelet)
  `
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS lesson_progress (
    lesson_id TEXT PRIMARY KEY NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    last_opened_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS favorites (
    item_id TEXT PRIMARY KEY NOT NULL,
    kind TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS quiz_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lesson_id TEXT NOT NULL,
    correct INTEGER NOT NULL,
    total INTEGER NOT NULL,
    finished_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lesson_id TEXT NOT NULL,
    opened_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_history_opened ON history (opened_at DESC);
  `,

  // 2: içerik tabloları + kullanıcı tablolarının yeni yapısı (1. sürüm verisi taşınır)
  `
  CREATE TABLE categories (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    color TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    content_version TEXT NOT NULL
  );
  CREATE TABLE topics (
    id TEXT PRIMARY KEY NOT NULL,
    category_id TEXT NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    content_version TEXT NOT NULL
  );
  CREATE INDEX idx_topics_category ON topics (category_id, sort_order);
  CREATE TABLE lessons (
    id TEXT PRIMARY KEY NOT NULL,
    topic_id TEXT NOT NULL REFERENCES topics (id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    minutes INTEGER NOT NULL,
    source TEXT NOT NULL,
    sections_json TEXT NOT NULL,
    examples_json TEXT NOT NULL,
    search_text TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    content_version TEXT NOT NULL
  );
  CREATE INDEX idx_lessons_topic ON lessons (topic_id, sort_order);
  CREATE TABLE flashcards (
    id TEXT PRIMARY KEY NOT NULL,
    lesson_id TEXT REFERENCES lessons (id) ON DELETE CASCADE,
    front TEXT NOT NULL,
    back TEXT NOT NULL,
    detail TEXT,
    phonetic TEXT,
    example TEXT,
    is_custom INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    content_version TEXT
  );
  CREATE INDEX idx_flashcards_lesson ON flashcards (lesson_id, sort_order);
  CREATE TABLE questions (
    id TEXT PRIMARY KEY NOT NULL,
    lesson_id TEXT NOT NULL REFERENCES lessons (id) ON DELETE CASCADE,
    prompt TEXT NOT NULL,
    choices_json TEXT NOT NULL,
    answer_index INTEGER NOT NULL,
    explanation TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    content_version TEXT NOT NULL
  );
  CREATE INDEX idx_questions_lesson ON questions (lesson_id, sort_order);

  CREATE TABLE user_settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  INSERT OR IGNORE INTO user_settings (key, value) SELECT key, value FROM settings;
  DROP TABLE settings;

  CREATE TABLE user_progress (
    lesson_id TEXT PRIMARY KEY NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('started', 'completed')),
    last_card_index INTEGER NOT NULL DEFAULT 0,
    started_at INTEGER NOT NULL,
    last_opened_at INTEGER NOT NULL,
    completed_at INTEGER
  );
  INSERT INTO user_progress (lesson_id, status, started_at, last_opened_at, completed_at)
    SELECT lesson_id,
           CASE WHEN completed = 1 THEN 'completed' ELSE 'started' END,
           last_opened_at, last_opened_at,
           CASE WHEN completed = 1 THEN last_opened_at END
    FROM lesson_progress;
  DROP TABLE lesson_progress;
  CREATE INDEX idx_progress_opened ON user_progress (last_opened_at DESC);

  CREATE TABLE favorites_new (
    item_type TEXT NOT NULL CHECK (item_type IN ('lesson', 'flashcard')),
    item_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (item_type, item_id)
  );
  INSERT OR IGNORE INTO favorites_new (item_type, item_id, created_at)
    SELECT CASE WHEN kind = 'card' THEN 'flashcard' ELSE 'lesson' END, item_id, created_at
    FROM favorites WHERE kind IN ('lesson', 'card');
  DROP TABLE favorites;
  ALTER TABLE favorites_new RENAME TO favorites;

  CREATE TABLE card_reviews (
    card_id TEXT PRIMARY KEY NOT NULL,
    box INTEGER NOT NULL DEFAULT 0,
    due_at INTEGER NOT NULL,
    reviews INTEGER NOT NULL DEFAULT 0,
    lapses INTEGER NOT NULL DEFAULT 0,
    last_result TEXT NOT NULL CHECK (last_result IN ('known', 'again')),
    last_reviewed_at INTEGER NOT NULL
  );
  CREATE INDEX idx_card_reviews_due ON card_reviews (due_at);

  CREATE TABLE quiz_results_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scope_type TEXT NOT NULL CHECK (scope_type IN ('lesson', 'topic', 'category', 'review')),
    scope_id TEXT NOT NULL,
    correct INTEGER NOT NULL,
    total INTEGER NOT NULL CHECK (total > 0),
    duration_ms INTEGER NOT NULL DEFAULT 0,
    finished_at INTEGER NOT NULL
  );
  INSERT INTO quiz_results_new (id, scope_type, scope_id, correct, total, finished_at)
    SELECT id, 'lesson', lesson_id, correct, total, finished_at FROM quiz_results WHERE total > 0;
  DROP TABLE quiz_results;
  ALTER TABLE quiz_results_new RENAME TO quiz_results;
  CREATE INDEX idx_quiz_finished ON quiz_results (finished_at DESC);

  CREATE TABLE quiz_answers (
    result_id INTEGER NOT NULL REFERENCES quiz_results (id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    chosen_index INTEGER NOT NULL,
    is_correct INTEGER NOT NULL,
    PRIMARY KEY (result_id, question_id)
  );

  CREATE TABLE learning_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event TEXT NOT NULL CHECK (event IN ('lesson_open', 'lesson_complete', 'card_review', 'quiz_finish')),
    item_id TEXT NOT NULL,
    day TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  INSERT INTO learning_history (event, item_id, day, created_at)
    SELECT 'lesson_open', lesson_id, date(opened_at / 1000, 'unixepoch', 'localtime'), opened_at FROM history;
  DROP TABLE history;
  CREATE INDEX idx_history_day ON learning_history (day);
  CREATE INDEX idx_history_created ON learning_history (created_at DESC);
  `,

  // 3: Nuvio — 6 ana kategori (arşiv bayrağı), içerik durumu ve kaynaklar, 4 dereceli aralıklı tekrar,
  //    ilgi alanları, dil seviyeleri ve günlük plan. Var olan hiçbir satır silinmez.
  `
  ALTER TABLE categories ADD COLUMN archived INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE lessons ADD COLUMN content_status TEXT NOT NULL DEFAULT 'draft';
  ALTER TABLE lessons ADD COLUMN origin TEXT NOT NULL DEFAULT 'ai_draft';
  ALTER TABLE lessons ADD COLUMN objective TEXT NOT NULL DEFAULT '';
  ALTER TABLE lessons ADD COLUMN source_ids_json TEXT NOT NULL DEFAULT '[]';
  CREATE TABLE sources (
    id TEXT PRIMARY KEY NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    authors TEXT NOT NULL,
    year INTEGER,
    venue TEXT NOT NULL,
    doi TEXT,
    url TEXT,
    license TEXT NOT NULL,
    usage TEXT NOT NULL,
    check_status TEXT NOT NULL,
    content_version TEXT NOT NULL
  );

  -- SM-2 tabanlı tekrar durumu. Eski kutu (box) sütunu geriye dönük uyumluluk için korunur.
  ALTER TABLE card_reviews ADD COLUMN ease REAL NOT NULL DEFAULT 2.5;
  ALTER TABLE card_reviews ADD COLUMN interval_days REAL NOT NULL DEFAULT 0;
  ALTER TABLE card_reviews ADD COLUMN last_grade TEXT;
  -- Eski kayıtlar: kutudan aralık tahmini (0,1,3,7,14,30,60 gün)
  UPDATE card_reviews SET interval_days = CASE box WHEN 0 THEN 0 WHEN 1 THEN 1 WHEN 2 THEN 3 WHEN 3 THEN 7 WHEN 4 THEN 14 WHEN 5 THEN 30 ELSE 60 END,
    last_grade = CASE last_result WHEN 'known' THEN 'good' ELSE 'again' END;

  CREATE TABLE user_interests (
    category_id TEXT PRIMARY KEY NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE user_language_levels (
    language TEXT PRIMARY KEY NOT NULL,
    level TEXT NOT NULL CHECK (level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE daily_plans (
    day TEXT PRIMARY KEY NOT NULL,
    plan_json TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  `,

  // 4: Öğrenme yöntemleri ve Genel Kültür keşfi. Yalnızca yeni tablolar eklenir; mevcut veriye dokunulmaz.
  //    Etkinlik ve keşif kartı içerikleri uygulamayla gelen JSON'dan okunur (src/data/activities.json,
  //    facts.json); burada yalnızca kullanıcının sonuçları tutulur.
  `
  CREATE TABLE activity_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    activity_id TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    method TEXT NOT NULL,
    outcome TEXT NOT NULL CHECK (outcome IN ('correct', 'incorrect', 'done', 'skipped')),
    created_at INTEGER NOT NULL
  );
  CREATE INDEX idx_activity_lesson ON activity_results (lesson_id, created_at DESC);
  CREATE INDEX idx_activity_method ON activity_results (method);
  CREATE TABLE fact_views (
    fact_id TEXT PRIMARY KEY NOT NULL,
    first_seen_at INTEGER NOT NULL,
    last_seen_at INTEGER NOT NULL,
    times INTEGER NOT NULL DEFAULT 1,
    reaction TEXT CHECK (reaction IN ('like', 'more', 'dislike')),
    answered_correct INTEGER
  );
  `,
];

/** Kullanıcıya ait tablolar (dışa aktarma ve sıfırlama bu listeyi kullanır) */
export const USER_TABLES = [
  'user_settings',
  'user_progress',
  'favorites',
  'card_reviews',
  'quiz_results',
  'quiz_answers',
  'learning_history',
  'user_interests',
  'user_language_levels',
  'daily_plans',
  'activity_results',
  'fact_views',
] as const;
