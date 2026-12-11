-- Nuvio — Supabase/PostgreSQL ilk şema TASLAĞI.
-- DURUM: Gerçek bir Supabase projesine UYGULANMADI (hesap/proje yok). Yalnızca yerel PostgreSQL 16 üzerinde,
-- Supabase'in auth.uid() işlevini taklit eden sahte bir `auth` şemasıyla sözdizimi ve RLS yalıtımı denendi
-- (supabase/tests/rls_test.sql). Mobil uygulama bu sürümde tamamen çevrimdışıdır; bu tabloları henüz kullanmaz.
-- Kurallar: kullanıcı tablolarında RLS açık; istemcide yalnızca anon/publishable anahtar; service_role asla istemcide.

-- ---------- Ortak türler ----------
create type content_status as enum (
  'draft', 'source_checked', 'fact_checked', 'editor_review', 'approved', 'published', 'needs_update', 'rejected'
);
create type license_class as enum (
  'CC0', 'CC-BY', 'CC-BY-SA', 'CC-BY-NC', 'CC-BY-ND', 'ALL-RIGHTS-RESERVED', 'MIXED', 'UNKNOWN'
);
create type cefr_level as enum ('A1', 'A2', 'B1', 'B2', 'C1', 'C2');
create type srs_grade as enum ('again', 'hard', 'good', 'easy');

-- ---------- İçerik ağacı ----------
create table categories (
  id text primary key,
  title text not null,
  description text not null default '',
  sort_order int not null default 0,
  archived boolean not null default false,
  updated_at timestamptz not null default now()
);

create table topics (
  id text primary key,
  category_id text not null references categories(id),
  title text not null,
  description text not null default '',
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);
create index topics_category_idx on topics(category_id, sort_order);

create table micro_topics (
  id text primary key,
  topic_id text not null references topics(id),
  title text not null,
  sort_order int not null default 0
);

-- ---------- Kaynak ve lisans ----------
create table licenses (
  id text primary key,                         -- örn. 'CC-BY-4.0', 'UNKNOWN'
  class license_class not null,
  name text not null,
  url text,
  commercial_use boolean,                      -- null = bilinmiyor
  derivatives_allowed boolean,
  attribution_required boolean,
  checked_at date
);

create table sources (
  id text primary key,
  type text not null,
  title text not null,
  authors text,
  year int,
  venue text,
  doi text,
  url text,
  license_id text not null default 'UNKNOWN' references licenses(id),
  usage text not null default 'reference_only' check (usage in ('reference_only', 'licensed_reuse')),
  check_status text not null default 'not_checked' check (check_status in ('passed', 'failed', 'not_checkable', 'not_checked')),
  checked_at timestamptz
);

-- ---------- İçerik öğeleri ----------
create table content_items (
  id text primary key,
  topic_id text not null references topics(id),
  micro_topic_id text references micro_topics(id),
  kind text not null default 'lesson',          -- lesson, flashcard_set, quiz, ...
  title text not null,
  summary text not null default '',
  objective text not null default '',
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  cefr cefr_level,                              -- yalnızca dil içerikleri için
  language text,                                -- 'en', 'de', 'fr', 'es'
  minutes int not null check (minutes between 1 and 30),
  status content_status not null default 'draft',
  origin text not null default 'ai_draft' check (origin in ('ai_draft', 'human', 'deck', 'import')),
  version int not null default 1,
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  -- Yapay zekâ taslağı insan incelemesi olmadan yayınlanamaz (aşağıdaki tetikleyici de denetler).
  constraint published_has_date check (status <> 'published' or published_at is not null)
);
create index content_items_topic_idx on content_items(topic_id, status);
create index content_items_updated_idx on content_items(updated_at, id);   -- cursor sayfalama

create table content_blocks (
  id bigint generated always as identity primary key,
  content_id text not null references content_items(id) on delete cascade,
  sort_order int not null,
  kind text not null default 'text',            -- text, example, card, audio, image
  heading text,
  body text not null,
  extra jsonb not null default '{}'::jsonb,
  unique (content_id, sort_order)
);

create table questions (
  id text primary key,
  content_id text not null references content_items(id) on delete cascade,
  kind text not null default 'single_choice',   -- single_choice, true_false, ...
  prompt text not null,
  explanation text not null default ''           -- cevap gerekçesi
);

create table answer_options (
  id bigint generated always as identity primary key,
  question_id text not null references questions(id) on delete cascade,
  sort_order int not null,
  label text not null,
  is_correct boolean not null default false,
  unique (question_id, sort_order)
);

create table source_claims (                     -- hangi iddia hangi kaynağa dayanıyor
  id bigint generated always as identity primary key,
  content_id text not null references content_items(id) on delete cascade,
  source_id text not null references sources(id),
  claim text not null,
  locator text                                   -- sayfa, bölüm vb.
);

create table media_assets (
  id text primary key,
  content_id text references content_items(id) on delete set null,
  storage_path text not null,
  mime text not null,
  license_id text not null default 'UNKNOWN' references licenses(id),
  attribution text,
  source_url text
);

