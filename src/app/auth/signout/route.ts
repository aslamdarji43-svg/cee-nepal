import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("message", "signed-out");
  return NextResponse.redirect(loginUrl, { status: 303 });
}
