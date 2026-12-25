function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Formats safe inline prose (**bold**, *italic*, `code`, and newlines) after escaping HTML.
 */
export function formatProseSegment(segment: string): string {
  return escapeHtml(segment)
    .replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>")
    .replace(
      /`([^`]+?)`/g,
      '<code class="rounded bg-slate-100 dark:bg-slate-800 px-1 py-0.5 text-[0.9em]">$1</code>'
    )
    .replace(/\n/g, "<br />");
}
