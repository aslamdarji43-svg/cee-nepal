-- Visual Learning Toolkit & Student Visual Personalization
-- Adds Admin-managed structured visual resources (mind maps, concept postcards, formula sheets,
-- flashcards, comparison tables, flowcharts, sanitized diagrams, revision notes)
-- and student-specific bookmark/confidence/completion tracking with strict RLS.

CREATE TABLE IF NOT EXISTS public.chapter_visual_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id uuid NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  topic_id uuid REFERENCES public.topics(id) ON DELETE SET NULL,
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE SET NULL,
  subject_id uuid NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  pathway_id uuid NOT NULL REFERENCES public.pathways(id) ON DELETE CASCADE,
  mec_section text CHECK (
    mec_section IS NULL OR mec_section IN ('physics', 'chemistry', 'botany', 'zoology', 'mat')
  ),
  subtopic_label text NOT NULL DEFAULT '',
  resource_type text NOT NULL CHECK (
    resource_type IN (
      'mind_map',
      'concept_postcard',
      'formula_sheet',
      'flashcard',
      'comparison_table',
      'flowchart',
      'diagram',
      'revision_note'
    )
  ),
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  source_reference text NOT NULL DEFAULT '',
  author_name text NOT NULL DEFAULT 'CEE Nepal Academic Team',
  verification_status text NOT NULL DEFAULT 'draft' CHECK (
    verification_status IN ('draft', 'reviewed', 'verified')
  ),
  is_published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 1,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chapter_visual_resources_verified_before_publish CHECK (
    NOT is_published OR verification_status = 'verified'
  )
);

CREATE INDEX IF NOT EXISTS idx_visual_resources_chapter_type
  ON public.chapter_visual_resources (chapter_id, resource_type, display_order)
  WHERE is_published = true;

CREATE INDEX IF NOT EXISTS idx_visual_resources_lesson
  ON public.chapter_visual_resources (lesson_id)
  WHERE lesson_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_visual_resources_subject_type
  ON public.chapter_visual_resources (subject_id, resource_type);

DROP TRIGGER IF EXISTS trg_chapter_visual_resources_updated_at ON public.chapter_visual_resources;
CREATE TRIGGER trg_chapter_visual_resources_updated_at
  BEFORE UPDATE ON public.chapter_visual_resources
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.chapter_visual_resources ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage chapter visual resources" ON public.chapter_visual_resources;
CREATE POLICY "Admins manage chapter visual resources"
  ON public.chapter_visual_resources
  FOR ALL
  TO authenticated
  USING ((select public.is_admin()))
  WITH CHECK ((select public.is_admin()));

DROP POLICY IF EXISTS "Authenticated students read published verified visual resources" ON public.chapter_visual_resources;
CREATE POLICY "Authenticated students read published verified visual resources"
  ON public.chapter_visual_resources
  FOR SELECT
  TO authenticated
  USING (is_published = true AND verification_status = 'verified');

DROP POLICY IF EXISTS "Anon visitors read free sample visual resources" ON public.chapter_visual_resources;
CREATE POLICY "Anon visitors read free sample visual resources"
  ON public.chapter_visual_resources
  FOR SELECT
  TO anon
  USING (
    is_published = true
    AND verification_status = 'verified'
    AND (
      EXISTS (
        SELECT 1
        FROM public.lessons l
        WHERE l.id = chapter_visual_resources.lesson_id
          AND l.is_free_sample = true
          AND l.is_published = true
      )
      OR EXISTS (
        SELECT 1
        FROM public.chapters c
        WHERE c.id = chapter_visual_resources.chapter_id
          AND c.slug = 'botany-cell-biology'
          AND c.is_published = true
      )
    )
  );

-- Student interactions (bookmarks, completion, flashcard confidence, recency)
CREATE TABLE IF NOT EXISTS public.student_visual_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id uuid NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES public.subjects(id) ON DELETE SET NULL,
  resource_key text NOT NULL,
  resource_type text NOT NULL CHECK (
    resource_type IN (
      'mind_map',
      'concept_postcard',
      'formula_sheet',
      'flashcard',
      'comparison_table',
      'flowchart',
      'diagram',
      'revision_note'
    )
  ),
  resource_title text NOT NULL,
  resource_href text NOT NULL DEFAULT '',
  is_bookmarked boolean NOT NULL DEFAULT false,
  is_completed boolean NOT NULL DEFAULT false,
  confidence_rating text CHECK (
    confidence_rating IS NULL OR confidence_rating IN ('easy', 'medium', 'hard')
  ),
  last_viewed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT student_visual_interactions_user_key_uniq UNIQUE (user_id, resource_key)
);

CREATE INDEX IF NOT EXISTS idx_student_visual_interactions_user_recent
  ON public.student_visual_interactions (user_id, last_viewed_at DESC);

CREATE INDEX IF NOT EXISTS idx_student_visual_interactions_user_bookmarked
  ON public.student_visual_interactions (user_id, chapter_id)
  WHERE is_bookmarked = true;

CREATE INDEX IF NOT EXISTS idx_student_visual_interactions_user_chapter
  ON public.student_visual_interactions (user_id, chapter_id);

DROP TRIGGER IF EXISTS trg_student_visual_interactions_updated_at ON public.student_visual_interactions;
CREATE TRIGGER trg_student_visual_interactions_updated_at
  BEFORE UPDATE ON public.student_visual_interactions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.student_visual_interactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students read own visual interactions" ON public.student_visual_interactions;
CREATE POLICY "Students read own visual interactions"
  ON public.student_visual_interactions
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Students insert own visual interactions" ON public.student_visual_interactions;
CREATE POLICY "Students insert own visual interactions"
  ON public.student_visual_interactions
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Students update own visual interactions" ON public.student_visual_interactions;
CREATE POLICY "Students update own visual interactions"
  ON public.student_visual_interactions
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Students delete own visual interactions" ON public.student_visual_interactions;
CREATE POLICY "Students delete own visual interactions"
  ON public.student_visual_interactions
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);
