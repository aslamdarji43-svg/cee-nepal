export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-32 rounded-2xl bg-slate-200/80" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="h-44 rounded-2xl bg-slate-200/80" />
        <div className="h-44 rounded-2xl bg-slate-200/80" />
        <div className="h-44 rounded-2xl bg-slate-200/80" />
        <div className="h-44 rounded-2xl bg-slate-200/80" />
        <div className="h-44 rounded-2xl bg-slate-200/80" />
      </div>
    </div>
  );
}
