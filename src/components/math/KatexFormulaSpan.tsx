"use client";

import "katex/dist/katex.min.css";
import { renderMixedKatexHtml } from "./katexRender";

export { renderMixedKatexHtml };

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
