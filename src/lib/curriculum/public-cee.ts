import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { getCanonicalMecStats } from "@/data/mec-syllabus";

export interface CeePublicSubjectOverview {
  key: "physics" | "chemistry" | "botany" | "zoology" | "mat";
  title: string;
  description: string;
  chaptersCount: number;
  mcqCount: number;
  href: string;
}

export interface CeePublicHomepageData {
  totalPublishedMcqs: number;
  totalCeeChapters: number;
  totalSubjectsDisplayed: number;
  subjects: CeePublicSubjectOverview[];
}

function getFallbackCeeHomepageStats(): CeePublicHomepageData {
  const canonical = getCanonicalMecStats();
  return {
    totalPublishedMcqs: 0,
    totalCeeChapters: canonical.totalChapters,
    totalSubjectsDisplayed: 5,
    subjects: [
      {
        key: "physics",
        title: "Physics",
        description:
          "Mechanics, optics, thermodynamics, electrodynamics, and modern physics numericals aligned to CEE weightage.",
        chaptersCount: canonical.sectionChapterCounts.Physics,
        mcqCount: 0,
        href: "/pathways/cee-mecee-bl",
      },
      {
        key: "chemistry",
        title: "Chemistry",
        description:
          "Physical chemistry numericals, inorganic periodicity, and high-yield organic reaction mechanisms.",
        chaptersCount: canonical.sectionChapterCounts.Chemistry,
        mcqCount: 0,
        href: "/pathways/cee-mecee-bl",
      },
      {
        key: "botany",
        title: "Botany",
        description:
          "Cell biology, genetics, biodiversity, plant anatomy, physiology, and applied botany.",
        chaptersCount: canonical.sectionChapterCounts.Botany,
        mcqCount: 0,
        href: "/pathways/cee-mecee-bl",
      },
      {
        key: "zoology",
        title: "Zoology",
        description:
          "Human physiology, animal classification, evolutionary biology, tissues, and immunology.",
        chaptersCount: canonical.sectionChapterCounts.Zoology,
        mcqCount: 0,
        href: "/pathways/cee-mecee-bl",
      },
      {
        key: "mat",
        title: "Mental Ability Test (MAT)",
        description:
          "Verbal reasoning, quantitative aptitude, spatial puzzles, and timed CEE analytical drills.",
        chaptersCount: canonical.sectionChapterCounts["Mental Agility Test (MAT)"],
        mcqCount: 0,
        href: "/pathways/cee-mecee-bl",
      },
    ],
  };
}

