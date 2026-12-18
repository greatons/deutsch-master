-- =====================================================================
-- Deutsch Master — core schema
-- Content tables are public-read. User tables are private (RLS) and are
-- written only through SECURITY DEFINER functions so XP can't be forged.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Reference / content tables
-- ---------------------------------------------------------------------
create table public.levels (
  level    int primary key,
  name     text not null,
  min_xp   int  not null unique
);

create table public.units (
  id          text primary key,
  level       text not null check (level in ('A1','A2')),
  position    int  not null,
  title       text not null,
  description text not null,
  icon        text not null default 'BookOpen'
);
create unique index units_position_idx on public.units(level, position);

create table public.lessons (
  id         text primary key,
  unit_id    text not null references public.units(id) on delete cascade,
  position   int  not null,
  title      text not null,
  summary    text not null,
  content    jsonb not null,
  practice   jsonb not null,
  xp_reward  int  not null default 25
);
create unique index lessons_unit_position_idx on public.lessons(unit_id, position);

create table public.vocabulary (
  id            int primary key,
  word          text not null,
  article       text not null check (article in ('der','die','das')),
  gender        text not null check (gender in ('masculine','feminine','neuter')),
  plural        text,
  english       text not null,
  example_de    text not null,
  example_en    text not null,
  category      text not null,
  level         text not null check (level in ('A1','A2')),
  pronunciation text,
  audio_url     text,
  is_weak       boolean not null default false,
  constraint vocabulary_article_gender check (
    (article = 'der' and gender = 'masculine') or
    (article = 'die' and gender = 'feminine') or
    (article = 'das' and gender = 'neuter'))
);
create unique index vocabulary_word_article_idx on public.vocabulary(word, article);
create index vocabulary_category_idx on public.vocabulary(category);
create index vocabulary_level_idx on public.vocabulary(level);

create table public.questions (
  id          text primary key,
  lesson_id   text references public.lessons(id) on delete set null,
  type        text not null check (type in ('correction','grammar_mc','fill_article','case_id')),
  prompt      text not null,
  sentence    text,
  translation text,
  options     jsonb not null,
  answer      text not null,
  explanation text not null,
  category    text not null,
  difficulty  int  not null default 1
);
create index questions_lesson_idx on public.questions(lesson_id);
create index questions_category_idx on public.questions(category);

create table public.achievements (
  code        text primary key,
  title       text not null,
  description text not null,
  icon        text not null,
  xp_reward   int  not null default 0,
  sort        int  not null default 0
);

create table public.daily_challenges (
  code        text primary key,
  title       text not null,
  description text not null,
  metric      text not null,
  target      int  not null check (target > 0),
  xp_reward   int  not null default 20
);

-- ---------------------------------------------------------------------
-- User tables
-- ---------------------------------------------------------------------
create table public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  display_name        text,
  email               text,
  avatar_url          text,
  timezone            text not null default 'UTC',
  daily_goal_xp       int  not null default 50 check (daily_goal_xp between 10 and 500),
  theme               text not null default 'system' check (theme in ('system','light','dark')),
  show_on_leaderboard boolean not null default false,
  leaderboard_name    text check (leaderboard_name is null or char_length(leaderboard_name) between 2 and 24),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- "User XP", "user level" and "daily streak" totals.
create table public.user_progress (
  user_id          uuid primary key references auth.users(id) on delete cascade,
  xp_total         int  not null default 0,
  level            int  not null default 1,
  current_streak   int  not null default 0,
  longest_streak   int  not null default 0,
  last_active_date date,
  total_seconds    int  not null default 0,
  updated_at       timestamptz not null default now()
);

-- XP ledger (every XP grant, auditable).
create table public.xp_events (
  id         bigserial primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  source     text not null,
  amount     int  not null,
  ref        text,
  created_at timestamptz not null default now()
);
create index xp_events_user_time_idx on public.xp_events(user_id, created_at desc);
create index xp_events_time_idx on public.xp_events(created_at desc);

