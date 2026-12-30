import katex from "katex";
import "katex/contrib/mhchem";
import { formatProseSegment } from "./formatProse.ts";

const MATH_TOKEN_REGEX =
  /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$(?:\\.|[^$\n])+?\$|\\\((?:\\.|[^)\n])+?\\\))/g;

function normalizeKatexExpr(expr: string): string {
  return expr
    .trim()
    .replace(/\\degree\b/g, "^{\\circ}");
}

function renderSafeKatexExpr(expr: string, isDisplay: boolean): string {
  const cleaned = normalizeKatexExpr(expr);
  try {
    const rendered = katex.renderToString(cleaned, {
      displayMode: isDisplay,
      throwOnError: true,
      strict: false,
      trust: false,
    });
    return isDisplay
      ? `<div class="overflow-x-auto overflow-y-hidden max-w-full py-1">${rendered}</div>`
      : `<span class="inline-block max-w-full overflow-x-auto overflow-y-hidden align-baseline leading-normal py-0.5">${rendered}</span>`;
  } catch {
    const safeExpr = cleaned
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    return `<span class="inline-block rounded bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-1.5 py-0.5 text-[0.9em] font-mono text-amber-900 dark:text-amber-200" title="Equation formatting notice">${safeExpr}</span>`;
  }
}

/**
 * Extracts math tokens to stable placeholders BEFORE running inline Markdown formatting,
 * ensuring **bold $math$** and *italic $math$* never leave literal asterisks or double-render.
 */
export function renderMixedKatexHtml(input: string): string {
  const mathTokens: string[] = [];
  const tokenized = input.replace(MATH_TOKEN_REGEX, (token) => {
    const isDisplay =
      (token.startsWith("$$") && token.endsWith("$$")) ||
      (token.startsWith("\\[") && token.endsWith("\\]"));
    const startOffset =
      token.startsWith("$$") || token.startsWith("\\[") || token.startsWith("\\(")
        ? 2
        : 1;
    const endOffset =
      token.endsWith("$$") || token.endsWith("\\]") || token.endsWith("\\)")
        ? -2
        : -1;
    const expr = token.slice(startOffset, endOffset);
    const placeholder = `\uE000CEEMATH_${mathTokens.length}\uE001`;
    mathTokens.push(renderSafeKatexExpr(expr, isDisplay));
    return placeholder;
  });

  const formattedHtml = formatProseSegment(tokenized);
  return formattedHtml.replace(/\uE000CEEMATH_(\d+)\uE001/g, (_, idxStr) => {
    return mathTokens[Number(idxStr)] ?? "";
  });
}
