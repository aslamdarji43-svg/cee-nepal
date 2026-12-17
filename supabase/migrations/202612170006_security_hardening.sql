-- CEE Nepal - Milestone 8 Security Hardening Migration
-- Prevents direct PostgREST forging of exam_attempts timing/scoring rules,
-- blocks suspended accounts from starting or modifying attempts, and validates question slots.

create or replace function public.enforce_exam_attempt_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_exam public.exams;
  v_suspended boolean;
  v_now timestamptz := timezone('utc', now());
begin
  -- Block suspended students from starting new exam or practice attempts
  select is_suspended into v_suspended
  from public.profiles
  where id = new.user_id;

  if coalesce(v_suspended, false) then
    raise exception 'Suspended accounts cannot start examinations.';
  end if;

  -- Force authoritative server timestamps and clean initial scores
  new.status := 'in_progress';
  new.started_at := v_now;
  new.submitted_at := null;
  new.time_taken_seconds := 0;
  new.marks_obtained := 0;
  new.correct_count := 0;
  new.incorrect_count := 0;
  new.unanswered_count := 0;
  new.accuracy_percent := 0;

  if new.exam_id is not null then
    select * into v_exam
    from public.exams
    where id = new.exam_id
      and is_published = true
      and (available_from is null or available_from <= v_now)
      and (available_until is null or available_until >= v_now);

    if not found then
      raise exception 'Configured examination is not available.';
    end if;

    new.attempt_mode := 'configured_exam';
    new.title := v_exam.title;
    new.pathway_id := v_exam.pathway_id;
    new.duration_minutes := v_exam.duration_minutes;
    new.marks_per_correct := v_exam.marks_per_correct;
    new.negative_marks_per_wrong := v_exam.negative_marks_per_wrong;
    new.exam_version := coalesce(v_exam.version, 1);
    new.total_questions := least(greatest(1, new.total_questions), v_exam.total_questions);
    new.max_marks := round((new.total_questions * new.marks_per_correct)::numeric, 2);
  else
    new.attempt_mode := 'custom_practice';
    new.total_questions := least(100, greatest(1, new.total_questions));
    new.duration_minutes := least(180, greatest(5, new.total_questions));
    new.marks_per_correct := 1.00;
    if new.negative_marks_per_wrong not in (0.00, 0.25) then
      new.negative_marks_per_wrong := 0.25;
    end if;
    new.max_marks := round((new.total_questions * new.marks_per_correct)::numeric, 2);
    new.exam_version := 1;
  end if;

  new.expires_at := v_now + make_interval(mins => new.duration_minutes);
  return new;
end;
$$;

drop trigger if exists exam_attempts_enforce_integrity on public.exam_attempts;
create trigger exam_attempts_enforce_integrity
  before insert on public.exam_attempts
  for each row
  execute function public.enforce_exam_attempt_integrity();

-- Ensure students can only insert published, non-archived questions into attempt_answers
drop policy if exists "Students can initialize own attempt answers" on public.attempt_answers;
create policy "Students can initialize own attempt answers"
  on public.attempt_answers
  for insert
  to authenticated
  with check (
    is_correct is null
    and marks_awarded = 0
    and selected_label is null
    and exists (
      select 1 from public.questions q
      where q.id = question_id
        and q.is_published = true
        and q.is_archived = false
    )
    and exists (
      select 1 from public.exam_attempts ea
      where ea.id = attempt_id
        and ea.user_id = (select auth.uid())
        and ea.status = 'in_progress'
    )
  );
