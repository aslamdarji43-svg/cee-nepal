function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Removes redundant leading bullet symbols (e.g. "• • text", "- * text")
 * when the surrounding UI already draws a bullet marker.
 */
export function stripLeadingBullet(text: string): string {
  return text.replace(/^\s*(?:•\s*|[*\-]\s+)+/, "").trimStart();
}

/**
 * Removes redundant leading list numbers (e.g. "1. 1 1665 —", "2. step")
 * when the surrounding UI already renders an ordered step badge or <ol>.
 */
export function stripLeadingStepNumber(text: string): string {
  let out = text.trimStart();
  for (let pass = 0; pass < 3; pass += 1) {
    const next = out
      .replace(/^\d{1,3}[.)]\s+/, "")
      .replace(/^\d{1,2}\s+(?=\d{4}\s*[—–\-:]|\*\*|[A-Z][a-z])/, "")
      .trimStart();
    if (next === out) break;
    out = next;
  }
  return out;
}

/**
 * Formats safe inline prose (**bold**, *italic*, `code`, and newlines) after escaping HTML.
 * Supports nested single-asterisk italics inside **bold** spans (e.g. **chlorophyll *a*, *b***).
 * Preserves @@CEEMATH_N@@ placeholder tokens so formatting spanning inline math stays intact.
 */
export function formatProseSegment(segment: string): string {
  return escapeHtml(segment)
    .replace(
      /\*\*((?:[^*\n]|\*(?!\*))+?)\*\*/g,
      "<strong>$1</strong>"
    )
    .replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>")
    .replace(
      /`([^`]+?)`/g,
      '<code class="rounded bg-slate-100 dark:bg-slate-800 px-1 py-0.5 text-[0.9em]">$1</code>'
    )
    .replace(/\n/g, "<br />");
}