-- Learning history per local day (powers streak calendar + weekly chart).
create table public.daily_activity (
  user_id       uuid not null references auth.users(id) on delete cascade,
  activity_date date not null,
  xp            int  not null default 0,
  questions     int  not null default 0,
  correct       int  not null default 0,
  seconds       int  not null default 0,
  sessions      int  not null default 0,
  primary key (user_id, activity_date)
);

create table public.lesson_progress (
  user_id      uuid not null references auth.users(id) on delete cascade,
  lesson_id    text not null references public.lessons(id) on delete cascade,
  completed_at timestamptz,
  best_score   numeric(4,3) not null default 0,
  attempts     int not null default 0,
  primary key (user_id, lesson_id)
);

create table public.quiz_sessions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  mode             text not null,
  lesson_id        text references public.lessons(id) on delete set null,
  total            int  not null default 0,
  correct          int  not null default 0,
  score            numeric(4,3) not null default 0,
  duration_seconds int  not null default 0,
  xp_earned        int  not null default 0,
  completed_at     timestamptz not null default now()
);
create index quiz_sessions_user_time_idx on public.quiz_sessions(user_id, completed_at desc);

create table public.user_answers (
  id              bigserial primary key,
  session_id      uuid not null references public.quiz_sessions(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,
  question_key    text not null,
  question_type   text not null,
  vocab_id        int references public.vocabulary(id) on delete set null,
  question_id     text references public.questions(id) on delete set null,
  category        text not null,
  prompt          text not null,
  correct_answer  text not null,
  selected_answer text not null,
  is_correct      boolean not null,
  time_ms         int not null default 0,
  created_at      timestamptz not null default now()
);
create index user_answers_user_time_idx on public.user_answers(user_id, created_at desc);
create index user_answers_user_key_idx on public.user_answers(user_id, question_key, created_at desc);

create table public.user_mistakes (
  id              bigserial primary key,
  user_id         uuid not null references auth.users(id) on delete cascade,
  question_key    text not null,
  question_type   text not null,
  vocab_id        int references public.vocabulary(id) on delete set null,
  question_id     text references public.questions(id) on delete set null,
  prompt          text not null,
  sentence        text,
  translation     text,
  correct_answer  text not null,
  selected_answer text not null,
  options         jsonb not null default '[]'::jsonb,
  category        text not null,
  explanation     text,
  frequency       int not null default 1,
  correct_streak  int not null default 0,
  first_seen      timestamptz not null default now(),
  last_seen       timestamptz not null default now(),
  resolved_at     timestamptz,
  unique (user_id, question_key)
);
create index user_mistakes_user_open_idx on public.user_mistakes(user_id, resolved_at, last_seen desc);

create table public.vocabulary_mastery (
  user_id         uuid not null references auth.users(id) on delete cascade,
  vocab_id        int  not null references public.vocabulary(id) on delete cascade,
  ease            numeric(4,2) not null default 2.5,
  interval_days   int  not null default 0,
  repetitions     int  not null default 0,
  mastery         int  not null default 0 check (mastery between 0 and 100),
  correct_count   int  not null default 0,
  incorrect_count int  not null default 0,
  due_at          timestamptz not null default now(),
  last_reviewed   timestamptz,
  mastered_at     timestamptz,
  primary key (user_id, vocab_id)
);
create index vocabulary_mastery_due_idx on public.vocabulary_mastery(user_id, due_at);

create table public.grammar_mastery (
  user_id    uuid not null references auth.users(id) on delete cascade,
  category   text not null,
  correct    int  not null default 0,
  total      int  not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, category)
);

create table public.user_achievements (
  user_id          uuid not null references auth.users(id) on delete cascade,
  achievement_code text not null references public.achievements(code) on delete cascade,
  unlocked_at      timestamptz not null default now(),
  primary key (user_id, achievement_code)
);

