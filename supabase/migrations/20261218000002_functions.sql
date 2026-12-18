-- =====================================================================
-- Deutsch Master — server-side logic (authoritative XP, SRS, streaks)
-- =====================================================================

-- Returns a valid IANA timezone or 'UTC'.
create or replace function public.safe_tz(tz text) returns text
language sql stable set search_path = public, pg_catalog as $$
  select coalesce((select name from pg_timezone_names where name = tz limit 1), 'UTC');
$$;

create or replace function public.level_for_xp(p_xp int) returns int
language sql stable set search_path = public as $$
  select coalesce(max(level), 1) from public.levels where min_xp <= greatest(p_xp, 0);
$$;

-- ---------------------------------------------------------------------
-- New user bootstrap (fires when Supabase Auth creates a user)
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
  ) on conflict (id) do nothing;
  insert into public.user_progress (user_id) values (new.id) on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keeps Google name/avatar fresh on re-login and guarantees rows exist.
create or replace function public.ensure_profile() returns void
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); u record;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  select * into u from auth.users where id = v_uid;
  insert into public.profiles (id, display_name, email, avatar_url)
  values (v_uid,
    coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', split_part(u.email, '@', 1)),
    u.email,
    coalesce(u.raw_user_meta_data->>'avatar_url', u.raw_user_meta_data->>'picture'))
  on conflict (id) do update set
    email = excluded.email,
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url);
  insert into public.user_progress (user_id) values (v_uid) on conflict do nothing;
end $$;

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Daily challenges: 3 per user per local day, picked deterministically.
-- ---------------------------------------------------------------------
create or replace function public.ensure_daily_challenges(p_uid uuid, p_date date) returns void
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.user_daily_challenges where user_id = p_uid and challenge_date = p_date) then
    return;
  end if;
  insert into public.user_daily_challenges (user_id, challenge_date, challenge_code, target)
  select p_uid, p_date, c.code, c.target
  from public.daily_challenges c
  order by md5(p_uid::text || p_date::text || c.code)
  limit 3
  on conflict do nothing;
end $$;

create or replace function public.get_daily_challenges()
returns table (challenge_code text, title text, description text, progress int, target int,
               xp_reward int, completed_at timestamptz, challenge_date date)
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_tz text; v_today date;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  select public.safe_tz(timezone) into v_tz from public.profiles where id = v_uid;
  v_today := (now() at time zone coalesce(v_tz, 'UTC'))::date;
  perform public.ensure_daily_challenges(v_uid, v_today);
  return query
    select u.challenge_code, c.title, c.description, u.progress, u.target, c.xp_reward, u.completed_at, u.challenge_date
    from public.user_daily_challenges u join public.daily_challenges c on c.code = u.challenge_code
    where u.user_id = v_uid and u.challenge_date = v_today
    order by c.code;
end $$;

