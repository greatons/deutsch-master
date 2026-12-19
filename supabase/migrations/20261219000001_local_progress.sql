-- =====================================================================
-- Deutsch Master — switch to on-device progress (no accounts)
-- Learning progress is now saved on each learner's device, so the
-- account and progress tables/functions are removed. The database keeps:
--   • lesson content (levels, units, lessons, vocabulary, questions,
--     achievements, daily_challenges) — public, read-only
--   • contact_messages — insert-only from the contact form
-- Safe to run more than once.
-- =====================================================================

drop trigger if exists on_auth_user_created on auth.users;

drop table if exists
  public.user_daily_challenges, public.user_achievements, public.grammar_mastery, public.vocabulary_mastery,
  public.user_mistakes, public.user_answers, public.quiz_sessions, public.lesson_progress, public.daily_activity,
  public.xp_events, public.user_progress, public.profiles
  cascade;

drop function if exists
  public.handle_new_user(), public.ensure_profile(), public.touch_updated_at(),
  public.ensure_daily_challenges(uuid, date), public.get_daily_challenges(), public.complete_quiz(jsonb),
  public.mark_vocab_mastered(int), public.reset_progress(), public.get_leaderboard(text),
  public.level_for_xp(int), public.safe_tz(text)
  cascade;

-- Contact form no longer links messages to accounts.
drop policy if exists "contact insert" on public.contact_messages;
create policy "contact insert" on public.contact_messages for insert to anon, authenticated
  with check (user_id is null);
