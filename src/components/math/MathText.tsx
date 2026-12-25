"use client";

import { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import "katex/contrib/mhchem";

interface MathTextProps {
  text: string;
  className?: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatProseSegment(segment: string): string {
  return escapeHtml(segment)
    .replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+?)`/g, '<code class="rounded bg-slate-100 dark:bg-slate-800 px-1 py-0.5 text-[0.9em]">$1</code>')
    .replace(/\n/g, "<br />");
}

function renderMixedMathToHtml(input: string): string {
  // Match $$...$$ (display) or $...$ (inline) without crossing unescaped delimiters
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
      result += escapeHtml(token);
    }

    lastIndex = index + token.length;
  }

  if (lastIndex < input.length) {
    result += formatProseSegment(input.slice(lastIndex));
  }

  return result;
}

export function MathText({ text, className = "" }: MathTextProps) {
  const html = useMemo(() => renderMixedMathToHtml(text), [text]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
