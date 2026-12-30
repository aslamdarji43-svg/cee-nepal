import { PathwaySkeleton } from "@/components/ui/StateViews";

export default function PathwaysLoading() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B121D]">
      <PathwaySkeleton />
    </div>
  );
}
