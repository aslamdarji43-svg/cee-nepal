import { StethoscopeLoader } from "@/components/ui/StethoscopeLoader";

export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B121D] flex items-center justify-center">
      <StethoscopeLoader
        fullScreen
        label="Loading your CEE Nepal session..."
      />
    </div>
  );
}
