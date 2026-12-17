import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "cee-nepal",
      supabaseConfigured: isSupabaseConfigured(),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    }
  );
}
