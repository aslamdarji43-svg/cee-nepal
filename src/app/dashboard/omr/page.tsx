import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { getMecProgramGroupSpec } from "@/data/mec-syllabus";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import { loadPracticeCatalog } from "@/lib/exams/repository";
import { OmrPracticeLauncherClient } from "@/components/practice/OmrPracticeLauncherClient";

export const metadata = {
  title: "OMR Practice Mode | CEE Nepal",
  description:
    "Practice CEE questions using a realistic circular bubble OMR sheet with marking-error detection and automatic mistake tracking.",
};

export default async function OmrPracticePage() {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/omr");
  const [curriculum, catalog] = await Promise.all([
    loadCurriculumDataset(userId),
    loadPracticeCatalog(),
  ]);

  const activePathway =
    curriculum.pathways.find((p) => p.slug === profile.learning_pathway) ??
    curriculum.pathways.find((p) => p.slug === "cee-mecee-bl") ??
    curriculum.pathways[0] ??
    null;

  const pathwayId = activePathway?.id ?? null;
  const pathwaySubjects = pathwayId
    ? curriculum.subjects
        .filter((s) => s.pathway_id === pathwayId)
        .map((s) => ({ id: s.id, title: s.title }))
    : [];

  const qCountByChapter = new Map<string, number>();
  let totalPublishedQuestions = 0;
  let totalPyqQuestions = 0;

  for (const q of catalog.publishedQuestionMeta) {
    if (pathwayId && q.pathway_id !== pathwayId) continue;
    totalPublishedQuestions += 1;
    if (
      q.question_style === "pyq" ||
      /\b(cee|mecee|iom|pahs|pyq)\b/i.test(q.source ?? "")
    ) {
      totalPyqQuestions += 1;
    }
    if (q.chapter_id) {
      qCountByChapter.set(q.chapter_id, (qCountByChapter.get(q.chapter_id) ?? 0) + 1);
    }
  }

  const subjectIds = new Set(pathwaySubjects.map((s) => s.id));
  const chapters = curriculum.chapters
    .filter((c) => subjectIds.has(c.subject_id))
    .map((c) => ({
      id: c.id,
      subjectId: c.subject_id,
      title: c.title,
      questionCount: qCountByChapter.get(c.id) ?? 0,
    }))
    .filter((c) => c.questionCount > 0);

  const activeGroupSpec =
    activePathway?.slug === "cee-mecee-bl"
      ? getMecProgramGroupSpec(profile.cee_program_group)
      : null;

  return (
    <OmrPracticeLauncherClient
      pathwayId={pathwayId}
      pathwayTitle={
        activeGroupSpec
          ? `${activePathway?.title ?? "CEE / MECEE-BL"} (${activeGroupSpec.code})`
          : activePathway?.title ?? "CEE / MECEE-BL"
      }
      programGroupNote={activeGroupSpec?.readinessNote}
      subjects={pathwaySubjects}
      chapters={chapters}
      totalPublishedQuestions={totalPublishedQuestions}
      totalPyqQuestions={totalPyqQuestions}
    />
  );
}
