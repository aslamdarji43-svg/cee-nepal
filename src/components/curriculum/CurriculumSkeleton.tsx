export function CurriculumSkeleton() {
  return (
    <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-12 space-y-6 animate-pulse">
      <div className="h-6 w-48 rounded bg-slate-200" />
      <div className="h-36 rounded-2xl bg-slate-200/80" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="h-48 rounded-2xl bg-slate-200/80" />
        <div className="h-48 rounded-2xl bg-slate-200/80" />
        <div className="h-48 rounded-2xl bg-slate-200/80" />
      </div>
    </div>
  );
}
