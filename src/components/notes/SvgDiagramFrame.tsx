"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  HelpCircle,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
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
  const [inlineZoom, setInlineZoom] = useState<number>(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState<number>(1.35);
  const [quizMode, setQuizMode] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizAnsweredCount, setQuizAnsweredCount] = useState(0);

  const activeIdx = Math.max(
    0,
    parts.findIndex((p) => p.id === activeId)
  );
  const activePart = parts[activeIdx] ?? parts[0] ?? null;

  function toggleQuizMode() {
    if (quizMode) {
      setQuizMode(false);
      setShowLabels(true);
      setQuizChoice(null);
    } else if (parts.length >= 2) {
      setQuizMode(true);
      setShowLabels(false);
      setQuizIdx(0);
      setQuizChoice(null);
      setQuizCorrectCount(0);
      setQuizAnsweredCount(0);
      setActiveId(parts[0].id);
    }
  }

  function advanceQuiz() {
    if (parts.length === 0) return;
    const nextIdx = (quizIdx + 1) % parts.length;
    setQuizIdx(nextIdx);
    setQuizChoice(null);
    setActiveId(parts[nextIdx].id);
  }

  function stepTour(delta: number) {
    if (parts.length === 0) return;
    const nextIdx = (activeIdx + delta + parts.length) % parts.length;
    setActiveId(parts[nextIdx].id);
  }

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen]);

  return (
    <div className="rounded-xl border border-[#DFDBD2] dark:border-slate-700 bg-white dark:bg-[#121C2B] overflow-hidden shadow-sm">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0F294A] text-white px-4 py-2.5 border-b border-[#183B66]">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="h-4 w-4 text-[#7CD4B2] shrink-0" />
          <span className="text-xs font-bold truncate">
            Diagram Tour &bull; {title}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors"
          >
            {showLabels ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showLabels ? "Hide Labels" : "Show Labels"}
          </button>
          {parts.length >= 2 && (
            <button
              type="button"
              onClick={toggleQuizMode}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                quizMode
                  ? "bg-amber-400 text-[#0B1D35]"
                  : "bg-white/10 hover:bg-white/20 text-white"
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              {quizMode ? "Exit Diagram Quiz" : "Diagram Quiz"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setInlineZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out diagram"
            className="inline-flex items-center justify-center rounded-md bg-white/10 hover:bg-white/20 p-1 text-white"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="text-[11px] font-semibold tabular-nums text-slate-200 px-1">
            {Math.round(inlineZoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setInlineZoom((z) => Math.min(1.75, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in diagram"
            className="inline-flex items-center justify-center rounded-md bg-white/10 hover:bg-white/20 p-1 text-white"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          {inlineZoom !== 1 && (
            <button
              type="button"
              onClick={() => setInlineZoom(1)}
              aria-label="Reset diagram zoom"
              className="inline-flex items-center justify-center rounded-md bg-white/10 hover:bg-white/20 p-1 text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setZoomScale(1.35);
              setZoomOpen(true);
            }}
            className="inline-flex items-center gap-1 rounded-md bg-[#1B6B52] hover:bg-[#155742] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors"
            title="Inspect diagram in fullscreen viewer"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Expand
          </button>
        </div>
      </div>

      {/* How Life Works-Style Split Tour Rail + Interactive Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {parts.length > 0 && (
          <div className="lg:col-span-5 xl:col-span-4 border-b lg:border-b-0 lg:border-r border-[#EAE7DF] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0E1726] p-4 flex flex-col justify-between gap-4">
            {quizMode ? (() => {
              const target = parts[quizIdx % parts.length];
              const others = parts.filter((p) => p.id !== target.id).slice(0, 3);
              const rawChoices = [target, ...others];
              const shift = rawChoices.length > 1 ? quizIdx % rawChoices.length : 0;
              const quizChoices = [
                ...rawChoices.slice(shift),
                ...rawChoices.slice(0, shift),
              ];
              const answered = quizChoice !== null;
              const isCorrect = quizChoice === target.id;

              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 tabular-nums">
                      Diagram Challenge · {quizIdx + 1} / {parts.length}
                    </span>
                    <span className="rounded bg-white dark:bg-slate-900 border border-[#DFDBD2] dark:border-slate-700 px-2 py-0.5 text-[10px] font-bold tabular-nums">
                      Score: {quizCorrectCount}/{quizAnsweredCount}
                    </span>
                  </div>

                  <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs text-[#0F294A] dark:text-amber-100 space-y-1">
                    <p className="font-bold">Identify the highlighted part from its function:</p>
                    <p className="leading-relaxed">{target.detail}</p>
                  </div>

                  <div className="space-y-1.5">
                    {quizChoices.map((choice) => {
                      const picked = quizChoice === choice.id;
                      const rightChoice = choice.id === target.id;
                      const cls = answered
                        ? rightChoice
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold"
                          : picked
                          ? "border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200"
                          : "border-[#DFDBD2] dark:border-slate-700 opacity-70"
                        : "border-[#DFDBD2] dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#0F294A]";

                      return (
                        <button
                          key={choice.id}
                          type="button"
                          disabled={answered}
                          onClick={() => {
                            setQuizChoice(choice.id);
                            setQuizAnsweredCount((c) => c + 1);
                            if (choice.id === target.id) {
                              setQuizCorrectCount((c) => c + 1);
                            }
                          }}
                          className={`w-full text-left rounded-lg border px-3 py-2 text-xs transition-colors ${cls}`}
                        >
                          {choice.label}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div className="space-y-2 pt-1">
                      <p className={`text-xs font-bold ${isCorrect ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>
                        {isCorrect
                          ? "Correct! Click Next Target to continue."
                          : `Answer: ${target.label}`}
                      </p>
                      <button
                        type="button"
                        onClick={advanceQuiz}
                        className="w-full rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] py-2 text-xs font-semibold text-white hover:opacity-95"
                      >
                        Next Target →
                      </button>
                    </div>
                  )}
                </div>
              );
            })() : (
            <>
            <div className="space-y-3">
              {/* Tour Stop Stepper */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-300 tabular-nums">
                  Tour Stop {activeIdx + 1} of {parts.length}
                </span>
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => stepTour(-1)}
                    aria-label="Previous diagram part"
                    className="inline-flex items-center justify-center rounded-lg border border-[#DFDBD2] dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 text-slate-700 dark:text-slate-200 hover:border-[#0F294A]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepTour(1)}
                    aria-label="Next diagram part"
                    className="inline-flex items-center justify-center rounded-lg border border-[#DFDBD2] dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 text-slate-700 dark:text-slate-200 hover:border-[#0F294A]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Active Part Detail Card */}
              {activePart && (
                <div className="rounded-xl border border-[#DFDBD2] dark:border-slate-700 border-l-4 border-l-[#1B6B52] bg-white dark:bg-[#121C2B] p-3.5 space-y-1.5">
                  <h4 className="text-sm font-bold text-[#0F294A] dark:text-white">
                    {activeIdx + 1}. {activePart.label}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activePart.detail}
                  </p>
                </div>
              )}

              {/* Map Index Selector */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Label Index ({parts.length})
                </p>
                <div className="max-h-48 overflow-y-auto cee-scroll-thin space-y-1 pr-1">
                  {parts.map((part, idx) => {
                    const selected = activePart?.id === part.id;
                    return (
                      <button
                        key={part.id}
                        type="button"
                        onClick={() => setActiveId(part.id)}
                        className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-semibold flex items-center gap-2 transition-colors ${
                          selected
                            ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                            : "text-slate-700 dark:text-slate-300 hover:bg-[#EEECE6] dark:hover:bg-slate-800"
                        }`}
                      >
                        <span
                          className={`h-5 w-5 rounded-md text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                            selected
                              ? "bg-white/20 text-white"
                              : "bg-white dark:bg-slate-900 border border-[#DFDBD2] dark:border-slate-700 text-[#0F294A] dark:text-slate-300"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="truncate">{part.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 dark:text-slate-400 pt-2 border-t border-[#EAE7DF] dark:border-slate-800">
              Tip: Toggle &ldquo;Hide Labels&rdquo; or run &ldquo;Diagram Quiz&rdquo; to self-test recall.
            </p>
            </>
            )}
          </div>
        )}

        {/* Right Interactive Diagram Viewport */}
        <div
          className={`${
            parts.length > 0 ? "lg:col-span-7 xl:col-span-8" : "lg:col-span-12"
          } relative bg-slate-50/70 dark:bg-slate-950/60 p-4 flex flex-col justify-center overflow-auto min-h-[280px]`}
        >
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
            className="group relative mx-auto w-full cursor-zoom-in focus:outline-none"
            title="Click to inspect full diagram"
          >
            <div
              style={{
                transform: `scale(${inlineZoom})`,
                transformOrigin: "center top",
              }}
              className="transition-transform duration-150"
            >
              {children(showLabels, activeId)}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400 print:hidden">
            <span>
              {showLabels ? "Labels visible" : "Self-test mode (labels hidden)"}
            </span>
            <span className="rounded bg-white dark:bg-slate-900 border border-[#DFDBD2] dark:border-slate-700 px-2 py-0.5 font-semibold">
              Scale: {title}
            </span>
          </div>
        </div>
      </div>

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