-- ---------------------------------------------------------------------
-- complete_quiz: records a finished quiz and applies every reward rule.
-- Payload:
-- { mode, lesson_id?, duration_seconds,
--   answers: [{ key, type, vocab_id?, question_id?, category, prompt, sentence?, translation?,
--               options[], correct, selected, explanation?, time_ms }] }
-- ---------------------------------------------------------------------
create or replace function public.complete_quiz(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_tz text;
  v_today date;
  v_day_start timestamptz;
  v_mode text := coalesce(p->>'mode', 'practice');
  v_lesson text := nullif(p->>'lesson_id', '');
  v_duration int := least(greatest(coalesce((p->>'duration_seconds')::int, 0), 0), 7200);
  v_session uuid;
  a jsonb;
  v_key text; v_type text; v_vocab int; v_qid text; v_cat text;
  v_selected text; v_correct_answer text; v_is_correct boolean; v_time int;
  v_total int := 0; v_correct int := 0;
  v_answer_xp int := 0; v_answer_xp_today int;
  v_amount int;
  v_cap constant int := 400;
  v_lesson_xp int := 0; v_perfect_xp int := 0; v_mastery_xp int := 0; v_review_xp int := 0;
  v_challenge_xp int := 0; v_bonus_xp int := 0; v_ach_xp int := 0; v_session_xp int;
  v_new_words int := 0; v_newly_mastered int := 0; v_mistakes_fixed int := 0;
  v_score numeric; v_passed boolean := false; v_first_completion boolean := false;
  v_perfect boolean := false;
  v_unit text;
  m record;
  q int; n_ease numeric; n_int int; n_reps int; n_mastery int;
  v_prog record;
  v_new_streak int; v_new_longest int;
  v_new_ach text[] := '{}';
  v_done_challenges text[] := '{}';
  v_level_before int; v_level_after int; v_xp_total int;
  v_confusable constant text[] := array['der','die','das','den','dem','des','ein','eine','einen','einem','einer','eines',
                                        'kein','keine','keinen','keinem','keiner','nominativ','akkusativ','dativ','genitiv',
                                        'masculine','feminine','neuter'];
  r record;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  if jsonb_typeof(p->'answers') is distinct from 'array' or jsonb_array_length(p->'answers') = 0 then
    raise exception 'answers required';
  end if;
  if jsonb_array_length(p->'answers') > 100 then raise exception 'too many answers'; end if;
  if v_mode not in ('practice','lesson','article','translation','gender','cases','definite','indefinite',
                    'correction','grammar','flashcards','mixed','mistakes','timed','mastery','review','daily') then
    raise exception 'invalid mode %', v_mode;
  end if;
  if v_lesson is not null and not exists (select 1 from public.lessons where id = v_lesson) then
    v_lesson := null;
  end if;

  perform public.ensure_profile();
  select public.safe_tz(timezone) into v_tz from public.profiles where id = v_uid;
  v_today := (now() at time zone v_tz)::date;
  v_day_start := v_today::timestamp at time zone v_tz;

  select coalesce(sum(amount), 0) into v_answer_xp_today
  from public.xp_events where user_id = v_uid and source = 'answer' and created_at >= v_day_start;

  insert into public.quiz_sessions (user_id, mode, lesson_id, duration_seconds)
  values (v_uid, v_mode, v_lesson, v_duration) returning id into v_session;

  for a in select * from jsonb_array_elements(p->'answers') loop
    v_key := left(coalesce(a->>'key', ''), 200);
    v_type := left(coalesce(a->>'type', 'grammar_mc'), 30);
    v_vocab := nullif(a->>'vocab_id', '')::int;
    v_qid := nullif(a->>'question_id', '');
    v_cat := left(coalesce(nullif(a->>'category', ''), 'general'), 60);
    v_selected := left(coalesce(a->>'selected', ''), 200);
    v_correct_answer := left(coalesce(a->>'correct', ''), 200);
    v_time := least(greatest(coalesce((a->>'time_ms')::int, 0), 0), 600000);
    if v_key = '' then continue; end if;

    if v_vocab is not null and not exists (select 1 from public.vocabulary where id = v_vocab) then v_vocab := null; end if;
    if v_qid is not null and not exists (select 1 from public.questions where id = v_qid) then v_qid := null; end if;

    -- Authoritative answer keys where the server can know them.
    if v_qid is not null then
      select answer into v_correct_answer from public.questions where id = v_qid;
    elsif v_vocab is not null and v_type = 'article' then
      select article into v_correct_answer from public.vocabulary where id = v_vocab;
    elsif v_vocab is not null and v_type = 'gender' then
      select gender into v_correct_answer from public.vocabulary where id = v_vocab;
    end if;

    v_is_correct := lower(trim(v_selected)) = lower(trim(v_correct_answer));
    v_total := v_total + 1;
    if v_is_correct then v_correct := v_correct + 1; end if;

    -- XP for correct answers: once per question per day, capped daily.
    if v_is_correct and not exists (
      select 1 from public.user_answers
      where user_id = v_uid and question_key = v_key and is_correct and created_at >= v_day_start
    ) then
      v_amount := case when v_type = 'flashcard' then 2 else 5 end;
      if v_answer_xp_today + v_answer_xp + v_amount <= v_cap then
        v_answer_xp := v_answer_xp + v_amount;
      end if;
    end if;

    insert into public.user_answers (session_id, user_id, question_key, question_type, vocab_id, question_id,
      category, prompt, correct_answer, selected_answer, is_correct, time_ms)
    values (v_session, v_uid, v_key, v_type, v_vocab, v_qid, v_cat, left(coalesce(a->>'prompt', ''), 500),
      v_correct_answer, v_selected, v_is_correct, v_time);

    -- Mistake tracking
    if not v_is_correct then
      insert into public.user_mistakes (user_id, question_key, question_type, vocab_id, question_id, prompt, sentence,
        translation, correct_answer, selected_answer, options, category, explanation)
      values (v_uid, v_key, v_type, v_vocab, v_qid, left(coalesce(a->>'prompt', ''), 500), left(a->>'sentence', 500),
        left(a->>'translation', 500), v_correct_answer, v_selected,
        case when jsonb_typeof(a->'options') = 'array' then a->'options' else '[]'::jsonb end,
        v_cat, left(a->>'explanation', 1500))
      on conflict (user_id, question_key) do update set
        frequency = public.user_mistakes.frequency + 1,
        correct_streak = 0,
        selected_answer = excluded.selected_answer,
        options = excluded.options,
        last_seen = now(),
        resolved_at = null;
    else
      update public.user_mistakes set
        correct_streak = correct_streak + 1,
        last_seen = now(),
        resolved_at = case when correct_streak + 1 >= 3 then now() else resolved_at end
      where user_id = v_uid and question_key = v_key and resolved_at is null;
      if found and v_mode = 'mistakes' then v_mistakes_fixed := v_mistakes_fixed + 1; end if;
    end if;

    -- Confusion tracking (e.g. der vs das, Akkusativ vs Dativ)
    if not v_is_correct and lower(v_selected) = any(v_confusable) and lower(v_correct_answer) = any(v_confusable) then
      insert into public.grammar_mastery (user_id, category, correct, total)
      values (v_uid, 'confusion:' || least(lower(v_selected), lower(v_correct_answer)) || '-' ||
                     greatest(lower(v_selected), lower(v_correct_answer)), 0, 1)
      on conflict (user_id, category) do update set total = public.grammar_mastery.total + 1, updated_at = now();
    end if;

    -- Grammar / topic mastery
    insert into public.grammar_mastery (user_id, category, correct, total)
    values (v_uid, v_cat, case when v_is_correct then 1 else 0 end, 1)
    on conflict (user_id, category) do update set
      correct = public.grammar_mastery.correct + case when v_is_correct then 1 else 0 end,
      total = public.grammar_mastery.total + 1,
      updated_at = now();

    -- Vocabulary spaced repetition (SM-2 inspired; mirrors src/lib/srs.ts)
    if v_vocab is not null then
      insert into public.vocabulary_mastery (user_id, vocab_id) values (v_uid, v_vocab) on conflict do nothing;
      select * into m from public.vocabulary_mastery where user_id = v_uid and vocab_id = v_vocab for update;
      q := case when not v_is_correct then 1 when v_time > 0 and v_time < 6000 then 5 else 4 end;
      if q < 3 then
        n_reps := 0; n_int := 0; n_mastery := greatest(0, m.mastery - 30);
      else
        n_reps := m.repetitions + 1;
        n_int := case when n_reps = 1 then 1 when n_reps = 2 then 3
                      else round(greatest(1, m.interval_days) * m.ease)::int end;
        n_mastery := least(100, m.mastery + case when q = 5 then 25 else 20 end);
      end if;
      n_ease := m.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
      n_ease := round(greatest(1.3, least(3.0, n_ease)), 2);
      n_int := least(n_int, 180);

      if v_is_correct and m.correct_count = 0 then v_new_words := v_new_words + 1; end if;

      update public.vocabulary_mastery set
        ease = n_ease, interval_days = n_int, repetitions = n_reps, mastery = n_mastery,
        correct_count = correct_count + case when v_is_correct then 1 else 0 end,
        incorrect_count = incorrect_count + case when v_is_correct then 0 else 1 end,
        due_at = case when n_int = 0 then now() + interval '10 minutes' else now() + make_interval(days => n_int) end,
        last_reviewed = now(),
        mastered_at = case
          when n_mastery >= 80 and n_reps >= 3 then coalesce(mastered_at, now())
          else null end
      where user_id = v_uid and vocab_id = v_vocab;

      if n_mastery >= 80 and n_reps >= 3 and m.mastered_at is null then
        v_newly_mastered := v_newly_mastered + 1;
      end if;
    end if;
  end loop;

  if v_total = 0 then raise exception 'no valid answers'; end if;
  v_score := round(v_correct::numeric / v_total, 3);
  v_perfect := v_total >= 5 and v_correct = v_total;

  -- Lesson completion
  if v_lesson is not null then
    v_passed := v_score >= 0.7;
    select (completed_at is null) into v_first_completion
    from public.lesson_progress where user_id = v_uid and lesson_id = v_lesson;
    v_first_completion := coalesce(v_first_completion, true) and v_passed;
    insert into public.lesson_progress (user_id, lesson_id, completed_at, best_score, attempts)
    values (v_uid, v_lesson, case when v_passed then now() end, v_score, 1)
    on conflict (user_id, lesson_id) do update set
      completed_at = coalesce(public.lesson_progress.completed_at, excluded.completed_at),
      best_score = greatest(public.lesson_progress.best_score, excluded.best_score),
      attempts = public.lesson_progress.attempts + 1;
    if v_first_completion then
      select xp_reward into v_lesson_xp from public.lessons where id = v_lesson;
    end if;
    select unit_id into v_unit from public.lessons where id = v_lesson;
  end if;

  -- Perfect quiz bonus: once per mode/lesson per day
  if v_perfect and not exists (
    select 1 from public.xp_events where user_id = v_uid and source = 'perfect'
      and ref = v_mode || ':' || coalesce(v_lesson, '') and created_at >= v_day_start
  ) then
    v_perfect_xp := 20;
  end if;

  -- Review session bonus: once per day
  if v_mode in ('mistakes', 'review') and v_total >= 5 and not exists (
    select 1 from public.xp_events where user_id = v_uid and source = 'review' and created_at >= v_day_start
  ) then
    v_review_xp := 15;
  end if;

  v_mastery_xp := v_newly_mastered * 10;

  insert into public.xp_events (user_id, source, amount, ref)
  select v_uid, s.source, s.amount, s.ref from (values
    ('answer', v_answer_xp, v_session::text),
    ('lesson', v_lesson_xp, v_lesson),
    ('perfect', v_perfect_xp, v_mode || ':' || coalesce(v_lesson, '')),
    ('review', v_review_xp, v_session::text),
    ('mastery', v_mastery_xp, v_session::text)
  ) as s(source, amount, ref) where s.amount > 0;

  v_session_xp := v_answer_xp + v_lesson_xp + v_perfect_xp + v_review_xp + v_mastery_xp;

  -- Streak (in the user's own timezone)
  select * into v_prog from public.user_progress where user_id = v_uid for update;
  v_level_before := v_prog.level;
  if v_prog.last_active_date = v_today then
    v_new_streak := v_prog.current_streak;
  elsif v_prog.last_active_date = v_today - 1 then
    v_new_streak := v_prog.current_streak + 1;
  else
    v_new_streak := 1;
  end if;
  v_new_longest := greatest(v_prog.longest_streak, v_new_streak);

  -- Daily challenges
  perform public.ensure_daily_challenges(v_uid, v_today);
  for r in
    select u.challenge_code, u.progress, u.target, u.completed_at, c.metric, c.xp_reward
    from public.user_daily_challenges u join public.daily_challenges c on c.code = u.challenge_code
    where u.user_id = v_uid and u.challenge_date = v_today
    for update of u
  loop
    if r.completed_at is not null then continue; end if;
    v_amount := case r.metric
      when 'questions_answered' then v_total
      when 'correct_answers' then v_correct
      when 'new_words' then v_new_words
      when 'mistakes_reviewed' then v_mistakes_fixed
      when 'lesson_completed' then case when v_passed then 1 else 0 end
      when 'akkusativ_lesson' then case when v_passed and v_unit = 'a1-u3' then 1 else 0 end
      when 'dativ_lesson' then case when v_passed and v_unit = 'a1-u4' then 1 else 0 end
      when 'mixed_80' then case when v_mode = 'mixed' and v_total >= 10 and v_score >= 0.8 then 1 else 0 end
      when 'perfect_quiz' then case when v_perfect then 1 else 0 end
      when 'timed_session' then case when v_mode = 'timed' then 1 else 0 end
      when 'xp_earned' then v_session_xp
      else 0 end;
    if v_amount > 0 then
      update public.user_daily_challenges set
        progress = least(r.target, r.progress + v_amount),
        completed_at = case when r.progress + v_amount >= r.target then now() else null end
      where user_id = v_uid and challenge_date = v_today and challenge_code = r.challenge_code;
      if r.progress + v_amount >= r.target then
        v_challenge_xp := v_challenge_xp + r.xp_reward;
        v_done_challenges := v_done_challenges || r.challenge_code;
        insert into public.xp_events (user_id, source, amount, ref) values (v_uid, 'challenge', r.xp_reward, r.challenge_code);
      end if;
    end if;
  end loop;

  if cardinality(v_done_challenges) > 0
     and not exists (select 1 from public.user_daily_challenges
                     where user_id = v_uid and challenge_date = v_today and completed_at is null)
     and not exists (select 1 from public.xp_events where user_id = v_uid and source = 'daily_bonus' and created_at >= v_day_start)
  then
    v_bonus_xp := 50;
    insert into public.xp_events (user_id, source, amount, ref) values (v_uid, 'daily_bonus', 50, v_today::text);
  end if;

  v_xp_total := v_prog.xp_total + v_session_xp + v_challenge_xp + v_bonus_xp;

  update public.user_progress set
    current_streak = v_new_streak,
    longest_streak = v_new_longest,
    last_active_date = v_today,
    total_seconds = total_seconds + v_duration,
    xp_total = v_xp_total,
    updated_at = now()
  where user_id = v_uid;

  -- Achievements
  with stats as (
    select
      (select count(*) from public.quiz_sessions where user_id = v_uid) as quizzes,
      (select count(*) from public.lesson_progress where user_id = v_uid and completed_at is not null) as lessons,
      (select count(*) from public.vocabulary_mastery where user_id = v_uid and mastery >= 40) as learned,
      (select count(*) from public.vocabulary_mastery where user_id = v_uid and mastered_at is not null) as mastered,
      (select count(*) from public.user_answers where user_id = v_uid) as answers,
      (select count(*) from public.user_answers where user_id = v_uid and question_type = 'article') as art_total,
      (select count(*) from public.user_answers where user_id = v_uid and question_type = 'article' and is_correct) as art_correct,
      (select count(*) from public.user_answers a join public.quiz_sessions s on s.id = a.session_id
        where a.user_id = v_uid and s.mode = 'mistakes' and a.is_correct) as fixed,
      (select count(*) = 0 from public.lessons l
        where l.unit_id in ('a1-u2','a1-u3','a1-u4','a1-u5')
          and not exists (select 1 from public.lesson_progress lp where lp.user_id = v_uid and lp.lesson_id = l.id and lp.completed_at is not null)
      ) as cases_done
  ),
  earned as (
    select code from public.achievements, stats where
      (code = 'first_quiz' and quizzes >= 1) or
      (code = 'first_lesson' and lessons >= 1) or
      (code = 'first_perfect' and v_perfect) or
      (code = 'words_100' and learned >= 100) or
      (code = 'streak_7' and v_new_streak >= 7) or
      (code = 'streak_30' and v_new_streak >= 30) or
      (code = 'article_master' and art_total >= 100 and art_correct::numeric / greatest(art_total, 1) >= 0.9) or
      (code = 'case_champion' and cases_done) or
      (code = 'questions_500' and answers >= 500) or
      (code = 'vocab_expert' and mastered >= 300) or
      (code = 'mistake_fixer' and fixed >= 25) or
      (code = 'xp_1000' and v_xp_total >= 1000)
  ),
  ins as (
    insert into public.user_achievements (user_id, achievement_code)
    select v_uid, code from earned
    on conflict do nothing
    returning achievement_code
  )
  select coalesce(array_agg(achievement_code), '{}') into v_new_ach from ins;

  if cardinality(v_new_ach) > 0 then
    select coalesce(sum(xp_reward), 0) into v_ach_xp from public.achievements where code = any(v_new_ach);
    if v_ach_xp > 0 then
      insert into public.xp_events (user_id, source, amount, ref) values (v_uid, 'achievement', v_ach_xp, array_to_string(v_new_ach, ','));
      v_xp_total := v_xp_total + v_ach_xp;
    end if;
  end if;

  v_level_after := public.level_for_xp(v_xp_total);
  update public.user_progress set xp_total = v_xp_total, level = v_level_after where user_id = v_uid;

  update public.quiz_sessions set total = v_total, correct = v_correct, score = v_score,
    xp_earned = v_session_xp + v_challenge_xp + v_bonus_xp + v_ach_xp
  where id = v_session;

  insert into public.daily_activity (user_id, activity_date, xp, questions, correct, seconds, sessions)
  values (v_uid, v_today, v_session_xp + v_challenge_xp + v_bonus_xp + v_ach_xp, v_total, v_correct, v_duration, 1)
  on conflict (user_id, activity_date) do update set
    xp = public.daily_activity.xp + excluded.xp,
    questions = public.daily_activity.questions + excluded.questions,
    correct = public.daily_activity.correct + excluded.correct,
    seconds = public.daily_activity.seconds + excluded.seconds,
    sessions = public.daily_activity.sessions + 1;

  return jsonb_build_object(
    'session_id', v_session,
    'total', v_total,
    'correct', v_correct,
    'score', v_score,
    'xp', jsonb_build_object(
      'answers', v_answer_xp, 'lesson', v_lesson_xp, 'perfect', v_perfect_xp, 'review', v_review_xp,
      'mastery', v_mastery_xp, 'challenges', v_challenge_xp, 'daily_bonus', v_bonus_xp, 'achievements', v_ach_xp,
      'total', v_session_xp + v_challenge_xp + v_bonus_xp + v_ach_xp),
    'answer_cap_reached', v_answer_xp_today + v_answer_xp >= v_cap,
    'xp_total', v_xp_total,
    'level_before', v_level_before,
    'level_after', v_level_after,
    'streak', v_new_streak,
    'longest_streak', v_new_longest,
    'lesson_passed', v_passed,
    'lesson_first_completion', v_first_completion,
    'new_words', v_new_words,
    'newly_mastered', v_newly_mastered,
    'new_achievements', to_jsonb(v_new_ach),
    'completed_challenges', to_jsonb(v_done_challenges)
  );
end $$;

-- ---------------------------------------------------------------------
-- Manual mastery: user marks a word as known (no XP to prevent farming).
-- ---------------------------------------------------------------------
create or replace function public.mark_vocab_mastered(p_vocab_id int) returns void
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  if not exists (select 1 from public.vocabulary where id = p_vocab_id) then raise exception 'unknown word'; end if;
  insert into public.vocabulary_mastery (user_id, vocab_id, repetitions, mastery, interval_days, due_at, last_reviewed, mastered_at)
  values (v_uid, p_vocab_id, 3, 100, 30, now() + interval '30 days', now(), now())
  on conflict (user_id, vocab_id) do update set
    repetitions = greatest(public.vocabulary_mastery.repetitions, 3),
    mastery = 100, interval_days = greatest(public.vocabulary_mastery.interval_days, 30),
    due_at = now() + interval '30 days', last_reviewed = now(),
    mastered_at = coalesce(public.vocabulary_mastery.mastered_at, now());
  update public.user_mistakes set resolved_at = now()
  where user_id = v_uid and vocab_id = p_vocab_id and resolved_at is null;
end $$;

-- ---------------------------------------------------------------------
-- Reset progress: wipes ONLY the caller's learning data, atomically.
-- Profile and Google account are kept.
-- ---------------------------------------------------------------------
create or replace function public.reset_progress() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  delete from public.user_answers          where user_id = v_uid;
  delete from public.quiz_sessions         where user_id = v_uid;
  delete from public.user_mistakes         where user_id = v_uid;
  delete from public.vocabulary_mastery    where user_id = v_uid;
  delete from public.grammar_mastery       where user_id = v_uid;
  delete from public.lesson_progress       where user_id = v_uid;
  delete from public.user_achievements     where user_id = v_uid;
  delete from public.user_daily_challenges where user_id = v_uid;
  delete from public.xp_events             where user_id = v_uid;
  delete from public.daily_activity        where user_id = v_uid;
  insert into public.user_progress (user_id) values (v_uid)
  on conflict (user_id) do update set xp_total = 0, level = 1, current_streak = 0, longest_streak = 0,
    last_active_date = null, total_seconds = 0, updated_at = now();
  return jsonb_build_object('ok', true, 'reset_at', now());
end $$;

-- ---------------------------------------------------------------------
-- Leaderboard: opt-in only, exposes a chosen nickname + XP, nothing else.
-- ---------------------------------------------------------------------
create or replace function public.get_leaderboard(p_period text default 'week')
returns table (rank bigint, name text, xp bigint, level int, is_me boolean)
language sql stable security definer set search_path = public as $$
  with scores as (
    select p.id,
           coalesce(nullif(p.leaderboard_name, ''), split_part(coalesce(p.display_name, 'Learner'), ' ', 1)) as name,
           case when p_period = 'all'
                then up.xp_total::bigint
                else coalesce((select sum(e.amount) from public.xp_events e
                               where e.user_id = p.id and e.created_at >= now() - interval '7 days'), 0)::bigint
           end as xp,
           up.level
    from public.profiles p join public.user_progress up on up.user_id = p.id
    where p.show_on_leaderboard or p.id = auth.uid()
  )
  select rank() over (order by xp desc), name, xp, level, id = auth.uid()
  from scores where xp > 0 or id = auth.uid()
  order by xp desc
  limit 50;
$$;

-- ---------------------------------------------------------------------
-- Function privileges
-- ---------------------------------------------------------------------
revoke all on function public.complete_quiz(jsonb) from public, anon;
revoke all on function public.mark_vocab_mastered(int) from public, anon;
revoke all on function public.reset_progress() from public, anon;
revoke all on function public.get_daily_challenges() from public, anon;
revoke all on function public.ensure_profile() from public, anon;
revoke all on function public.ensure_daily_challenges(uuid, date) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.get_leaderboard(text) from public, anon;
grant execute on function public.complete_quiz(jsonb) to authenticated;
grant execute on function public.mark_vocab_mastered(int) to authenticated;
grant execute on function public.reset_progress() to authenticated;
grant execute on function public.get_daily_challenges() to authenticated;
grant execute on function public.ensure_profile() to authenticated;
grant execute on function public.get_leaderboard(text) to authenticated;
