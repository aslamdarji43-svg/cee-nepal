import type {
  ChapterSmartNoteRecord,
  OnePageRevisionData,
  SmartNoteBlock,
  SmartNoteReviewStatus,
  SmartNoteSectionRecord,
  SmartNoteSectionType,
  SvgDiagramKey,
} from "@/types/smart-notes";

export const VALID_SECTION_TYPES: SmartNoteSectionType[] = [
  "overview",
  "concept",
  "visual",
  "exam_facts",
  "revision",
  "numerical",
  "reasoning",
];

export const VALID_REVIEW_STATUSES: SmartNoteReviewStatus[] = [
  "draft",
  "reviewed",
  "published",
];

export const VALID_COVERAGE_STATUSES = [
  "not_started",
  "content_drafted",
  "diagram_completed",
  "explanation_reviewed",
  "mcqs_completed",
  "verified",
  "published",
] as const;

export const VALID_SVG_DIAGRAM_KEYS: SvgDiagramKey[] = [
  "projectile_motion",
  "pv_isothermal_adiabatic",
  "young_double_slit",
  "ray_optics_lens",
  "wheatstone_bridge",
  "capacitor_dielectric",
  "bohr_hydrogen_spectrum",
  "pn_junction_diode",
  "shm_energy_graph",
  "kirchhoff_lrc_resonance",
  "logic_gates_truth",
  "atomic_orbitals_shapes",
  "electrochemical_cell",
  "sn1_vs_sn2_mechanism",
  "qualitative_flame_cation",
  "chemical_equilibrium_catalyst",
  "mitochondria_atp",
  "chloroplast_photosynthesis",
  "flower_floral_parts",
  "monocot_vs_dicot_stem",
  "dna_replication_fork",
  "bryophyte_life_cycle",
  "lac_operon_model",
  "human_heart_chambers",
  "nephron_ultrafiltration",
  "neuron_synapse_impulse",
  "plasmodium_life_cycle",
  "earthworm_nephridia",
  "homogeneous_vs_analogous",
  "epithelial_tissues",
  "antibody_igg_structure",
  "pcr_thermal_cycle",
  "mat_cube_net_spatial",
  "mat_venn_syllogism",
  "doppler_standing_wave",
  "periodic_trends_blocks",
  "polymer_monomer_map",
  "enzyme_lock_key",
  "ecological_pyramids_cycles",
  "pedigree_karyotype_chart",
  "c3_vs_c4_transpiration",
  "coelom_symmetry_phylogeny",
  "diagnostic_imaging_ec_mri",
  "biodiversity_conservation_pyramid",
  "mat_direction_blood_tree",
  "mat_di_pie_ratio",
  "plant_cell_structure",
  "animal_cell_structure",
  "prokaryotic_cell_structure",
  "fluid_mosaic_membrane",
  "er_golgi_endomembrane",
  "mitosis_vs_meiosis",
  "physics_mechanics_cheat_sheet",
  "motion_graphs_poster",
];

