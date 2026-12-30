"use client";

import { useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Crosshair,
  ExternalLink,
  Maximize2,
  Minimize2,
  Network,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import type {
  MindMapNode,
  MindMapNodeType,
  NormalizedMindMapItem,
} from "@/types/visual-learning";

interface MindMapViewerProps {
  items: NormalizedMindMapItem[];
  onNavigateNode?: (node: MindMapNode) => void;
}

const NODE_STYLE_META: Record<
  MindMapNodeType,
  { badge: string; cardBorder: string; pill: string }
> = {
  chapter: {
    badge: "Chapter Root",
    cardBorder: "border-[#0F294A] bg-[#0F294A] text-white",
    pill: "bg-white/15 text-emerald-200",
  },
  topic: {
    badge: "Topic",
    cardBorder:
      "border-[#C8D4E6] dark:border-blue-800/70 bg-white dark:bg-[#121C2B]",
    pill: "bg-[#EEF3FA] dark:bg-blue-950/60 text-[#0F294A] dark:text-blue-300",
  },
  definition: {
    badge: "Definition",
    cardBorder:
      "border-[#C7E2D6] dark:border-emerald-800/70 bg-[#FAFDFC] dark:bg-[#0E241D]",
    pill: "bg-[#EDF6F2] dark:bg-emerald-950/60 text-[#155742] dark:text-emerald-300",
  },
  mechanism: {
    badge: "Mechanism / Process",
    cardBorder:
      "border-teal-200 dark:border-teal-800/70 bg-white dark:bg-[#121C2B]",
    pill: "bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300",
  },
  formula: {
    badge: "Formula",
    cardBorder:
      "border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-[#121C2B]",
    pill: "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300",
  },
  example: {
    badge: "Example",
    cardBorder:
      "border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121C2B]",
    pill: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300",
  },
  exam_fact: {
    badge: "MEC Exam Fact",
    cardBorder:
      "border-amber-300 dark:border-amber-800/80 bg-[#FFFDF7] dark:bg-amber-950/20",
    pill: "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300",
  },
};

function collectBranchIds(nodes: MindMapNode[]): string[] {
  const ids: string[] = [];
  for (const node of nodes) {
    if (node.children && node.children.length > 0) {
      ids.push(node.id, ...collectBranchIds(node.children));
    }
  }
  return ids;
}

export function MindMapViewer({ items, onNavigateNode }: MindMapViewerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = items[activeIndex] ?? items[0] ?? null;

  const allExpandableIds = useMemo(
    () => (current ? collectBranchIds(current.mindMap.branches) : []),
    [current]
  );

  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    (current?.mindMap.branches ?? []).forEach((b) => initial.add(b.id));
    return initial;
  });

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);
  const [selectedNode, setSelectedNode] = useState<MindMapNode | null>(null);
  const [visualDiagramMode, setVisualDiagramMode] = useState(true);
  const [mobileView, setMobileView] = useState(false);

  if (!current) {
    return (
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-8 text-center text-sm text-slate-500">
        No interactive mind map has been published for this chapter yet.
      </div>
    );
  }

  function toggleNode(nodeId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }

  function expandAll() {
    setExpandedIds(new Set(allExpandableIds));
  }

  function collapseAll() {
    setExpandedIds(new Set());
  }

  function fitToScreen() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button, a")) return;
    setIsDragging(true);
    dragOriginRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging || !dragOriginRef.current) return;
    setPan({
      x: Math.max(-360, Math.min(360, e.clientX - dragOriginRef.current.x)),
      y: Math.max(-240, Math.min(240, e.clientY - dragOriginRef.current.y)),
    });
  }

  function handlePointerUp() {
    setIsDragging(false);
    dragOriginRef.current = null;
  }

  function renderTreeBranch(node: MindMapNode, depth = 0) {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = expandedIds.has(node.id);
    const meta = NODE_STYLE_META[node.nodeType] ?? NODE_STYLE_META.topic;

    return (
      <div key={node.id} className={depth > 0 ? "ml-4 sm:ml-6 pl-3 border-l-2 border-[#E5E2DA] dark:border-slate-700 space-y-2" : "space-y-2"}>
        <div
          className={`rounded-xl border p-3 transition-colors ${meta.cardBorder}`}
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedNode(node);
                if (hasChildren) toggleNode(node.id);
              }}
              className="text-left flex-1 space-y-1 focus:outline-none"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${meta.pill}`}
                >
                  {meta.badge}
                </span>
                {hasChildren && (
                  <span className="text-[10px] font-semibold text-slate-400">
                    {node.children!.length} subtopics
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#0F294A] dark:text-white leading-snug">
                <MathText text={node.label} />
              </p>
              {node.detail && (
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  <MathText text={node.detail} />
                </p>
              )}
            </button>

            <div className="flex items-center gap-1 shrink-0">
              {(node.targetSectionId || node.targetTab || node.lessonHref) &&
                onNavigateNode && (
                  <button
                    type="button"
                    onClick={() => onNavigateNode(node)}
                    className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800 px-2 py-1 text-[10px] font-bold text-[#0F294A] dark:text-emerald-300 hover:border-[#1B6B52] inline-flex items-center gap-1"
                    title="Jump to matching section"
                  >
                    Open <ExternalLink className="h-2.5 w-2.5" />
                  </button>
                )}
              {hasChildren && (
                <button
                  type="button"
                  onClick={() => toggleNode(node.id)}
                  aria-expanded={isExpanded}
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title={isExpanded ? "Collapse branch" : "Expand branch"}
                >
                  {isExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="space-y-2 pt-1">
            {node.children!.map((child) => renderTreeBranch(child, depth + 1))}
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 sm:p-6 space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-[#ECEAE4] dark:border-slate-800">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#155742] dark:text-emerald-400">
            <Network className="h-3.5 w-3.5" />
            Interactive Chapter Mind Map
          </span>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F294A] dark:text-white mt-0.5">
            {current.title}
          </h2>
          {current.summary && (
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-3xl">
              {current.summary}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 print:hidden">
          {items.length > 1 && (
            <select
              value={activeIndex}
              onChange={(e) => {
                const idx = Number(e.target.value);
                setActiveIndex(idx);
                fitToScreen();
              }}
              aria-label="Select Mind Map"
              className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-white"
            >
              {items.map((m, idx) => (
                <option key={m.resourceKey} value={idx}>
                  {m.title}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={expandAll}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Maximize2 className="h-3 w-3" />
            Expand All
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Minimize2 className="h-3 w-3" />
            Collapse
          </button>

          {!mobileView && (
            <div className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-1.5 py-1 bg-[#FAF9F6] dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(2))))}
                aria-label="Zoom out mind map"
                className="p-1 text-slate-700 dark:text-slate-200 hover:text-[#0F294A]"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="text-[11px] font-bold px-1 text-slate-700 dark:text-slate-300 tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.1).toFixed(2))))}
                aria-label="Zoom in mind map"
                className="p-1 text-slate-700 dark:text-slate-200 hover:text-[#0F294A]"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={fitToScreen}
                title="Fit to screen"
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold text-[#0F294A] dark:text-emerald-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              >
                <Crosshair className="h-3 w-3" />
                Fit
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setVisualDiagramMode((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
              visualDiagramMode
                ? "border-[#0F294A] bg-[#0F294A] text-white dark:border-[#1B6B52] dark:bg-[#1B6B52]"
                : "border-[#E5E2DA] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            {visualDiagramMode ? "SVG Graph + Tree" : "Tree View Only"}
          </button>

          <button
            type="button"
            onClick={() => setMobileView((v) => !v)}
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 sm:hidden"
          >
            {mobileView ? "Canvas View" : "List View"}
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        {(["topic", "definition", "mechanism", "formula", "example", "exam_fact"] as const).map(
          (nt) => (
            <span
              key={nt}
              className={`rounded-md px-2 py-0.5 font-semibold ${NODE_STYLE_META[nt].pill}`}
            >
              {NODE_STYLE_META[nt].badge}
            </span>
          )
        )}
        <span className="text-slate-500 dark:text-slate-400 ml-auto text-[11px]">
          Drag background to pan &bull; Click any branch to inspect or jump to lesson
        </span>
      </div>

      {/* Interactive Radial SVG Node-Edge Visual Graph */}
      {visualDiagramMode && current.mindMap.branches.length > 0 && (
        <div className="rounded-xl border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0B121D] p-3 sm:p-4 overflow-x-auto">
          {(() => {
            const branches = current.mindMap.branches.slice(0, 12);
            const leftCount = Math.ceil(branches.length / 2);
            const leftBranches = branches.slice(0, leftCount);
            const rightBranches = branches.slice(leftCount);
            const rowCount = Math.max(leftBranches.length, rightBranches.length, 1);
            const svgHeight = Math.max(280, rowCount * 74 + 40);
            const centerX = 420;
            const centerY = svgHeight / 2;

            const truncateSvgLabel = (str: string, maxLen = 30) => {
              const cleaned = str
                .replace(/\$|\\\(|\\\)|\\ce\{|\}/g, "")
                .replace(/\*\*/g, "")
                .trim();
              if (cleaned.length <= maxLen) return cleaned;
              const slice = cleaned.slice(0, maxLen - 1);
              const lastSpace = slice.lastIndexOf(" ");
              return `${(lastSpace > 12 ? slice.slice(0, lastSpace) : slice).trimEnd()}…`;
            };

            const colorByType = (nt: MindMapNodeType) => {
              if (nt === "formula") return "#4338CA";
              if (nt === "mechanism") return "#0F766E";
              if (nt === "definition") return "#155742";
              if (nt === "exam_fact") return "#B45309";
              return "#1D4E89";
            };

            return (
              <svg
                viewBox={`0 0 840 ${svgHeight}`}
                role="img"
                aria-label={`Visual mind map diagram for ${current.mindMap.centralTopic}`}
                className="w-full min-w-[620px] h-auto"
              >
                <title>{current.mindMap.centralTopic} Visual Mind Map</title>
                <desc>
                  Node-edge concept map connecting {current.mindMap.centralTopic} to{" "}
                  {branches.map((b) => b.label).join(", ")}.
                </desc>

                {/* Connectors + Side Topic Nodes */}
                {leftBranches.map((br, idx) => {
                  const y =
                    ((idx + 0.5) / Math.max(1, leftBranches.length)) *
                      (svgHeight - 36) +
                    18;
                  const x = 155;
                  const stroke = colorByType(br.nodeType);
                  const isSel = selectedNode?.id === br.id;
                  return (
                    <g
                      key={br.id}
                      onClick={() => {
                        setSelectedNode(br);
                        toggleNode(br.id);
                      }}
                      className="cursor-pointer"
                    >
                      <path
                        d={`M ${centerX - 88} ${centerY} C ${centerX - 165} ${centerY}, ${x + 150} ${y}, ${x + 88} ${y}`}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={isSel ? 3 : 2}
                        strokeOpacity={isSel ? 1 : 0.65}
                      />
                      <rect
                        x={x - 135}
                        y={y - 21}
                        width={223}
                        height={42}
                        rx={10}
                        fill={isSel ? stroke : "#ffffff"}
                        stroke={stroke}
                        strokeWidth={isSel ? 2.5 : 1.5}
                      />
                      <text
                        x={x - 24}
                        y={y + 4}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="700"
                        fill={isSel ? "#ffffff" : "#0F294A"}
                      >
                        {truncateSvgLabel(br.label)}
                      </text>
                    </g>
                  );
                })}

                {rightBranches.map((br, idx) => {
                  const y =
                    ((idx + 0.5) / Math.max(1, rightBranches.length)) *
                      (svgHeight - 36) +
                    18;
                  const x = 685;
                  const stroke = colorByType(br.nodeType);
                  const isSel = selectedNode?.id === br.id;
                  return (
                    <g
                      key={br.id}
                      onClick={() => {
                        setSelectedNode(br);
                        toggleNode(br.id);
                      }}
                      className="cursor-pointer"
                    >
                      <path
                        d={`M ${centerX + 88} ${centerY} C ${centerX + 165} ${centerY}, ${x - 150} ${y}, ${x - 88} ${y}`}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={isSel ? 3 : 2}
                        strokeOpacity={isSel ? 1 : 0.65}
                      />
                      <rect
                        x={x - 88}
                        y={y - 21}
                        width={223}
                        height={42}
                        rx={10}
                        fill={isSel ? stroke : "#ffffff"}
                        stroke={stroke}
                        strokeWidth={isSel ? 2.5 : 1.5}
                      />
                      <text
                        x={x + 24}
                        y={y + 4}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="700"
                        fill={isSel ? "#ffffff" : "#0F294A"}
                      >
                        {truncateSvgLabel(br.label)}
                      </text>
                    </g>
                  );
                })}

                {/* Central Hub */}
                <rect
                  x={centerX - 92}
                  y={centerY - 30}
                  width={184}
                  height={60}
                  rx={14}
                  fill="#0F294A"
                />
                <text
                  x={centerX}
                  y={centerY - 3}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#7CD4B2"
                >
                  CHAPTER HUB
                </text>
                <text
                  x={centerX}
                  y={centerY + 14}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#ffffff"
                >
                  {truncateSvgLabel(current.mindMap.centralTopic)}
                </text>
              </svg>
            );
          })()}
        </div>
      )}

      {/* Interactive Pan/Zoom Canvas (Desktop/Tablet) or Clean Tree List */}
      <div
        onPointerDown={mobileView ? undefined : handlePointerDown}
        onPointerMove={mobileView ? undefined : handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative rounded-xl border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0B121D] p-4 sm:p-6 overflow-auto ${
          isDragging ? "cursor-grabbing select-none" : "cursor-grab"
        }`}
        style={{ maxHeight: "680px" }}
      >
        <div
          className="origin-top-left transition-transform duration-150 space-y-5"
          style={
            mobileView
              ? undefined
              : {
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: "top left",
                }
          }
        >
          {/* Central Chapter Node */}
          <div className="rounded-xl border-2 border-[#0F294A] bg-[#0F294A] text-white p-4 max-w-xl shadow-xs">
            <span className="inline-block rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
              Central Chapter
            </span>
            <h3 className="font-display text-base sm:text-lg font-bold mt-1">
              {current.mindMap.centralTopic}
            </h3>
            <p className="text-xs text-slate-200 mt-0.5">
              {current.mindMap.branches.length} main branches
            </p>
          </div>

          {/* Connected Branches Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {current.mindMap.branches.map((branch) => renderTreeBranch(branch, 0))}
          </div>
        </div>
      </div>

      {/* Selected Node Detail Strip */}
      {selectedNode && (
        <div className="rounded-xl border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#155742] dark:text-emerald-300">
              Selected Node &bull; {NODE_STYLE_META[selectedNode.nodeType].badge}
            </p>
            <p className="text-sm font-bold text-[#0F294A] dark:text-white">
              <MathText text={selectedNode.label} />
            </p>
            {selectedNode.detail && (
              <p className="text-xs text-slate-700 dark:text-slate-200">
                <MathText text={selectedNode.detail} />
              </p>
            )}
          </div>
          {(selectedNode.targetSectionId || selectedNode.targetTab || selectedNode.lessonHref) &&
            onNavigateNode && (
              <button
                type="button"
                onClick={() => onNavigateNode(selectedNode)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white shrink-0"
              >
                Jump to Lesson Section
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            )}
        </div>
      )}
    </section>
  );
}
