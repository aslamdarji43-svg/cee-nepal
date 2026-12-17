"use client";

import { useState } from "react";
import { AlertCircle, ExternalLink, Video } from "lucide-react";
import { parseVideoUrl } from "@/lib/curriculum/video";

interface VideoPlayerProps {
  videoUrl: string;
  title: string;
}

export function VideoPlayer({ videoUrl, title }: VideoPlayerProps) {
  const [loadFailed, setLoadFailed] = useState(false);
  const parsed = parseVideoUrl(videoUrl);

  if (!parsed) return null;

  if (parsed.kind === "unsupported" || loadFailed) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950 space-y-3">
        <div className="flex items-center gap-2 font-bold">
          <AlertCircle className="h-5 w-5 text-amber-700 shrink-0" />
          <span>Video player unavailable</span>
        </div>
        <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
          This video could not be embedded directly in the player. If it is
          hosted on an authorized external source, you can open it safely in a
          new tab.
        </p>
        {parsed.originalUrl.startsWith("https://") && (
          <a
            href={parsed.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123058]"
          >
            Open External Video
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 shadow-sm">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#0B1F3A] text-white text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Video className="h-3.5 w-3.5 text-blue-300" />
          Lesson Video
        </span>
        <span className="text-blue-200 capitalize">{parsed.kind}</span>
      </div>

      {parsed.kind === "direct" ? (
        <video
          controls
          preload="metadata"
          onError={() => setLoadFailed(true)}
          className="w-full aspect-video bg-black"
        >
          <source src={parsed.embedUrl} />
          Your browser does not support embedded video playback.
        </video>
      ) : (
        <div className="relative w-full aspect-video">
          <iframe
            src={parsed.embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            onError={() => setLoadFailed(true)}
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      )}
    </div>
  );
}