export const VALID_BLOCK_TYPES = new Set<SmartNoteBlock["type"]>([
  "bullet_card",
  "step_by_step",
  "formula_card",
  "comparison_table",
  "flowchart",
  "diagram",
  "chart",
  "reaction_pathway",
  "exam_fact",
  "mnemonic",
  "flashcard",
  "knowledge_check",
  "timeline",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function asNonEmptyString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

export function validateSmartNoteBlock(
  raw: unknown,
  index = 0
): { ok: true; block: SmartNoteBlock } | { ok: false; error: string } {
  if (!isRecord(raw)) {
    return { ok: false, error: `Block #${index + 1} must be a JSON object.` };
  }

  const type = raw.type as SmartNoteBlock["type"];
  if (typeof type !== "string" || !VALID_BLOCK_TYPES.has(type)) {
    return {
      ok: false,
      error: `Block #${index + 1} has unsupported type "${String(raw.type)}".`,
    };
  }

  switch (type) {
    case "bullet_card": {
      const title = asNonEmptyString(raw.title);
      const bullets = asStringArray(raw.bullets);
      if (!title || bullets.length === 0) {
        return {
          ok: false,
          error: `Block #${index + 1} (bullet_card) requires a title and at least one bullet.`,
        };
      }
      return {
        ok: true,
        block: {
          type,
          title,
          ...(asNonEmptyString(raw.keyTerm) ? { keyTerm: asNonEmptyString(raw.keyTerm) } : {}),
          bullets,
          ...(asNonEmptyString(raw.highlightNote)
            ? { highlightNote: asNonEmptyString(raw.highlightNote) }
            : {}),
        },
      };
    }

    case "step_by_step": {
      const title = asNonEmptyString(raw.title);
      const steps = asStringArray(raw.steps);
      if (!title || steps.length === 0) {
        return {
          ok: false,
          error: `Block #${index + 1} (step_by_step) requires a title and steps array.`,
        };
      }
      return {
        ok: true,
        block: {
          type,
          title,
          ...(asNonEmptyString(raw.problemStatement)
            ? { problemStatement: asNonEmptyString(raw.problemStatement) }
            : {}),
          steps,
          ...(asNonEmptyString(raw.finalAnswer)
            ? { finalAnswer: asNonEmptyString(raw.finalAnswer) }
            : {}),
        },
      };
    }

    case "formula_card": {
      const title = asNonEmptyString(raw.title);
      const formulaLatex = asNonEmptyString(raw.formulaLatex);
      if (!title || !formulaLatex) {
        return {
          ok: false,
          error: `Block #${index + 1} (formula_card) requires title and formulaLatex.`,
        };
      }
      const variables = Array.isArray(raw.variables)
        ? raw.variables
            .filter(isRecord)
            .map((v) => ({
              symbol: asNonEmptyString(v.symbol),
              meaning: asNonEmptyString(v.meaning),
              ...(asNonEmptyString(v.unit) ? { unit: asNonEmptyString(v.unit) } : {}),
            }))
            .filter((v) => v.symbol && v.meaning)
        : [];
      return {
        ok: true,
        block: {
          type,
          title,
          formulaLatex,
          variables,
          ...(asNonEmptyString(raw.siUnit) ? { siUnit: asNonEmptyString(raw.siUnit) } : {}),
          ...(asNonEmptyString(raw.dimensions)
            ? { dimensions: asNonEmptyString(raw.dimensions) }
            : {}),
          ...(asNonEmptyString(raw.examTip) ? { examTip: asNonEmptyString(raw.examTip) } : {}),
        },
      };
    }

    case "comparison_table": {
      const title = asNonEmptyString(raw.title);
      const headers = asStringArray(raw.headers);
      const rows = Array.isArray(raw.rows)
        ? raw.rows
            .filter(Array.isArray)
            .map((r) => r.map((cell) => String(cell ?? "").trim()))
            .filter((r) => r.length > 0)
        : [];
      if (!title || headers.length === 0 || rows.length === 0) {
        return {
          ok: false,
          error: `Block #${index + 1} (comparison_table) requires title, headers, and rows.`,
        };
      }
      return {
        ok: true,
        block: {
          type,
          title,
          headers,
          rows,
          ...(asNonEmptyString(raw.caption) ? { caption: asNonEmptyString(raw.caption) } : {}),
        },
      };
    }

    case "flowchart": {
      const title = asNonEmptyString(raw.title);
      const nodes = Array.isArray(raw.nodes)
        ? raw.nodes
            .filter(isRecord)
            .map((n) => ({
              label: asNonEmptyString(n.label),
              ...(asNonEmptyString(n.detail) ? { detail: asNonEmptyString(n.detail) } : {}),
              ...(asNonEmptyString(n.condition)
                ? { condition: asNonEmptyString(n.condition) }
                : {}),
            }))
            .filter((n) => n.label)
        : [];
      if (!title || nodes.length === 0) {
        return {
          ok: false,
          error: `Block #${index + 1} (flowchart) requires title and nodes.`,
        };
      }
      const layout =
        raw.layout === "cycle" || raw.layout === "branch" ? raw.layout : "linear";
      return {
        ok: true,
        block: {
          type,
          title,
          layout,
          nodes,
          ...(asNonEmptyString(raw.caption) ? { caption: asNonEmptyString(raw.caption) } : {}),
        },
      };
    }

    case "diagram": {
      const title = asNonEmptyString(raw.title);
      const caption = asNonEmptyString(raw.caption, title);
      const diagramKey = asNonEmptyString(raw.diagramKey) as SvgDiagramKey;
      const imageUrl = asNonEmptyString(raw.imageUrl);
      const hasValidKey =
        Boolean(diagramKey) &&
        VALID_SVG_DIAGRAM_KEYS.includes(diagramKey);
      if (!title || (!hasValidKey && !imageUrl)) {
        return {
          ok: false,
          error: `Block #${index + 1} (diagram) requires title plus a valid diagramKey or imageUrl.`,
        };
      }
      const hotspots = Array.isArray(raw.hotspots)
        ? raw.hotspots
            .filter(isRecord)
            .map((h, hIdx) => ({
              id: asNonEmptyString(h.id, `pin-${hIdx + 1}`),
              label: asNonEmptyString(h.label),
              xPercent: Number(h.xPercent ?? 50),
              yPercent: Number(h.yPercent ?? 50),
              description: asNonEmptyString(h.description),
            }))
            .filter((h) => h.label)
        : undefined;
      return {
        ok: true,
        block: {
          type,
          title,
          caption,
          ...(hasValidKey ? { diagramKey } : {}),
          ...(imageUrl ? { imageUrl } : {}),
          ...(hotspots && hotspots.length > 0 ? { hotspots } : {}),
        },
      };
    }

    case "chart": {
      const title = asNonEmptyString(raw.title);
      const xKey = asNonEmptyString(raw.xKey);
      const xLabel = asNonEmptyString(raw.xLabel, xKey);
      const yLabel = asNonEmptyString(raw.yLabel, "Value");
      const series = Array.isArray(raw.series)
        ? raw.series
            .filter(isRecord)
            .map((s) => ({
              key: asNonEmptyString(s.key),
              label: asNonEmptyString(s.label),
              color: asNonEmptyString(s.color, "#1D4ED8"),
            }))
            .filter((s) => s.key && s.label)
        : [];
      const data = Array.isArray(raw.data)
        ? raw.data.filter(isRecord).map((row) => ({ ...row }) as Record<string, string | number>)
        : [];
      if (!title || !xKey || series.length === 0 || data.length === 0) {
        return {
          ok: false,
          error: `Block #${index + 1} (chart) requires title, xKey, series, and data.`,
        };
      }
      return {
        ok: true,
        block: {
          type,
          title,
          chartType: raw.chartType === "bar" ? "bar" : "line",
          xKey,
          xLabel,
          yLabel,
          series,
          data,
          ...(asNonEmptyString(raw.caption) ? { caption: asNonEmptyString(raw.caption) } : {}),
        },
      };
    }

    case "reaction_pathway": {
      const title = asNonEmptyString(raw.title);
      const steps = Array.isArray(raw.steps)
        ? raw.steps
            .filter(isRecord)
            .map((s) => ({
              substrate: asNonEmptyString(s.substrate),
              reagent: asNonEmptyString(s.reagent),
              product: asNonEmptyString(s.product),
              ...(asNonEmptyString(s.condition) ? { condition: asNonEmptyString(s.condition) } : {}),
              ...(asNonEmptyString(s.note) ? { note: asNonEmptyString(s.note) } : {}),
            }))
            .filter((s) => s.substrate && s.reagent && s.product)
        : [];
      if (!title || steps.length === 0) {
        return {
          ok: false,
          error: `Block #${index + 1} (reaction_pathway) requires title and valid steps.`,
        };
      }
      return { ok: true, block: { type, title, steps } };
    }

    case "exam_fact": {
      const title = asNonEmptyString(raw.title);
      const points = asStringArray(raw.points);
      const category =
        raw.category === "trap" ||
        raw.category === "value" ||
        raw.category === "confusion"
          ? raw.category
          : "fact";
      if (!title || points.length === 0) {
        return {
          ok: false,
          error: `Block #${index + 1} (exam_fact) requires title and points.`,
        };
      }
      return { ok: true, block: { type, category, title, points } };
    }

    case "mnemonic": {
      const title = asNonEmptyString(raw.title);
      const mnemonic = asNonEmptyString(raw.mnemonic);
      const expansion = asNonEmptyString(raw.expansion);
      if (!title || !mnemonic || !expansion) {
        return {
          ok: false,
          error: `Block #${index + 1} (mnemonic) requires title, mnemonic, and expansion.`,
        };
      }
      return { ok: true, block: { type, title, mnemonic, expansion } };
    }

    case "flashcard": {
      const id = asNonEmptyString(raw.id, `fc-${index + 1}`);
      const front = asNonEmptyString(raw.front);
      const back = asNonEmptyString(raw.back);
      if (!front || !back) {
        return {
          ok: false,
          error: `Block #${index + 1} (flashcard) requires front and back.`,
        };
      }
      return {
        ok: true,
        block: {
          type,
          id,
          front,
          back,
          ...(asNonEmptyString(raw.hint) ? { hint: asNonEmptyString(raw.hint) } : {}),
        },
      };
    }

    case "knowledge_check": {
      const id = asNonEmptyString(raw.id, `kc-${index + 1}`);
      const prompt = asNonEmptyString(raw.prompt);
      const options = asStringArray(raw.options);
      const correctIndex = Number(raw.correctIndex);
      const explanation = asNonEmptyString(raw.explanation);
      if (
        !prompt ||
        options.length < 2 ||
        !Number.isInteger(correctIndex) ||
        correctIndex < 0 ||
        correctIndex >= options.length ||
        !explanation
      ) {
        return {
          ok: false,
          error: `Block #${index + 1} (knowledge_check) requires prompt, >=2 options, valid correctIndex, and explanation.`,
        };
      }
      return {
        ok: true,
        block: {
          type,
          id,
          prompt,
          options,
          correctIndex,
          explanation,
        },
      };
    }

    case "timeline": {
      const title = asNonEmptyString(raw.title);
      const events = Array.isArray(raw.events)
        ? raw.events
            .filter(isRecord)
            .map((ev) => ({
              eraOrYear: asNonEmptyString(ev.eraOrYear),
              title: asNonEmptyString(ev.title),
              detail: asNonEmptyString(ev.detail),
            }))
            .filter((ev) => ev.eraOrYear && ev.title)
        : [];
      if (!title || events.length === 0) {
        return {
          ok: false,
          error: `Block #${index + 1} (timeline) requires title and at least one event.`,
        };
      }
      return {
        ok: true,
        block: {
          type,
          title,
          events,
          ...(asNonEmptyString(raw.caption) ? { caption: asNonEmptyString(raw.caption) } : {}),
        },
      };
    }
  }
}

export function normalizeOnePageRevision(raw: unknown): OnePageRevisionData {
  if (!isRecord(raw)) {
    return { summaryBullets: [], mustKnowFormulas: [], mnemonics: [] };
  }
  const summaryBullets = asStringArray(raw.summaryBullets);
  const mustKnowFormulas = Array.isArray(raw.mustKnowFormulas)
    ? raw.mustKnowFormulas
        .filter(isRecord)
        .map((f) => ({
          title: asNonEmptyString(f.title),
          latex: asNonEmptyString(f.latex),
          ...(asNonEmptyString(f.unit) ? { unit: asNonEmptyString(f.unit) } : {}),
        }))
        .filter((f) => f.title && f.latex)
    : [];
  const mnemonics = Array.isArray(raw.mnemonics)
    ? raw.mnemonics
        .filter(isRecord)
        .map((m) => ({
          title: asNonEmptyString(m.title),
          hook: asNonEmptyString(m.hook),
          meaning: asNonEmptyString(m.meaning),
        }))
        .filter((m) => m.title && m.hook && m.meaning)
    : [];

  let quickTable: OnePageRevisionData["quickTable"];
  if (isRecord(raw.quickTable)) {
    const title = asNonEmptyString(raw.quickTable.title);
    const headers = asStringArray(raw.quickTable.headers);
    const rows = Array.isArray(raw.quickTable.rows)
      ? raw.quickTable.rows
          .filter(Array.isArray)
          .map((r) => r.map((cell) => String(cell ?? "").trim()))
          .filter((r) => r.length > 0)
      : [];
    if (title && headers.length > 0 && rows.length > 0) {
      quickTable = { title, headers, rows };
    }
  }

  return {
    summaryBullets,
    mustKnowFormulas,
    mnemonics,
    ...(quickTable ? { quickTable } : {}),
  };
}

export interface ValidatedJsonImportSection {
  title: string;
  subtitle: string;
  short_summary: string;
  section_type: SmartNoteSectionType;
  topicTitle?: string;
  micro_node_id?: string | null;
  estimated_minutes: number;
  is_official_mec: boolean;
  needs_admin_review: boolean;
  is_published: boolean;
  content_blocks: SmartNoteBlock[];
}

export interface ValidatedChapterNotesJsonImport {
  chapterOverview?: {
    title?: string;
    summary_intro?: string;
    learning_objectives?: string[];
    importance_note?: string;
    estimated_reading_minutes?: number;
    one_page_revision?: OnePageRevisionData;
    is_official_mec_aligned?: boolean;
  };
  sections: ValidatedJsonImportSection[];
  replaceExistingSections: boolean;
}

export function validateChapterNotesJsonImport(
  payload: unknown
):
  | { ok: true; data: ValidatedChapterNotesJsonImport }
  | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (!isRecord(payload)) {
    return { ok: false, errors: ["Root JSON payload must be an object."] };
  }

  let chapterOverview: ValidatedChapterNotesJsonImport["chapterOverview"];
  if (payload.chapterOverview !== undefined) {
    if (!isRecord(payload.chapterOverview)) {
      errors.push("chapterOverview must be an object when provided.");
    } else {
      const ov = payload.chapterOverview;
      chapterOverview = {
        ...(asNonEmptyString(ov.title) ? { title: asNonEmptyString(ov.title) } : {}),
        ...(asNonEmptyString(ov.summary_intro)
          ? { summary_intro: asNonEmptyString(ov.summary_intro) }
          : {}),
        ...(Array.isArray(ov.learning_objectives)
          ? { learning_objectives: asStringArray(ov.learning_objectives) }
          : {}),
        ...(asNonEmptyString(ov.importance_note)
          ? { importance_note: asNonEmptyString(ov.importance_note) }
          : {}),
        ...(typeof ov.estimated_reading_minutes === "number" &&
        ov.estimated_reading_minutes >= 1 &&
        ov.estimated_reading_minutes <= 180
          ? { estimated_reading_minutes: Math.round(ov.estimated_reading_minutes) }
          : {}),
        ...(ov.one_page_revision !== undefined
          ? { one_page_revision: normalizeOnePageRevision(ov.one_page_revision) }
          : {}),
        ...(typeof ov.is_official_mec_aligned === "boolean"
          ? { is_official_mec_aligned: ov.is_official_mec_aligned }
          : {}),
      };
    }
  }

  if (!Array.isArray(payload.sections) || payload.sections.length === 0) {
    errors.push("`sections` must be a non-empty array of section objects.");
    return { ok: false, errors };
  }

  const sections: ValidatedJsonImportSection[] = [];
  payload.sections.forEach((rawSec, sIdx) => {
    if (!isRecord(rawSec)) {
      errors.push(`Section #${sIdx + 1} must be an object.`);
      return;
    }
    const title = asNonEmptyString(rawSec.title);
    if (!title) {
      errors.push(`Section #${sIdx + 1} is missing a required "title".`);
      return;
    }

    const sectionType = VALID_SECTION_TYPES.includes(
      rawSec.section_type as SmartNoteSectionType
    )
      ? (rawSec.section_type as SmartNoteSectionType)
      : "concept";

    const rawBlocks = Array.isArray(rawSec.content_blocks)
      ? rawSec.content_blocks
      : [];
    if (rawBlocks.length === 0) {
      errors.push(`Section #${sIdx + 1} ("${title}") needs at least one content block.`);
      return;
    }

    const validBlocks: SmartNoteBlock[] = [];
    rawBlocks.forEach((b, bIdx) => {
      const check = validateSmartNoteBlock(b, bIdx);
      if (!check.ok) {
        errors.push(`Section #${sIdx + 1} ("${title}"): ${check.error}`);
      } else {
        validBlocks.push(check.block);
      }
    });

    if (validBlocks.length === rawBlocks.length) {
      const mins = Number(rawSec.estimated_minutes ?? 5);
      sections.push({
        title,
        subtitle: asNonEmptyString(rawSec.subtitle),
        short_summary: asNonEmptyString(rawSec.short_summary, title),
        section_type: sectionType,
        ...(asNonEmptyString(rawSec.topicTitle)
          ? { topicTitle: asNonEmptyString(rawSec.topicTitle) }
          : {}),
        ...(typeof rawSec.micro_node_id === "string"
          ? { micro_node_id: rawSec.micro_node_id }
          : { micro_node_id: null }),
        estimated_minutes:
          Number.isFinite(mins) && mins >= 1 && mins <= 120 ? Math.round(mins) : 5,
        is_official_mec:
          typeof rawSec.is_official_mec === "boolean" ? rawSec.is_official_mec : true,
        needs_admin_review:
          typeof rawSec.needs_admin_review === "boolean" ? rawSec.needs_admin_review : false,
        is_published:
          typeof rawSec.is_published === "boolean" ? rawSec.is_published : false,
        content_blocks: validBlocks,
      });
    }
  });

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      ...(chapterOverview ? { chapterOverview } : {}),
      sections,
      replaceExistingSections: payload.replaceExistingSections === true,
    },
  };
}

