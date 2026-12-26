-- Fix public/anon SELECT RLS policies so logged-out visitors never evaluate public.is_admin()
-- (anon does not have EXECUTE privilege on public.is_admin()).

-- 1. chapter_smart_notes
DROP POLICY IF EXISTS "Published chapter smart notes readable by all" ON public.chapter_smart_notes;
DROP POLICY IF EXISTS "Published chapter smart notes readable by anon" ON public.chapter_smart_notes;
DROP POLICY IF EXISTS "Published chapter smart notes readable by authenticated" ON public.chapter_smart_notes;

CREATE POLICY "Published chapter smart notes readable by anon"
ON public.chapter_smart_notes
FOR SELECT
TO anon
USING (is_published = true);

CREATE POLICY "Published chapter smart notes readable by authenticated"
ON public.chapter_smart_notes
FOR SELECT
TO authenticated
USING (is_published = true OR public.is_admin());

-- 2. smart_note_sections
DROP POLICY IF EXISTS "Published smart note sections readable by all" ON public.smart_note_sections;
DROP POLICY IF EXISTS "Published smart note sections readable by anon" ON public.smart_note_sections;
DROP POLICY IF EXISTS "Published smart note sections readable by authenticated" ON public.smart_note_sections;

CREATE POLICY "Published smart note sections readable by anon"
ON public.smart_note_sections
FOR SELECT
TO anon
USING (is_published = true);

CREATE POLICY "Published smart note sections readable by authenticated"
ON public.smart_note_sections
FOR SELECT
TO authenticated
USING (is_published = true OR public.is_admin());

-- 3. syllabus_micro_nodes
DROP POLICY IF EXISTS "Published syllabus micro nodes readable by all" ON public.syllabus_micro_nodes;
DROP POLICY IF EXISTS "Published syllabus micro nodes readable by anon" ON public.syllabus_micro_nodes;
DROP POLICY IF EXISTS "Published syllabus micro nodes readable by authenticated" ON public.syllabus_micro_nodes;

CREATE POLICY "Published syllabus micro nodes readable by anon"
ON public.syllabus_micro_nodes
FOR SELECT
TO anon
USING (is_published = true);

CREATE POLICY "Published syllabus micro nodes readable by authenticated"
ON public.syllabus_micro_nodes
FOR SELECT
TO authenticated
USING (is_published = true OR public.is_admin());

-- 4. student_testimonials
DROP POLICY IF EXISTS "Approved testimonials readable by everyone" ON public.student_testimonials;
DROP POLICY IF EXISTS "Approved testimonials readable by anon" ON public.student_testimonials;
DROP POLICY IF EXISTS "Approved or own testimonials readable by authenticated" ON public.student_testimonials;

CREATE POLICY "Approved testimonials readable by anon"
ON public.student_testimonials
FOR SELECT
TO anon
USING (status = 'approved');

CREATE POLICY "Approved or own testimonials readable by authenticated"
ON public.student_testimonials
FOR SELECT
TO authenticated
USING (status = 'approved' OR (SELECT auth.uid()) = user_id OR public.is_admin());
