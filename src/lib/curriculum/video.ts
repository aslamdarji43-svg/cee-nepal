export interface ParsedVideoSource {
  kind: "youtube" | "vimeo" | "direct" | "unsupported";
  embedUrl?: string;
  originalUrl: string;
}

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/**
 * Validates and converts an authorized video URL into a safe embed/playback descriptor.
 * Rejects non-HTTPS or unsafe protocols such as javascript: or data:.
 */
export function parseVideoUrl(rawUrl: string | null | undefined): ParsedVideoSource | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { kind: "unsupported", originalUrl: trimmed };
  }

  if (url.protocol !== "https:") {
    return { kind: "unsupported", originalUrl: trimmed };
  }

  const host = url.hostname.toLowerCase();

  // YouTube variants: youtube.com/watch?v=, youtu.be/<id>, youtube.com/embed/<id>, youtube.com/shorts/<id>
  if (
    host === "youtube.com" ||
    host === "www.youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtube-nocookie.com" ||
    host === "www.youtube-nocookie.com"
  ) {
    let videoId = url.searchParams.get("v");
    if (!videoId && url.pathname.startsWith("/embed/")) {
      videoId = url.pathname.split("/")[2] ?? null;
    } else if (!videoId && url.pathname.startsWith("/shorts/")) {
      videoId = url.pathname.split("/")[2] ?? null;
    }

    if (videoId && YOUTUBE_ID_REGEX.test(videoId)) {
      return {
        kind: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        originalUrl: trimmed,
      };
    }
    return { kind: "unsupported", originalUrl: trimmed };
  }

  if (host === "youtu.be") {
    const videoId = url.pathname.replace(/^\/+/, "").split("/")[0];
    if (videoId && YOUTUBE_ID_REGEX.test(videoId)) {
      return {
        kind: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        originalUrl: trimmed,
      };
    }
    return { kind: "unsupported", originalUrl: trimmed };
  }

  // Vimeo authorized embed
  if (host === "vimeo.com" || host === "www.vimeo.com" || host === "player.vimeo.com") {
    const segments = url.pathname.split("/").filter(Boolean);
    const id = segments[segments.length - 1];
    if (id && /^\d+$/.test(id)) {
      return {
        kind: "vimeo",
        embedUrl: `https://player.vimeo.com/video/${id}`,
        originalUrl: trimmed,
      };
    }
    return { kind: "unsupported", originalUrl: trimmed };
  }

  // Direct authorized HTTPS MP4 / WebM / OGG video URL
  const pathLower = url.pathname.toLowerCase();
  if (
    pathLower.endsWith(".mp4") ||
    pathLower.endsWith(".webm") ||
    pathLower.endsWith(".ogg")
  ) {
    return {
      kind: "direct",
      embedUrl: trimmed,
      originalUrl: trimmed,
    };
  }

  return { kind: "unsupported", originalUrl: trimmed };
}

export function isValidAuthorizedVideoUrl(rawUrl: string): boolean {
  const parsed = parseVideoUrl(rawUrl);
  return parsed !== null && parsed.kind !== "unsupported";
}