export function normalizeChapterSmartNoteRow(
  row: Record<string, unknown>
): ChapterSmartNoteRecord {
  return {
    id: String(row.id),
    chapter_id: String(row.chapter_id),
    pathway_id: String(row.pathway_id),
    subject_id: String(row.subject_id),
    mec_section: typeof row.mec_section === "string" ? row.mec_section : null,
    title: String(row.title ?? ""),
    summary_intro: String(row.summary_intro ?? ""),
    learning_objectives: asStringArray(row.learning_objectives),
    importance_note: String(row.importance_note ?? ""),
    estimated_reading_minutes: Number(row.estimated_reading_minutes ?? 10),
    one_page_revision: normalizeOnePageRevision(row.one_page_revision),
    is_official_mec_aligned: Boolean(row.is_official_mec_aligned ?? true),
    review_status: VALID_REVIEW_STATUSES.includes(
      row.review_status as SmartNoteReviewStatus
    )
      ? (row.review_status as SmartNoteReviewStatus)
      : "draft",
    coverage_status: VALID_COVERAGE_STATUSES.includes(
      row.coverage_status as (typeof VALID_COVERAGE_STATUSES)[number]
    )
      ? (row.coverage_status as (typeof VALID_COVERAGE_STATUSES)[number])
      : Boolean(row.is_published)
      ? "published"
      : "content_drafted",
    is_published: Boolean(row.is_published),
    created_by: typeof row.created_by === "string" ? row.created_by : null,
    updated_by: typeof row.updated_by === "string" ? row.updated_by : null,
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

export function normalizeSmartNoteSectionRow(
  row: Record<string, unknown>
): SmartNoteSectionRecord {
  const rawBlocks = Array.isArray(row.content_blocks) ? row.content_blocks : [];
  const validBlocks: SmartNoteBlock[] = [];
  rawBlocks.forEach((b, idx) => {
    const check = validateSmartNoteBlock(b, idx);
    if (check.ok) {
      validBlocks.push(check.block);
    }
  });

  return {
    id: String(row.id),
    chapter_note_id: String(row.chapter_note_id),
    chapter_id: String(row.chapter_id),
    micro_node_id: typeof row.micro_node_id === "string" ? row.micro_node_id : null,
    section_type: VALID_SECTION_TYPES.includes(
      row.section_type as SmartNoteSectionType
    )
      ? (row.section_type as SmartNoteSectionType)
      : "concept",
    title: String(row.title ?? ""),
    subtitle: String(row.subtitle ?? ""),
    short_summary: String(row.short_summary ?? ""),
    content_blocks: validBlocks,
    is_official_mec: Boolean(row.is_official_mec ?? true),
    needs_admin_review: Boolean(row.needs_admin_review),
    estimated_minutes: Number(row.estimated_minutes ?? 5),
    display_order: Number(row.display_order ?? 1),
    is_published: Boolean(row.is_published),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}
