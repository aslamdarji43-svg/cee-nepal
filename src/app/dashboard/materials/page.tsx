import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import { StudyMaterialsBrowser } from "@/components/curriculum/StudyMaterialsBrowser";

export const metadata = {
  title: "Study Materials",
};

export default async function StudentMaterialsPage() {
  const { userId, profile } = await requireAuthenticatedProfile(
    "/dashboard/materials"
  );
  const dataset = await loadCurriculumDataset(userId);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-cyan-300">
          Notes &amp; PDF Library
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
          Study Materials
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Browse and download authorized PDF notes, chapter summaries, and
          formula sheets organized by pathway, subject, and chapter.
        </p>
      </div>

      <StudyMaterialsBrowser
        defaultPathwaySlug={profile.learning_pathway}
        pathways={dataset.pathways}
        levels={dataset.levels}
        subjects={dataset.subjects}
        chapters={dataset.chapters}
        topics={dataset.topics}
        lessons={dataset.lessons}
        materials={dataset.lessonResources}
      />
    </div>
  );
}
