import { StethoscopeLoader } from "@/components/ui/StethoscopeLoader";

export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#060F1E] flex items-center justify-center">
      <StethoscopeLoader
        fullScreen
        label="Auscultating your CEE Nepal session..."
      />
    </div>
  );
}
