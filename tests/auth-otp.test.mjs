import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  isValidEmail,
  isValidOtpCode,
  isValidUsername,
  mapSupabaseAuthError,
  maskEmailAddress,
  normalizeEmail,
  sanitizeOtpInput,
  VALID_LEARNING_PATHWAYS,
} from "../src/lib/auth/otp-validation.ts";
import {
  buildConfirmSignupOtpEmailHtml,
  CEE_NEPAL_EMAIL_SUBJECT,
  CEE_NEPAL_FOOTER_TAGLINE,
  CEE_NEPAL_LOGO_URL,
  CEE_NEPAL_SITE_URL,
} from "../src/lib/auth/otp-email-template.ts";

test("OTP sanitization and 6-digit validation enforce numeric 6-digit codes", () => {
  assert.equal(sanitizeOtpInput("12a3-4 5678"), "123456");
  assert.equal(sanitizeOtpInput("9081"), "9081");
  assert.equal(isValidOtpCode("482910"), true);
  assert.equal(isValidOtpCode("48291"), false);
  assert.equal(isValidOtpCode("48291a"), false);
  assert.equal(isValidOtpCode(""), false);
});

test("Email normalization, masking, and username validation behave safely", () => {
  assert.equal(normalizeEmail("  Student@Example.COM "), "student@example.com");
  assert.equal(isValidEmail("student@gmail.com"), true);
  assert.equal(isValidEmail("invalid-email"), false);
  assert.equal(maskEmailAddress("aslamdarji43@gmail.com"), "as***3@gmail.com");
  assert.equal(isValidUsername("cee_aspirant"), true);
  assert.equal(isValidUsername("ab"), false);
  assert.equal(isValidUsername("bad user!"), false);
  assert.deepEqual([...VALID_LEARNING_PATHWAYS], ["cee-mecee-bl", "neb-pcb", "prc"]);
});

test("Supabase auth error mapper distinguishes expired, invalid, duplicate, and rate limits", () => {
  const expired = mapSupabaseAuthError("Token has expired or is invalid");
  assert.equal(expired.code, "otp_expired");
  assert.equal(expired.status, 400);

  const invalid = mapSupabaseAuthError("Invalid otp token");
  assert.equal(invalid.code, "invalid_otp");

  const dup = mapSupabaseAuthError("User already registered");
  assert.equal(dup.code, "already_registered");
  assert.equal(dup.status, 409);

  const throttled = mapSupabaseAuthError("For security purposes, you can only request this after 42 seconds.");
  assert.equal(throttled.code, "rate_limited");
  assert.equal(throttled.status, 429);
});

test("Branded OTP email template uses 6-digit Token placeholder, logo, expiry, footer, and zero Supabase branding", () => {
  const html = buildConfirmSignupOtpEmailHtml(2026);
  const templateFile = fs.readFileSync(
    path.join(process.cwd(), "supabase", "email-templates", "confirm-signup-otp.html"),
    "utf8"
  );

  for (const source of [html, templateFile]) {
    assert.ok(source.includes("{{ .Token }}"), "Must use Supabase {{ .Token }} OTP placeholder");
    assert.ok(!source.includes("{{ .ConfirmationURL }}"), "Must not use confirmation-link flow");
    assert.ok(source.includes(CEE_NEPAL_LOGO_URL), "Must display CEE Nepal website logo asset");
    assert.ok(source.includes("Expires in 10 minutes"), "Must state 10-minute expiration");
    assert.ok(source.includes(CEE_NEPAL_FOOTER_TAGLINE), "Must include branded footer tagline");
    assert.ok(source.includes(CEE_NEPAL_SITE_URL), "Must include CEE Nepal URL");
    assert.ok(
      !source.toLowerCase().includes("supabase"),
      "Must contain zero Supabase branding in the email"
    );
  }

  assert.equal(CEE_NEPAL_EMAIL_SUBJECT, "Your CEE Nepal Verification Code");
});
