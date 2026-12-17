import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import { loadAdminAssessments } from "@/lib/exams/repository";
import { AssessmentsManager } from "@/components/admin/AssessmentsManager";

export const metadata = {
  title: "Admin Question Bank & Exams",
};

export default async function AdminAssessmentsPage() {
  const { userId } = await requireAdminProfile();
  const [curriculum, assessments] = await Promise.all([
    loadCurriculumDataset(userId),
    loadAdminAssessments(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Admin Overview
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
          Question Bank &amp; Examinations
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage MCQ questions, KaTeX math/science formulas, explanations, and
          configurable timed examinations.
        </p>
      </div>

      <AssessmentsManager
        hasExamsSchema={assessments.hasExamsSchema}
        pathways={curriculum.pathways}
        levels={curriculum.levels}
        subjects={curriculum.subjects}
        chapters={curriculum.chapters}
        topics={curriculum.topics}
        questions={assessments.questions}
        options={assessments.options}
        solutions={assessments.solutions}
        exams={assessments.exams}
        examQuestions={assessments.examQuestions}
        attempts={assessments.attempts}
      />
    </div>
  );
}
