import Link from "next/link";
import {
  stripLeadingBullet,
  stripLeadingStepNumber,
} from "@/components/math/formatProse";
import { MathText } from "@/components/math/MathText";

function InlineRichText({ text }: { text: string }) {
  // Split Markdown links [label](href) cleanly while leaving math & bold for MathText
  const parts: Array<{ kind: "text"; value: string } | { kind: "link"; label: string; href: string }> = [];
  const linkRegex = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push({ kind: "text", value: text.slice(lastIdx, match.index) });
    }
    parts.push({ kind: "link", label: match[1], href: match[2] });
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < text.length) {
    parts.push({ kind: "text", value: text.slice(lastIdx) });
  }

  if (parts.length === 0) {
    return <MathText text={text} />;
  }

  return (
    <>
      {parts.map((part, i) => {
        if (part.kind === "text") {
          return <MathText key={i} text={part.value} />;
        }
        const isInternal = part.href.startsWith("/");
        const cleanLabel = part.label.replace(/^\*\*|\*\*$/g, "");
        if (isInternal) {
          return (
            <Link
              key={i}
              href={part.href}
              className="font-bold text-[#1D4ED8] dark:text-cyan-300 underline underline-offset-2 hover:text-blue-800 dark:hover:text-cyan-200"
            >
              {cleanLabel}
            </Link>
          );
        }
        return (
          <a
            key={i}
            href={part.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#1D4ED8] dark:text-cyan-300 underline underline-offset-2 hover:text-blue-800"
          >
            {cleanLabel}
          </a>
        );
      })}
    </>
  );
}

function isTableRow(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.length > 2;
}

function isTableDivider(line: string): boolean {
  const trimmed = line.trim();
  if (!isTableRow(trimmed)) return false;
  return trimmed
    .slice(1, -1)
    .split("|")
    .every((cell) => /^:?-{2,}:?$/.test(cell.trim()));
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .slice(1, -1)
    .split("|")
    .map((cell) => cell.trim());
}

export function RichLessonContent({ content }: { content: string }) {
  const normalized = content.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    return (
      <p className="text-slate-500 dark:text-slate-400">
        Written lesson content is being prepared by our academic team.
      </p>
    );
  }

  const lines = normalized.split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (/^-{3,}$/.test(trimmed)) {
      blocks.push(
        <hr
          key={`hr-${i}`}
          className="my-4 border-slate-200 dark:border-slate-800"
        />
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="text-base sm:text-lg font-extrabold text-[#0B1F3A] dark:text-white pt-2"
        >
          <InlineRichText text={trimmed.slice(4)} />
        </h3>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="text-lg sm:text-xl font-extrabold text-[#0B1F3A] dark:text-white pt-1"
        >
          <InlineRichText text={trimmed.slice(3)} />
        </h2>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="rounded-lg border-l-4 border-[#1B6B52] bg-[#EDF6F2]/70 dark:bg-[#0E2B22]/60 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
        >
          <InlineRichText text={quoteLines.join(" ")} />
        </blockquote>
      );
      continue;
    }

    if (isTableRow(trimmed) && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const headers = parseTableCells(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        rows.push(parseTableCells(lines[i]));
        i += 1;
      }
      blocks.push(
        <div
          key={`tbl-${i}`}
          className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead className="bg-slate-100 dark:bg-slate-800/80 text-[#0B1F3A] dark:text-white">
              <tr>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-4 py-2.5 font-extrabold border-b border-slate-200 dark:border-slate-700">
                    <InlineRichText text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5 text-slate-700 dark:text-slate-200 align-top">
                      <InlineRichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) {
      const items: Array<{ text: string; nested: boolean }> = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith("- ") ||
          lines[i].trim().startsWith("* ") ||
          lines[i].trim().startsWith("• "))
      ) {
        const leadingSpaces = lines[i].match(/^(\s*)/)?.[1].length ?? 0;
        const cleanedBullet = stripLeadingBullet(lines[i]);
        items.push({ text: cleanedBullet, nested: leadingSpaces >= 2 });
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-700 dark:text-slate-200">
          {items.map((item, idx) => (
            <li
              key={idx}
              className={item.nested ? "ml-5 list-[circle] text-[0.95em]" : ""}
            >
              <InlineRichText text={item.text} />
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: Array<{ text: string; nested: boolean }> = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        const leadingSpaces = lines[i].match(/^(\s*)/)?.[1].length ?? 0;
        const cleanedStep = stripLeadingStepNumber(lines[i]);
        items.push({ text: cleanedStep, nested: leadingSpaces >= 2 });
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal pl-5 space-y-1.5 text-sm sm:text-base text-slate-700 dark:text-slate-200">
          {items.map((item, idx) => (
            <li key={idx} className={item.nested ? "ml-5" : ""}>
              <InlineRichText text={item.text} />
            </li>
          ))}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("## ") &&
      !lines[i].trim().startsWith("### ") &&
      !lines[i].trim().startsWith("> ") &&
      !lines[i].trim().startsWith("- ") &&
      !lines[i].trim().startsWith("* ") &&
      !lines[i].trim().startsWith("• ") &&
      !/^\d+[.)]\s+/.test(lines[i].trim()) &&
      !/^-{3,}$/.test(lines[i].trim()) &&
      !isTableRow(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push(
        <p key={`p-${i}`} className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-[1.72] max-w-[76ch]">
          <InlineRichText text={paraLines.join(" ")} />
        </p>
      );
    }
  }

  return <div className="space-y-4 break-words">{blocks}</div>;
}
