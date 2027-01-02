import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "./config";

const PROTECTED_PREFIXES = ["/dashboard", "/admin"];
const AUTH_PAGES = ["/login", "/register", "/forgot-password"];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const config = getSupabaseConfig();

  if (!config) {
    if (matchesPrefix(pathname, PROTECTED_PREFIXES)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("setup", "supabase");
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  // Public routes never depend on middleware session verification, so skip
  // remote Supabase Auth checks and render public pages immediately.
  const requiresSessionCheck =
    matchesPrefix(pathname, PROTECTED_PREFIXES) ||
    AUTH_PAGES.includes(pathname) ||
    pathname === "/verify-email";
  if (!requiresSessionCheck) {
    return NextResponse.next({ request });
  }

  // Fast path: anonymous visitors without Supabase session cookies have no
  // session to refresh before redirecting or rendering auth forms.
  const hasAuthCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));
  if (!hasAuthCookie && !matchesPrefix(pathname, PROTECTED_PREFIXES)) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  // Always verify session with getUser() so expired tokens are refreshed safely.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isConfirmedUser = Boolean(
    user?.email_confirmed_at || user?.phone_confirmed_at
  );

  if (!user && matchesPrefix(pathname, PROTECTED_PREFIXES)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && !isConfirmedUser && matchesPrefix(pathname, PROTECTED_PREFIXES)) {
    const verifyUrl = new URL("/verify-email", request.url);
    if (user.phone && !user.email) {
      verifyUrl.searchParams.set("method", "phone");
      verifyUrl.searchParams.set(
        "phone",
        user.phone.startsWith("+") ? user.phone : `+${user.phone}`
      );
    } else if (user.email) {
      verifyUrl.searchParams.set("method", "email");
      verifyUrl.searchParams.set("email", user.email);
    }
    verifyUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(verifyUrl);
  }

  if (user && isConfirmedUser && pathname === "/verify-email") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (user && matchesPrefix(pathname, PROTECTED_PREFIXES)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_suspended")
      .eq("id", user.id)
      .maybeSingle<{ role?: string; is_suspended?: boolean }>();

    if (profile?.is_suspended) {
      await supabase.auth.signOut();
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "suspended");
      const redirectResp = NextResponse.redirect(loginUrl);
      supabaseResponse.cookies.getAll().forEach((cookie) => {
        redirectResp.cookies.set(cookie);
      });
      return redirectResp;
    }

    if (matchesPrefix(pathname, ["/admin"]) && profile?.role !== "admin") {
      const dashUrl = new URL("/dashboard", request.url);
      dashUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(dashUrl);
    }
  }

  if (user && isConfirmedUser && AUTH_PAGES.includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return supabaseResponse;
}
