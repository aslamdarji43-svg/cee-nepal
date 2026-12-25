"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Maximize2, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import type { DiagramHotspot } from "@/types/smart-notes";

export interface BuiltinPart {
  id: string;
  label: string;
  detail: string;
}

export function DiagramFrame({
  title,
  parts,
  children,
}: {
  title: string;
  parts: BuiltinPart[];
  children: (showLabels: boolean, activePartId: string | null) => React.ReactNode;
}) {
  const [showLabels, setShowLabels] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(parts[0]?.id ?? null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState<number>(1.35);
  const activePart = parts.find((p) => p.id === activeId);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-cyan-400">
          Interactive Vector Diagram &bull; {title}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {showLabels ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showLabels ? "Hide Labels (Self-Test)" : "Show Labels"}
          </button>
          <button
            type="button"
            onClick={() => {
              setZoomScale(1.35);
              setZoomOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:bg-blue-50 dark:hover:bg-slate-800"
            title="Inspect diagram in zoomable fullscreen viewer"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Zoom
          </button>
        </div>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          setZoomScale(1.35);
          setZoomOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setZoomScale(1.35);
            setZoomOpen(true);
          }
        }}
        className="group relative rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 p-3 overflow-hidden cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-blue-500"
        title="Click to zoom diagram"
      >
        {children(showLabels, activeId)}
        <span className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-md bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
          Click to zoom
        </span>
      </div>

      {parts.length > 0 && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {parts.map((part, idx) => (
              <button
                key={part.id}
                type="button"
                onClick={() => setActiveId(part.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  activeId === part.id
                    ? "bg-[#1D4ED8] text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {idx + 1}. {part.label}
              </button>
            ))}
          </div>
          {activePart && (
            <p className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900 px-3 py-2 text-xs text-[#0B1F3A] dark:text-blue-100">
              <strong>{activePart.label}:</strong> {activePart.detail}
            </p>
          )}
        </div>
      )}

      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed diagram: ${title}`}
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-700 bg-white dark:bg-[#0B1F3A] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-700">
              <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                {title}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowLabels((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  {showLabels ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showLabels ? "Hide Labels" : "Show Labels"}
                </button>
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.max(0.8, Number((z - 0.25).toFixed(2))))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-200"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="text-xs font-bold px-1.5 text-slate-600 dark:text-slate-300">
                  {Math.round(zoomScale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.min(2.4, Number((z + 0.25).toFixed(2))))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-200"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomScale(1)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-200"
                  aria-label="Reset zoom"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomOpen(false)}
                  className="rounded-lg bg-slate-100 dark:bg-slate-800 p-1.5 text-slate-700 dark:text-slate-200"
                  aria-label="Close diagram viewer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-6 bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
              <div
                style={{
                  transform: `scale(${zoomScale})`,
                  transformOrigin: "center center",
                }}
                className="w-full max-w-2xl transition-transform duration-150"
              >
                {children(showLabels, activeId)}
              </div>
            </div>

            {activePart && (
              <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1F3A] text-xs text-slate-700 dark:text-slate-200">
                <strong>{activePart.label}:</strong> {activePart.detail}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function UploadedDiagramViewer({
  title,
  imageUrl,
  hotspots = [],
}: {
  title: string;
  imageUrl: string;
  hotspots?: DiagramHotspot[];
}) {
  const [showHotspots, setShowHotspots] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(hotspots[0]?.id ?? null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1.25);
  const activeHotspot = hotspots.find((h) => h.id === activeId);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-end gap-2">
        {hotspots.length > 0 && (
          <button
            type="button"
            onClick={() => setShowHotspots((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold"
          >
            {showHotspots ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showHotspots ? "Hide Diagram Pins" : "Show Diagram Pins"}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setZoomScale(1.25);
            setZoomOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8] dark:text-cyan-300"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Zoom Image
        </button>
      </div>

      <div
        onClick={() => setZoomOpen(true)}
        className="relative rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white cursor-zoom-in"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          className="w-full h-auto max-h-[380px] object-contain mx-auto"
        />
        {showHotspots &&
          hotspots.map((spot, idx) => (
            <button
              key={spot.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveId(spot.id);
              }}
              style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full text-[11px] font-extrabold shadow-md border-2 border-white transition-transform hover:scale-110 ${
                activeId === spot.id
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-[#0B1F3A] text-white"
              }`}
              title={spot.label}
            >
              {idx + 1}
            </button>
          ))}
      </div>

      {activeHotspot && (
        <p className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 px-3 py-2 text-xs text-[#0B1F3A] dark:text-blue-100">
          <strong>{activeHotspot.label}:</strong> {activeHotspot.description}
        </p>
      )}

      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-700 bg-white dark:bg-[#0B1F3A] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
              <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">{title}</p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.max(0.8, Number((z - 0.25).toFixed(2))))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="text-xs font-bold px-1.5">{Math.round(zoomScale * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomOpen(false)}
                  className="rounded-lg bg-slate-100 dark:bg-slate-800 p-1.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6 bg-white flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={title}
                style={{ transform: `scale(${zoomScale})`, transformOrigin: "center center" }}
                className="max-w-full max-h-[75vh] object-contain transition-transform duration-150"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
