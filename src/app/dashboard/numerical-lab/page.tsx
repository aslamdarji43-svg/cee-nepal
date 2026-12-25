import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/paginate";
import { ALL_MEC_CHAPTER_SMART_NOTES } from "@/data/mec-smart-notes";
import { MEC_SYLLABUS_BLUEPRINT } from "@/data/mec-syllabus";
import {
  NumericalLabClient,
  type LiveNumericalBankChapter,
  type WorkedNumericalItem,
} from "@/components/learning/NumericalLabClient";
import type { FormulaCardBlock, StepByStepBlock } from "@/types/smart-notes";

export const metadata = {
  title: "Numerical Laboratory | CEE Nepal",
  description:
    "Physics & Chemistry step-by-step solved numericals with formula hints and live verified numerical MCQ drills.",
};

export default async function NumericalLaboratoryPage() {
  await requireAuthenticatedProfile("/dashboard/numerical-lab");
  const supabase = await createServerSupabaseClient();

  let pathwayId: string | null = null;
  const chapterBySlug = new Map<
    string,
    { id: string; slug: string; title: string; subjectTitle: string }
  >();
  const bankChapters: LiveNumericalBankChapter[] = [];
  let totalDbNumericals = 0;

  if (supabase) {
    const { data: pwRow } = await supabase
      .from("pathways")
      .select("id")
      .eq("slug", "cee-mecee-bl")
      .maybeSingle<{ id: string }>();
    pathwayId = pwRow?.id ?? null;

    if (pathwayId) {
      const [subRes, chRes, numRes] = await Promise.all([
        supabase
          .from("subjects")
          .select("id, title")
          .eq("pathway_id", pathwayId)
          .eq("is_published", true),
        supabase
          .from("chapters")
          .select("id, slug, title, subject_id, mec_section, display_order")
          .eq("is_official_mec", true)
          .order("display_order", { ascending: true }),
        fetchAllRows<{
          id: string;
          chapter_id: string | null;
          question_text: string;
          source: string | null;
          source_year: number | null;
          is_verified: boolean;
          difficulty: string;
        }>((from, to) =>
          supabase
            .from("questions")
            .select(
              "id, chapter_id, question_text, source, source_year, is_verified, difficulty"
            )
            .eq("pathway_id", pathwayId!)
            .eq("question_style", "numerical")
            .eq("is_published", true)
            .eq("is_archived", false)
            .order("id", { ascending: true })
            .range(from, to)
        ),
      ]);

      const subTitleMap = new Map(
        ((subRes.data ?? []) as Array<{ id: string; title: string }>).map((s) => [
          s.id,
          s.title,
        ])
      );
      const numRows = numRes.data ?? [];
      totalDbNumericals = numRows.length;

      const numsByChap = new Map<string, typeof numRows>();
      for (const q of numRows) {
        if (!q.chapter_id) continue;
        const list = numsByChap.get(q.chapter_id) ?? [];
        list.push(q);
        numsByChap.set(q.chapter_id, list);
      }

      for (const ch of (chRes.data ?? []) as Array<{
        id: string;
        slug: string;
        title: string;
        subject_id: string;
        mec_section: string | null;
      }>) {
        const subTitle = subTitleMap.get(ch.subject_id) ?? "";
        const combined = `${ch.mec_section ?? ""} ${subTitle}`.toLowerCase();
        const isPhys = combined.includes("phys");
        const isChem = combined.includes("chem");
        if (!isPhys && !isChem) continue;

        chapterBySlug.set(ch.slug, {
          id: ch.id,
          slug: ch.slug,
          title: ch.title,
          subjectTitle: subTitle || (isPhys ? "Physics" : "Chemistry"),
        });

        const chNums = numsByChap.get(ch.id) ?? [];
        if (chNums.length > 0) {
          bankChapters.push({
            chapterId: ch.id,
            chapterSlug: ch.slug,
            chapterTitle: ch.title,
            subjectTitle: subTitle || (isPhys ? "Physics" : "Chemistry"),
            subjectKey: isPhys ? "physics" : "chemistry",
            totalNumericals: chNums.length,
            pyqNumericals: chNums.filter(
              (n) => Boolean(n.source_year) || /\b(cee|iom|pahs|pyq)\b/i.test(n.source ?? "")
            ).length,
            samplePrompts: chNums.slice(0, 2).map((n) => ({
              id: n.id,
              questionText: n.question_text,
              source: n.source,
              sourceYear: n.source_year,
              isVerified: n.is_verified !== false,
              difficulty: n.difficulty,
            })),
          });
        }
      }
    }
  }

  const blueprintMap = new Map(
    MEC_SYLLABUS_BLUEPRINT.map((bp) => [bp.chapterSlug, bp])
  );
  const workedItems: WorkedNumericalItem[] = [];
  for (const ch of ALL_MEC_CHAPTER_SMART_NOTES) {
    const bp = blueprintMap.get(ch.chapterSlug);
    const sec = (bp?.section ?? "").toLowerCase();
    if (sec !== "physics" && sec !== "chemistry") continue;
    const chDb = chapterBySlug.get(ch.chapterSlug);

    for (const topic of ch.topicSections) {
      const formulas = topic.blocks.filter(
        (b): b is FormulaCardBlock => b.type === "formula_card"
      );
      const stepsBlocks = topic.blocks.filter(
        (b): b is StepByStepBlock => b.type === "step_by_step"
      );
      stepsBlocks.forEach((stepBlock, idx) => {
        workedItems.push({
          id: `${ch.chapterSlug}:${topic.topicTitle}:${idx}`,
          subject: sec === "physics" ? "physics" : "chemistry",
          chapterId: chDb?.id ?? null,
          chapterSlug: ch.chapterSlug,
          chapterTitle: bp?.chapterTitle ?? ch.title,
          topicTitle: topic.topicTitle,
          numerical: stepBlock,
          formulaHint: formulas[idx] ?? formulas[0] ?? null,
        });
      });
    }
  }

  return (
    <NumericalLabClient
      pathwayId={pathwayId}
      workedItems={workedItems}
      bankChapters={bankChapters}
      totalDbNumericals={totalDbNumericals}
    />
  );
}
