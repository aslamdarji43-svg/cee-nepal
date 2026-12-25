import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";

const VALID_CATEGORIES = new Set([
  "login",
  "exam",
  "content",
  "study_tracker",
  "community",
  "technical",
  "other",
]);

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024; // 3 MB

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Strict user isolation: students read ONLY their own tickets here
  const { data } = await supabase
    .from("support_tickets")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  return NextResponse.json({ tickets: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rate = checkRateLimit(`ticket:${user.id}`, 6, 300_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Please wait before submitting another support ticket." },
      { status: 429 }
    );
  }

  let rawCategory = "technical";
  let rawSubject = "";
  let rawDescription = "";
  let rawAffectedPage = "";
  let screenshotFile: File | null = null;

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData().catch(() => null);
    if (!form) {
      return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
    }
    rawCategory = String(form.get("category") ?? "technical");
    rawSubject = String(form.get("subject") ?? "").trim();
    rawDescription = String(form.get("description") ?? "").trim();
    rawAffectedPage = String(form.get("affectedPage") ?? "").trim();
    const entry = form.get("screenshot");
    if (entry instanceof File && entry.size > 0) {
      screenshotFile = entry;
    }
  } else {
    const body = (await request.json().catch(() => null)) as {
      category?: string;
      subject?: string;
      description?: string;
      affectedPage?: string;
    } | null;
    rawCategory = body?.category ?? "technical";
    rawSubject = (body?.subject ?? "").trim();
    rawDescription = (body?.description ?? "").trim();
    rawAffectedPage = (body?.affectedPage ?? "").trim();
  }

  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : "technical";

  if (rawSubject.length < 4 || rawSubject.length > 160) {
    return NextResponse.json(
      { error: "Subject must be between 4 and 160 characters." },
      { status: 400 }
    );
  }
  if (rawDescription.length < 10 || rawDescription.length > 3000) {
    return NextResponse.json(
      { error: "Description must be between 10 and 3000 characters." },
      { status: 400 }
    );
  }

  let attachmentPath: string | null = null;
  if (screenshotFile) {
    if (!ALLOWED_IMAGE_TYPES.has(screenshotFile.type)) {
      return NextResponse.json(
        { error: "Screenshot must be a PNG, JPG, or WEBP image." },
        { status: 400 }
      );
    }
    if (screenshotFile.size > MAX_ATTACHMENT_BYTES) {
      return NextResponse.json(
        { error: "Screenshot file must be 3 MB or smaller." },
        { status: 400 }
      );
    }
    const ext = screenshotFile.type === "image/png" ? "png" : screenshotFile.type === "image/webp" ? "webp" : "jpg";
    const safePath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const bytes = new Uint8Array(await screenshotFile.arrayBuffer());
    const { error: uploadErr } = await supabase.storage
      .from("support-attachments")
      .upload(safePath, bytes, {
        contentType: screenshotFile.type,
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: `Screenshot upload failed: ${uploadErr.message}` },
        { status: 500 }
      );
    }
    attachmentPath = safePath;
  }

  const { data, error } = await supabase
    .from("support_tickets")
    .insert({
      user_id: user.id,
      category,
      subject: rawSubject,
      description: rawDescription,
      affected_page: rawAffectedPage ? rawAffectedPage.slice(0, 200) : null,
      attachment_path: attachmentPath,
      status: "open",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ticket: data }, { status: 201 });
}
