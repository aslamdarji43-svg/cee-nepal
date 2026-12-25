alter table public.question_solutions
  add column if not exists option_explanations jsonb not null default '{}'::jsonb;
