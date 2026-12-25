import { PathwaySkeleton } from "@/components/ui/StateViews";

export default function PathwaysLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#060F1E]">
      <PathwaySkeleton />
    </div>
  );
}
