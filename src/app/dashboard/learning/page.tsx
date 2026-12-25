import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, PlayCircle } from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import {
  buildPathwaySummaries,
  buildSubjectStatsForPathway,
  findContinueLearningTarget,
  getContinueLearningHref,
  loadCurriculumDataset,
} from "@/lib/curriculum/repository";

export const metadata = {
  title: "My Learning",
};

export default async function MyLearningPage() {
  const { userId, profile } = await requireAuthenticatedProfile(
    "/dashboard/learning"
  );

  const dataset = await loadCurriculumDataset(userId);
  const summaries = buildPathwaySummaries(dataset);
  const activeSummary =
    summaries.find((s) => s.pathway.slug === profile.learning_pathway) ??
    summaries[0];
  const activeSubjects = activeSummary
    ? buildSubjectStatsForPathway(dataset, activeSummary.pathway.id)
    : [];
  const continueTarget = findContinueLearningTarget(
    dataset,
    profile.learning_pathway
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            My Learning
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
            {activeSummary?.pathway.title ?? "Your Curriculum"}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {activeSummary?.pathway.audience ??
              "Explore your pathway subjects and resume your last topic."}
          </p>
        </div>

        {continueTarget && (
          <Link
            href={getContinueLearningHref(continueTarget)}
            className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
          >
            <PlayCircle className="h-4 w-4" />
            {continueTarget.lastAccessedAt
              ? "Continue Last Lesson"
              : "Start First Lesson"}
          </Link>
        )}
      </div>

      {/* Active Pathway Subjects */}
      {activeSummary && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              Subjects in Your Pathway ({activeSubjects.length})
            </h2>
            <Link
              href={`/pathways/${activeSummary.pathway.slug}`}
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Open Full Pathway Page
            </Link>
          </div>

          {activeSubjects.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
              No subjects published in this pathway yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeSubjects.map((item) => (
                <Link
                  key={item.key ?? item.subject.id}
                  href={
                    item.href ??
                    `/pathways/${activeSummary.pathway.slug}/subjects/${item.subject.id}`
                  }
                  className="group rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <BookOpen className="h-5 w-5 text-[#1D4ED8]" />
                      {item.level && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                          {item.level.title}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#0B1F3A] mt-3 group-hover:text-[#1D4ED8]">
                      {item.subject.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {item.subject.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                      <span>{item.chapterCount} Chapters</span>
                      <span>{item.progressPercent}% Complete</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1D4ED8]"
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Browse All Pathways */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#0B1F3A]">
          Explore All Pathways
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {summaries.map((item) => {
            const isCurrent = item.pathway.slug === profile.learning_pathway;
            return (
              <Link
                key={item.pathway.id}
                href={`/pathways/${item.pathway.slug}`}
                className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:border-blue-400 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#1D4ED8]">
                      {item.pathway.code}
                    </span>
                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Active
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#0B1F3A] mt-2">
                    {item.pathway.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    {item.subjectCount} Subjects • {item.chapterCount} Chapters •{" "}
                    {item.topicCount} Topics
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8]">
                  Browse Curriculum
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
