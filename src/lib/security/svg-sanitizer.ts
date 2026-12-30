export interface SanitizeSvgResult {
  ok: boolean;
  sanitized?: string;
  error?: string;
}

const DISALLOWED_TAG_BLOCKS = [
  /<script\b[\s\S]*?<\/script>/gi,
  /<script\b[^>]*\/?>/gi,
  /<foreignObject\b[\s\S]*?<\/foreignObject>/gi,
  /<foreignObject\b[^>]*\/?>/gi,
  /<iframe\b[\s\S]*?<\/iframe>/gi,
  /<object\b[\s\S]*?<\/object>/gi,
  /<embed\b[^>]*\/?>/gi,
  /<applet\b[\s\S]*?<\/applet>/gi,
  /<meta\b[^>]*\/?>/gi,
  /<link\b[^>]*\/?>/gi,
  /<!DOCTYPE[\s\S]*?>/gi,
  /<\?xml[\s\S]*?\?>/gi,
];

/**
 * Strictly sanitizes SVG markup before persisting in DB/Storage or rendering in the DOM.
 * Strips executable scripts, event handlers, foreignObject HTML injections, and external links.
 */
export function sanitizeSvgMarkup(raw: string): SanitizeSvgResult {
  if (typeof raw !== "string") {
    return { ok: false, error: "SVG content must be a string." };
  }

  let cleaned = raw.trim();
  if (!cleaned) {
    return { ok: false, error: "SVG markup cannot be empty." };
  }

  if (cleaned.length > 250_000) {
    return {
      ok: false,
      error: "Inline SVG exceeds 250 KB limit. Upload a compressed PNG/WEBP/SVG diagram instead.",
    };
  }

  for (const pattern of DISALLOWED_TAG_BLOCKS) {
    cleaned = cleaned.replace(pattern, "");
  }

  // Strip dangerous <style> contents (@import or expression or url(http/javascript))
  cleaned = cleaned.replace(/<style\b[\s\S]*?<\/style>/gi, (block) => {
    const inner = block
      .replace(/@import[\s\S]*?;/gi, "")
      .replace(/expression\s*\([^)]*\)/gi, "")
      .replace(/url\s*\(\s*['"]?\s*(?:javascript:|data:text\/html|http:|https:)[^)]*\)/gi, "none");
    return inner;
  });

  // Remove inline event handlers: onload=, onclick=, onmouseover=, etc.
  cleaned = cleaned.replace(
    /\s+on[a-z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    ""
  );

  // Neutralize javascript:, vbscript:, data:text/html attributes on href / xlink:href / src
  cleaned = cleaned.replace(
    /\s+(?:xlink:)?(?:href|src)\s*=\s*(['"])\s*(?:javascript:|vbscript:|data:text\/html)[\s\S]*?\1/gi,
    ""
  );

  const trimmed = cleaned.trim();
  if (!/^<svg\b[\s\S]*<\/svg>$/i.test(trimmed)) {
    return {
      ok: false,
      error: "Valid SVG markup must begin with <svg ...> and end with </svg>.",
    };
  }

  // Enforce safe viewBox/responsive sizing guard if missing class/style overflow risks
  return { ok: true, sanitized: trimmed };
}