export async function loadCeeHomepageStats(): Promise<CeePublicHomepageData> {
  "use cache";
  cacheLife("minutes");
  cacheTag("curriculum", "questions", "cee-homepage");

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return getFallbackCeeHomepageStats();
  }

  const { data: ceePathway } = await supabase
    .from("pathways")
    .select("id")
    .eq("slug", "cee-mecee-bl")
    .eq("is_published", true)
    .maybeSingle<{ id: string }>();

  if (!ceePathway) {
    return getFallbackCeeHomepageStats();
  }

  const [subjectsRes, countRowsRes] = await Promise.all([
    supabase
      .from("subjects")
      .select("id, slug")
      .eq("pathway_id", ceePathway.id)
      .eq("is_published", true),
    supabase.rpc("get_cee_public_subject_counts"),
  ]);

  const ceeSubjects = (subjectsRes.data ?? []) as { id: string; slug: string }[];
  const subjectIds = ceeSubjects.map((s) => s.id);
  const { data: ceeChaptersData } =
    subjectIds.length > 0
      ? await supabase
          .from("chapters")
          .select("id, slug, subject_id")
          .in("subject_id", subjectIds)
          .eq("is_published", true)
      : { data: [] };

  const ceeChapters = (ceeChaptersData ?? []) as {
    id: string;
    slug: string;
    subject_id: string;
  }[];

  const physicsSub = ceeSubjects.find((s) => s.slug === "physics");
  const chemSub = ceeSubjects.find((s) => s.slug === "chemistry");
  const bioSub = ceeSubjects.find((s) => s.slug === "biology");
  const matSub = ceeSubjects.find((s) => s.slug === "mat");

  const bioChapters = bioSub
    ? ceeChapters.filter((c) => c.subject_id === bioSub.id)
    : [];
  const botanyChapterIds = new Set(
    bioChapters
      .filter((c) => c.slug.startsWith("botany-"))
      .map((c) => c.id)
  );
  const zoologyChapterIds = new Set(
    bioChapters
      .filter((c) => c.slug.startsWith("zoology-"))
      .map((c) => c.id)
  );

  // Fetch aggregate-only published CEE MCQ counts via public-safe RPC
  const rows = (countRowsRes.data ?? []) as {
    subject_id: string;
    chapter_id: string | null;
    mcq_count: number | string;
  }[];

  let physicsMcqs = 0;
  let chemMcqs = 0;
  let botanyMcqs = 0;
  let zoologyMcqs = 0;
  let matMcqs = 0;
  let totalPublishedMcqs = 0;

  for (const row of rows) {
    const cnt = Number(row.mcq_count ?? 0);
    totalPublishedMcqs += cnt;
    if (physicsSub && row.subject_id === physicsSub.id) physicsMcqs += cnt;
    else if (chemSub && row.subject_id === chemSub.id) chemMcqs += cnt;
    else if (matSub && row.subject_id === matSub.id) matMcqs += cnt;
    else if (bioSub && row.subject_id === bioSub.id) {
      if (row.chapter_id && botanyChapterIds.has(row.chapter_id))
        botanyMcqs += cnt;
      else if (row.chapter_id && zoologyChapterIds.has(row.chapter_id))
        zoologyMcqs += cnt;
      else zoologyMcqs += cnt;
    }
  }

  const subjects: CeePublicSubjectOverview[] = [
    {
      key: "physics",
      title: "Physics",
      description:
        "Mechanics, optics, thermodynamics, electrodynamics, and modern physics numericals aligned to CEE weightage.",
      chaptersCount: physicsSub
        ? ceeChapters.filter((c) => c.subject_id === physicsSub.id).length
        : 0,
      mcqCount: physicsMcqs,
      href: physicsSub
        ? `/pathways/cee-mecee-bl/subjects/${physicsSub.id}`
        : "/pathways/cee-mecee-bl",
    },
    {
      key: "chemistry",
      title: "Chemistry",
      description:
        "Physical chemistry numericals, inorganic periodicity, and high-yield organic reaction mechanisms.",
      chaptersCount: chemSub
        ? ceeChapters.filter((c) => c.subject_id === chemSub.id).length
        : 0,
      mcqCount: chemMcqs,
      href: chemSub
        ? `/pathways/cee-mecee-bl/subjects/${chemSub.id}`
        : "/pathways/cee-mecee-bl",
    },
    {
      key: "botany",
      title: "Botany",
      description:
        "Cell biology, genetics, biodiversity, plant anatomy, physiology, and applied botany.",
      chaptersCount: botanyChapterIds.size,
      mcqCount: botanyMcqs,
      href: bioSub
        ? `/pathways/cee-mecee-bl/subjects/${bioSub.id}?branch=botany`
        : "/pathways/cee-mecee-bl",
    },
    {
      key: "zoology",
      title: "Zoology",
      description:
        "Human physiology, animal classification, evolutionary biology, tissues, and immunology.",
      chaptersCount: zoologyChapterIds.size,
      mcqCount: zoologyMcqs,
      href: bioSub
        ? `/pathways/cee-mecee-bl/subjects/${bioSub.id}?branch=zoology`
        : "/pathways/cee-mecee-bl",
    },
    {
      key: "mat",
      title: "Mental Ability Test",
      description:
        "Verbal reasoning, quantitative aptitude, spatial puzzles, and timed CEE analytical drills.",
      chaptersCount: matSub
        ? ceeChapters.filter((c) => c.subject_id === matSub.id).length
        : 0,
      mcqCount: matMcqs,
      href: matSub
        ? `/pathways/cee-mecee-bl/subjects/${matSub.id}`
        : "/pathways/cee-mecee-bl",
    },
  ];

  return {
    totalPublishedMcqs,
    totalCeeChapters: ceeChapters.length,
    totalSubjectsDisplayed: 5,
    subjects,
  };
}
