import { Fragment } from "react";
import { stripLeadingBullet, stripLeadingStepNumber } from "./formatProse";
import { MathText } from "./MathText";

/**
 * Renders structured Markdown + LaTeX KaTeX safely without raw HTML injection.
 */
export function MarkdownMath({ content }: { content: string }) {
  if (!content) return null;

  // Separate fenced code blocks (```...```) cleanly
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 leading-relaxed">
      {blocks.map((block, bIdx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
          return (
            <pre
              key={`pre-${bIdx}`}
              className="rounded-xl bg-slate-900 text-slate-100 p-3 text-xs font-mono overflow-x-auto"
            >
              <code>{inner}</code>
            </pre>
          );
        }

        const lines = block.split(/\r?\n/);
        return (
          <Fragment key={`blk-${bIdx}`}>
            {lines.map((line, lIdx) => {
              const leadingSpaces = line.match(/^(\s*)/)?.[1].length ?? 0;
              const trimmed = line.trim();
              if (!trimmed) return <div key={`sp-${lIdx}`} className="h-1" />;

              if (/^-{3,}$/.test(trimmed) || /^\*{3,}$/.test(trimmed)) {
                return (
                  <hr
                    key={`hr-${lIdx}`}
                    className="my-2 border-slate-200 dark:border-slate-800"
                  />
                );
              }

              if (trimmed.startsWith("### ")) {
                return (
                  <h4
                    key={`h3-${lIdx}`}
                    className="text-sm font-bold text-[#0B1F3A] dark:text-blue-200 pt-1"
                  >
                    <MathText text={trimmed.slice(4)} />
                  </h4>
                );
              }
              if (trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
                const body = trimmed.replace(/^#+\s*/, "");
                return (
                  <h3
                    key={`h2-${lIdx}`}
                    className="text-base font-extrabold text-[#0B1F3A] dark:text-white pt-1.5"
                  >
                    <MathText text={body} />
                  </h3>
                );
              }
              if (/^(?:[-*]|\u2022)\s+/.test(trimmed)) {
                const bulletText = stripLeadingBullet(trimmed);
                const indentClass =
                  leadingSpaces >= 4
                    ? "pl-7"
                    : leadingSpaces >= 2
                    ? "pl-4"
                    : "pl-1";
                return (
                  <div key={`ul-${lIdx}`} className={`flex items-start gap-2 ${indentClass}`}>
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#1D4ED8] shrink-0" />
                    <span className="flex-1">
                      <MathText text={bulletText} />
                    </span>
                  </div>
                );
              }
              if (/^\d+[.)]\s+/.test(trimmed)) {
                const numMatch = trimmed.match(/^(\d+)[.)]\s+(.*)$/);
                if (numMatch) {
                  const cleanBody = stripLeadingStepNumber(numMatch[2]);
                  const indentClass = leadingSpaces >= 2 ? "pl-5" : "pl-1";
                  return (
                    <div key={`ol-${lIdx}`} className={`flex items-start gap-2 ${indentClass}`}>
                      <span className="font-bold text-[#1D4ED8] dark:text-blue-400 shrink-0 tabular-nums">
                        {numMatch[1]}.
                      </span>
                      <span className="flex-1">
                        <MathText text={cleanBody} />
                      </span>
                    </div>
                  );
                }
              }

              return (
                <p key={`p-${lIdx}`}>
                  <MathText text={trimmed} />
                </p>
              );
            })}
          </Fragment>
        );
      })}
    </div>
  );
}
