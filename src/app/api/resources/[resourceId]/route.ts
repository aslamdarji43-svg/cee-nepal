import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { LessonResourceRecord } from "@/types/database";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ resourceId: string }> }
) {
  const { resourceId } = await params;
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase storage is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to access lesson resources." },
      { status: 401 }
    );
  }

  // RLS ensures students only read published resources on published lessons.
  const { data: resource, error: resourceError } = await supabase
    .from("lesson_resources")
    .select("*")
    .eq("id", resourceId)
    .maybeSingle<LessonResourceRecord>();

  if (resourceError || !resource) {
    return NextResponse.json(
      { error: "Resource not found or unavailable." },
      { status: 404 }
    );
  }

  const { data: fileBlob, error: downloadError } = await supabase.storage
    .from("lesson-resources")
    .download(resource.storage_path);

  if (downloadError || !fileBlob) {
    return NextResponse.json(
      { error: "Unable to retrieve the requested PDF file." },
      { status: 404 }
    );
  }

  const shouldDownload = request.nextUrl.searchParams.get("download") === "1";
  const safeFileName = resource.file_name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const disposition = shouldDownload ? "attachment" : "inline";

  return new NextResponse(fileBlob.stream(), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="${safeFileName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