create table content_reviews (
  id bigint generated always as identity primary key,
  content_id text not null references content_items(id) on delete cascade,
  from_status content_status not null,
  to_status content_status not null,
  reviewer text not null,                        -- insan editör
  note text,
  created_at timestamptz not null default now()
);

-- Yayın kuralı: 'approved' / 'published' durumuna geçmek için content_reviews içinde
-- aynı geçişe ait bir insan inceleme kaydı olmalı.
create function enforce_publish_review() returns trigger language plpgsql as $$
begin
  if new.status in ('approved', 'published') and new.status is distinct from old.status then
    if not exists (
      select 1 from content_reviews r where r.content_id = new.id and r.to_status = new.status
    ) then
      raise exception 'İçerik % için % durumuna geçiş kaydı (content_reviews) yok', new.id, new.status;
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger content_items_publish_guard before update on content_items
  for each row execute function enforce_publish_review();

-- ---------- Kullanıcı verisi (RLS: yalnızca sahibi) ----------
create table user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_minutes int not null default 10 check (daily_minutes in (5, 10, 15, 20)),
  show_streak boolean not null default true,
  theme text not null default 'system',
  onboarding_done boolean not null default false,
  updated_at timestamptz not null default now()
);

create table user_interests (
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id text not null references categories(id),
  primary key (user_id, category_id)
);

create table user_language_levels (
  user_id uuid not null references auth.users(id) on delete cascade,
  language text not null check (language in ('en', 'de', 'fr', 'es')),
  level cefr_level not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, language)
);

create table learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  started_at timestamptz not null,
  ended_at timestamptz,
  kind text not null,                            -- lesson, cards, quiz, review
  content_id text references content_items(id) on delete set null
);

create table user_content_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  content_id text not null references content_items(id) on delete cascade,
  progress real not null default 0 check (progress between 0 and 1),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, content_id)
);

create table review_schedule (                   -- SM-2 kart durumu
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id text not null,
  ease real not null default 2.5 check (ease >= 1.3),
  interval_days real not null default 0 check (interval_days between 0 and 365),
  reps int not null default 0,
  lapses int not null default 0,
  last_grade srs_grade,
  due_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, card_id)
);
create index review_schedule_due_idx on review_schedule(user_id, due_at);

create table favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('lesson', 'card')),
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);

create table daily_plans (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  plan jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);

-- Çevrimdışı eşitleme kuyruğu: istemci her işleme benzersiz client_op_id verir;
-- aynı işlem iki kez gelirse unique kısıt nedeniyle yinelenmez (idempotent).
create table sync_queue (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  client_op_id uuid not null,
  op text not null,                              -- örn. 'review_card', 'complete_lesson'
  payload jsonb not null,
  client_ts timestamptz not null,
  received_at timestamptz not null default now(),
  applied_at timestamptz,
  unique (user_id, client_op_id)
);

-- ---------- RLS ----------
-- İçerik: anonim ve oturum açmış kullanıcılar yalnızca yayınlanmış içeriği okuyabilir. Yazma yalnızca service_role
-- (sunucu tarafı içe aktarma betiği) ile yapılır; istemciye hiçbir yazma politikası verilmez.
alter table categories enable row level security;
alter table topics enable row level security;
alter table micro_topics enable row level security;
alter table licenses enable row level security;
alter table sources enable row level security;
alter table content_items enable row level security;
alter table content_blocks enable row level security;
alter table questions enable row level security;
alter table answer_options enable row level security;
alter table source_claims enable row level security;
alter table media_assets enable row level security;
alter table content_reviews enable row level security;   -- hiçbir istemci politikası yok: yalnızca sunucu

create policy read_categories on categories for select to anon, authenticated using (not archived);
create policy read_topics on topics for select to anon, authenticated using (true);
create policy read_micro_topics on micro_topics for select to anon, authenticated using (true);
create policy read_licenses on licenses for select to anon, authenticated using (true);
create policy read_sources on sources for select to anon, authenticated using (true);
create policy read_published_items on content_items for select to anon, authenticated using (status = 'published');
create policy read_published_blocks on content_blocks for select to anon, authenticated
  using (exists (select 1 from content_items c where c.id = content_id and c.status = 'published'));
create policy read_published_questions on questions for select to anon, authenticated
  using (exists (select 1 from content_items c where c.id = content_id and c.status = 'published'));
create policy read_published_options on answer_options for select to anon, authenticated
  using (exists (select 1 from questions q join content_items c on c.id = q.content_id where q.id = question_id and c.status = 'published'));
create policy read_published_claims on source_claims for select to anon, authenticated
  using (exists (select 1 from content_items c where c.id = content_id and c.status = 'published'));
create policy read_published_media on media_assets for select to anon, authenticated
  using (exists (select 1 from content_items c where c.id = content_id and c.status = 'published'));

-- Kullanıcı tabloları: her işlemde user_id = auth.uid().
do $$
declare t text;
begin
  foreach t in array array['user_profiles', 'user_interests', 'user_language_levels', 'learning_sessions',
                           'user_content_progress', 'review_schedule', 'favorites', 'daily_plans', 'sync_queue']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
    execute format(
      'create policy own_rows on %I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;
