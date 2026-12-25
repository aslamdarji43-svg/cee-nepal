import { StethoscopeLoader } from "@/components/ui/StethoscopeLoader";

export default function SyllabusLoading() {
  return (
    <StethoscopeLoader
      label="Loading Official MEC Micro-Syllabus..."
      sublabel="Aligning 32 chapters and 442 micro-concepts."
    />
  );
}
