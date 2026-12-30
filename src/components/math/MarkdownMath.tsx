import { Fragment, type ReactNode } from "react";
import { MathText } from "./MathText";

function renderInlineFormatting(text: string): ReactNode[] {
  // Split out **bold** and `code` segments while keeping $math$ intact for MathText
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts: ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(
        <MathText key={`m-${key++}`} text={text.slice(lastIdx, match.index)} />
      );
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={`b-${key++}`} className="font-bold text-slate-900 dark:text-white">
          <MathText text={token.slice(2, -2)} />
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={`c-${key++}`}
          className="rounded bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 text-[0.9em] font-mono text-[#0B1F3A] dark:text-blue-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    parts.push(<MathText key={`m-${key++}`} text={text.slice(lastIdx)} />);
  }

  return parts;
}

/**
 * Renders structured Markdown + LaTeX KaTeX safely without raw HTML injection.
 */
export function MarkdownMath({ content }: { content: string }) {
  if (!content) return null;

  // Separate fenced code blocks (```...```) and $$...$$ display math blocks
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
              const trimmed = line.trim();
              if (!trimmed) return <div key={`sp-${lIdx}`} className="h-1" />;

              if (trimmed.startsWith("### ")) {
                return (
                  <h4
                    key={`h3-${lIdx}`}
                    className="text-sm font-bold text-[#0B1F3A] dark:text-blue-200 pt-1"
                  >
                    {renderInlineFormatting(trimmed.slice(4))}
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
                    {renderInlineFormatting(body)}
                  </h3>
                );
              }
              if (/^[-*]\s+/.test(trimmed)) {
                const bulletText = trimmed
                  .replace(/^[-*]\s+/, "")
                  .replace(/^[•\-*]\s+/, "")
                  .trim();
                return (
                  <div key={`ul-${lIdx}`} className="flex items-start gap-2 pl-1">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#1D4ED8] shrink-0" />
                    <span className="flex-1">
                      {renderInlineFormatting(bulletText)}
                    </span>
                  </div>
                );
              }
              if (/^\d+\.\s+/.test(trimmed)) {
                const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
                if (numMatch) {
                  const cleanBody = numMatch[2].replace(/^\d+\.\s+/, "").trim();
                  return (
                    <div key={`ol-${lIdx}`} className="flex items-start gap-2 pl-1">
                      <span className="font-bold text-[#1D4ED8] dark:text-blue-400 shrink-0">
                        {numMatch[1]}
                      </span>
                      <span className="flex-1">
                        {renderInlineFormatting(cleanBody)}
                      </span>
                    </div>
                  );
                }
              }

              return (
                <p key={`p-${lIdx}`}>{renderInlineFormatting(trimmed)}</p>
              );
            })}
          </Fragment>
        );
      })}
    </div>
  );
}
