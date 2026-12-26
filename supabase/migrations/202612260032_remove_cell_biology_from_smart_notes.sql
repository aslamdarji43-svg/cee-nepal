-- Stage 2: Remove the mistakenly published Cell Biology duplicate from Smart Notes
-- ONLY after verifying the complete lesson & 8 sections live inside lessons.structured_content.

DO $$
DECLARE
  v_sec_count integer;
  v_exam_id uuid;
BEGIN
  SELECT
    jsonb_array_length(structured_content->'sections'),
    mini_exam_id
  INTO v_sec_count, v_exam_id
  FROM public.lessons
  WHERE id = '4ded6a5b-bbda-4f34-8778-d7bf1e871cf5';

  IF COALESCE(v_sec_count, 0) < 8 OR v_exam_id IS NULL THEN
    RAISE EXCEPTION 'Refusing to remove Cell Biology from Smart Notes: target lesson 4ded6a5b-bbda-4f34-8778-d7bf1e871cf5 missing structured_content or mini_exam_id';
  END IF;

  DELETE FROM public.smart_note_bookmarks
  WHERE chapter_id = '01fc2b68-d1fa-4078-adca-d947cc931640';

  DELETE FROM public.smart_note_progress
  WHERE chapter_id = '01fc2b68-d1fa-4078-adca-d947cc931640';

  DELETE FROM public.smart_note_sections
  WHERE chapter_id = '01fc2b68-d1fa-4078-adca-d947cc931640';

  DELETE FROM public.chapter_smart_notes
  WHERE chapter_id = '01fc2b68-d1fa-4078-adca-d947cc931640';
END $$;