create table public.user_daily_challenges (
  user_id        uuid not null references auth.users(id) on delete cascade,
  challenge_date date not null,
  challenge_code text not null references public.daily_challenges(code) on delete cascade,
  progress       int  not null default 0,
  target         int  not null,
  completed_at   timestamptz,
  primary key (user_id, challenge_date, challenge_code)
);

create table public.contact_messages (
  id         bigserial primary key,
  user_id    uuid references auth.users(id) on delete set null,
  name       text not null check (char_length(name) between 1 and 100),
  email      text not null check (char_length(email) between 3 and 200 and email like '%@%'),
  message    text not null check (char_length(message) between 5 and 4000),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.levels                enable row level security;
alter table public.units                 enable row level security;
alter table public.lessons               enable row level security;
alter table public.vocabulary            enable row level security;
alter table public.questions             enable row level security;
alter table public.achievements          enable row level security;
alter table public.daily_challenges      enable row level security;
alter table public.profiles              enable row level security;
alter table public.user_progress         enable row level security;
alter table public.xp_events             enable row level security;
alter table public.daily_activity        enable row level security;
alter table public.lesson_progress       enable row level security;
alter table public.quiz_sessions         enable row level security;
alter table public.user_answers          enable row level security;
alter table public.user_mistakes         enable row level security;
alter table public.vocabulary_mastery    enable row level security;
alter table public.grammar_mastery       enable row level security;
alter table public.user_achievements     enable row level security;
alter table public.user_daily_challenges enable row level security;
alter table public.contact_messages      enable row level security;

-- Public content: read-only for everyone (guests can preview lessons).
create policy "content readable" on public.levels           for select to anon, authenticated using (true);
create policy "content readable" on public.units            for select to anon, authenticated using (true);
create policy "content readable" on public.lessons          for select to anon, authenticated using (true);
create policy "content readable" on public.vocabulary       for select to anon, authenticated using (true);
create policy "content readable" on public.questions        for select to anon, authenticated using (true);
create policy "content readable" on public.achievements     for select to anon, authenticated using (true);
create policy "content readable" on public.daily_challenges for select to anon, authenticated using (true);

-- Private user data: each user can read only their own rows.
create policy "own profile read"   on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "own rows" on public.user_progress         for select to authenticated using (user_id = auth.uid());
create policy "own rows" on public.xp_events             for select to authenticated using (user_id = auth.uid());
create policy "own rows" on public.daily_activity        for select to authenticated using (user_id = auth.uid());
create policy "own rows" on public.lesson_progress       for select to authenticated using (user_id = auth.uid());
create policy "own rows" on public.quiz_sessions         for select to authenticated using (user_id = auth.uid());
create policy "own rows" on public.user_answers          for select to authenticated using (user_id = auth.uid());
create policy "own rows" on public.user_mistakes         for select to authenticated using (user_id = auth.uid());
create policy "own rows" on public.vocabulary_mastery    for select to authenticated using (user_id = auth.uid());
create policy "own rows" on public.grammar_mastery       for select to authenticated using (user_id = auth.uid());
create policy "own rows" on public.user_achievements     for select to authenticated using (user_id = auth.uid());
create policy "own rows" on public.user_daily_challenges for select to authenticated using (user_id = auth.uid());

-- Users may remove a mistake from their review list (only resolved_at is writable).
create policy "own mistakes resolve" on public.user_mistakes for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Contact form: anyone can submit, nobody can read via the API.
create policy "contact insert" on public.contact_messages for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

-- Column-level privileges: lock down writes beyond what RLS allows.
revoke insert, update, delete on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant update (display_name, timezone, daily_goal_xp, theme, show_on_leaderboard, leaderboard_name, updated_at)
  on public.profiles to authenticated;
grant update (resolved_at) on public.user_mistakes to authenticated;
grant insert (user_id, name, email, message) on public.contact_messages to anon, authenticated;
grant usage on sequence public.contact_messages_id_seq to anon, authenticated;
revoke select on public.contact_messages from anon, authenticated;
