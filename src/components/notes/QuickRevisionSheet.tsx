"use client";

import { NoteBlockRenderer } from "./NoteBlockRenderer";
import { stripLeadingBullet, stripLeadingStepNumber } from "@/components/math/formatProse";
import { MathText } from "@/components/math/MathText";
import type {
  BulletCardBlock,
  ComparisonTableBlock,
  FlashcardBlock,
  FormulaCardBlock,
  OnePageRevisionData,
  SmartNoteSectionRecord,
} from "@/types/smart-notes";

interface QuickRevisionSheetProps {
  chapterTitle: string;
  onePage: OnePageRevisionData;
  sections: SmartNoteSectionRecord[];
  fontClass: string;
  onSaveFlashcard: (card: FlashcardBlock) => Promise<void> | void;
  onBackToTopics: () => void;
}

export function QuickRevisionSheet({
  chapterTitle,
  onePage,
  sections,
  fontClass,
  onSaveFlashcard,
  onBackToTopics,
}: QuickRevisionSheetProps) {
  const chapterFormulas: FormulaCardBlock[] = [];
  const chapterTables: ComparisonTableBlock[] = [];
  const chapterFlashcards: Array<{ blockKey: string; block: FlashcardBlock }> = [];
  const keyDefinitions: Array<{ title: string; keyTerm: string; firstBullet: string }> = [];

  for (const sec of sections) {
    sec.content_blocks.forEach((blk, idx) => {
      if (blk.type === "formula_card") chapterFormulas.push(blk);
      if (blk.type === "comparison_table") chapterTables.push(blk);
      if (blk.type === "flashcard") {
        chapterFlashcards.push({ blockKey: `${sec.id}:${idx}`, block: blk });
      }
      if (blk.type === "bullet_card" && blk.keyTerm) {
        const bCard = blk as BulletCardBlock;
        keyDefinitions.push({
          title: bCard.title,
          keyTerm: bCard.keyTerm ?? "",
          firstBullet: bCard.bullets[0] ?? "",
        });
      }
    });
  }

  return (
    <section className="rounded-xl border-2 border-amber-300 dark:border-amber-800 bg-white dark:bg-[#121C2B] p-5 sm:p-7 space-y-6 print:border-slate-300 print:shadow-none">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200 dark:border-amber-900">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            One-Page High-Yield Revision Sheet
          </span>
          <h2 className="font-display text-xl font-bold text-[#0F294A] dark:text-white mt-0.5">
            {chapterTitle} — Rapid Recall
          </h2>
        </div>
        <button
          type="button"
          onClick={onBackToTopics}
          className="rounded-lg bg-[#0F294A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#183B66] print:hidden"
        >
          Back to Detailed Visual Notes
        </button>
      </div>

      {onePage.summaryBullets.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            Core Takeaways
          </h3>
          <ul className="space-y-2">
            {onePage.summaryBullets.map((b, i) => (
              <li
                key={i}
                className={`flex items-start gap-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 p-3 text-[#0B1F3A] dark:text-slate-100 ${fontClass}`}
              >
                <span className="h-5 w-5 rounded-full bg-[#1D4ED8] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <MathText text={stripLeadingStepNumber(stripLeadingBullet(b))} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {(onePage.mustKnowFormulas.length > 0 || chapterFormulas.length > 0) && (
        <div className="space-y-2.5">
          <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            Formula Sheet &amp; Equations
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {onePage.mustKnowFormulas.map((f, i) => (
              <div
                key={`must-${i}`}
                className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-950/30 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0B1F3A] dark:text-indigo-200">
                    {f.title}
                  </span>
                  {f.unit && (
                    <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-900 px-2 py-0.5 rounded">
                      <MathText text={f.unit} />
                    </span>
                  )}
                </div>
                <div className="text-sm font-bold text-[#0B1F3A] dark:text-white overflow-x-auto">
                  <MathText text={f.latex} />
                </div>
              </div>
            ))}
            {chapterFormulas.map((f, i) => (
              <div
                key={`card-${i}`}
                className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/25 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0B1F3A] dark:text-blue-200">
                    {f.title}
                  </span>
                  {f.siUnit && (
                    <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900 px-2 py-0.5 rounded">
                      <MathText text={f.siUnit} />
                    </span>
                  )}
                </div>
                <div className="text-sm font-bold text-[#0B1F3A] dark:text-white overflow-x-auto">
                  <MathText text={f.formulaLatex} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {keyDefinitions.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            Important Definitions &amp; Terminology
          </h3>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {keyDefinitions.map((def, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5 space-y-1"
              >
                <span className="inline-block rounded-md bg-blue-50 dark:bg-blue-950 px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8] dark:text-blue-300">
                  <MathText text={def.keyTerm} />
                </span>
                <p className="text-xs font-bold text-[#0B1F3A] dark:text-white">
                  {def.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <MathText text={def.firstBullet} />
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {onePage.mnemonics.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            Memory Hooks &amp; Mnemonics
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {onePage.mnemonics.map((m, i) => (
              <div
                key={i}
                className="rounded-2xl border border-purple-200 dark:border-purple-900 bg-purple-50/60 dark:bg-purple-950/30 p-3.5 space-y-1"
              >
                <p className="text-xs font-bold text-purple-800 dark:text-purple-300">
                  <MathText text={m.title} />
                </p>
                <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                  <MathText text={m.hook} />
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  <MathText text={m.meaning} />
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {onePage.quickTable ? (
        <div className="space-y-2">
          <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            {onePage.quickTable.title}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#0B1F3A] text-white">
                <tr>
                  {onePage.quickTable.headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-bold">
                      <MathText text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {onePage.quickTable.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="bg-white dark:bg-slate-900">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3 py-2 ${
                          cIdx === 0
                            ? "font-bold text-[#0B1F3A] dark:text-white"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <MathText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : chapterTables.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            Chapter Summary Tables
          </h3>
          {chapterTables.slice(0, 2).map((tbl, idx) => (
            <NoteBlockRenderer
              key={`rev-tbl-${idx}`}
              block={tbl}
              blockKey={`rev-tbl-${idx}`}
            />
          ))}
        </div>
      ) : null}

      {chapterFlashcards.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-amber-100 dark:border-amber-900/50 print:hidden">
          <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            Flashcard-Ready Facts ({chapterFlashcards.length})
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            {chapterFlashcards.map((item) => (
              <NoteBlockRenderer
                key={item.blockKey}
                block={item.block}
                blockKey={item.blockKey}
                onSaveFlashcard={onSaveFlashcard}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
