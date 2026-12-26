-- Stage 1: Migrate complete Cell Biology lesson content verbatim from chapter_smart_notes & smart_note_sections
-- onto lessons.structured_content and link the 10-question mini assessment via mini_exam_id.
-- Note: Smart Notes duplicate is kept until live My Learning verification succeeds, then removed in migration 0032.

ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS structured_content jsonb,
  ADD COLUMN IF NOT EXISTS mini_exam_id uuid REFERENCES public.exams(id) ON DELETE SET NULL;

-- Copy verbatim structured lesson data for Cell – The Basic Unit of Life
WITH note_src AS (
  SELECT
    title,
    summary_intro,
    learning_objectives,
    importance_note,
    estimated_reading_minutes,
    one_page_revision
  FROM public.chapter_smart_notes
  WHERE chapter_id = '01fc2b68-d1fa-4078-adca-d947cc931640'
  LIMIT 1
),
sec_src AS (
  SELECT jsonb_agg(
    jsonb_build_object(
      'id', s.id,
      'section_type', s.section_type,
      'title', s.title,
      'subtitle', s.subtitle,
      'short_summary', s.short_summary,
      'estimated_minutes', s.estimated_minutes,
      'display_order', s.display_order,
      'is_official_mec', s.is_official_mec,
      'content_blocks', s.content_blocks
    )
    ORDER BY s.display_order ASC
  ) AS sections_json
  FROM public.smart_note_sections s
  WHERE s.chapter_id = '01fc2b68-d1fa-4078-adca-d947cc931640'
    AND s.is_published = true
)
UPDATE public.lessons l
SET
  duration_minutes = COALESCE(note_src.estimated_reading_minutes, l.duration_minutes, 28),
  mini_exam_id = 'c8e11001-b074-4c31-9111-000000000001',
  structured_content = jsonb_build_object(
    'title', note_src.title,
    'summary_intro', note_src.summary_intro,
    'learning_objectives', note_src.learning_objectives,
    'importance_note', note_src.importance_note,
    'estimated_reading_minutes', note_src.estimated_reading_minutes,
    'one_page_revision', note_src.one_page_revision,
    'sections', COALESCE(sec_src.sections_json, '[]'::jsonb)
  ),
  written_content = REPLACE(
    REPLACE(
      l.written_content,
      '/dashboard/notes/botany-cell-biology',
      '#interactive-lesson-workspace'
    ),
    'Open the **Practice & PYQs** tab inside Smart Notes or **Published Examinations** on your Practice page',
    'Use the **MCQs & Mini Test** tab right inside this lesson below'
  ),
  updated_at = NOW()
FROM note_src, sec_src
WHERE l.id = '4ded6a5b-bbda-4f34-8778-d7bf1e871cf5';

-- Also ensure existing topic_id points cleanly to the Cell Biology topic for all 25 Original Practice MCQs
UPDATE public.questions
SET topic_id = '212c3cc8-a3c5-41f4-b5d3-e8d098541d23'
WHERE chapter_id = '01fc2b68-d1fa-4078-adca-d947cc931640'
  AND source = 'Original CEE Nepal Botany Lesson Practice'
  AND topic_id IS DISTINCT FROM '212c3cc8-a3c5-41f4-b5d3-e8d098541d23';

-- Secure authenticated RPC to check a single lesson practice MCQ on submission without exposing answer keys in HTML
CREATE OR REPLACE FUNCTION public.check_lesson_practice_mcq(
  p_question_id uuid,
  p_selected_label text
)
RETURNS TABLE (
  question_id uuid,
  is_correct boolean,
  correct_label text,
  explanation text,
  option_explanations jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT
    q.id AS question_id,
    (upper(trim(coalesce(p_selected_label, ''))) = qs.correct_label) AS is_correct,
    qs.correct_label,
    qs.explanation,
    coalesce(qs.option_explanations, '{}'::jsonb) AS option_explanations
  FROM public.questions q
  JOIN public.question_solutions qs ON qs.question_id = q.id
  WHERE auth.uid() IS NOT NULL
    AND q.id = p_question_id
    AND q.is_published = true
    AND q.is_verified = true
    AND q.is_archived = false
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.check_lesson_practice_mcq(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_lesson_practice_mcq(uuid, text) TO authenticated;
