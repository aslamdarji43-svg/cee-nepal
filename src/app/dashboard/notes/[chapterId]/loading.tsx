import { StethoscopeLoader } from "@/components/ui/StethoscopeLoader";

export default function ChapterNotesLoading() {
  return (
    <StethoscopeLoader
      label="Loading Smart Notes chapter..."
      sublabel="Preparing visual diagrams, formulas, and revision cards."
    />
  );
}
