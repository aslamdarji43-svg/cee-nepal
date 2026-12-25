"use client";

import katex from "katex";
import "katex/dist/katex.min.css";
import "katex/contrib/mhchem";
import { formatProseSegment } from "./formatProse";

export function renderMixedKatexHtml(input: string): string {
  const pattern = /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\n])+?\$)/g;
  let result = "";
  let lastIndex = 0;

  for (const match of input.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      result += formatProseSegment(input.slice(lastIndex, index));
    }

    const token = match[0];
    const isDisplay = token.startsWith("$$") && token.endsWith("$$");
    const expr = isDisplay ? token.slice(2, -2) : token.slice(1, -1);

    try {
      result += katex.renderToString(expr, {
        displayMode: isDisplay,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      result += formatProseSegment(token);
    }

    lastIndex = index + token.length;
  }

  if (lastIndex < input.length) {
    result += formatProseSegment(input.slice(lastIndex));
  }

  return result;
}

export default function KatexFormulaSpan({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const html = renderMixedKatexHtml(text);
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
