import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildNonDestructiveProfilePatch,
  extractGoogleUserDetails,
  mapOAuthCallbackError,
} from "../src/lib/auth/oauth-profile.ts";
import {
  isValidEmail,
  isValidOtpCode,
  isValidPhoneNumber,
  isValidUsername,
  mapSupabaseAuthError,
  maskEmailAddress,
  maskPhoneNumber,
  normalizeEmail,
  normalizePhoneNumber,
  parseE164PhoneNumber,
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

test("Phone number normalization, validation, and masking support Nepal (+977) and India (+91)", () => {
  assert.equal(normalizePhoneNumber("+977", "9841234567"), "+9779841234567");
  assert.equal(normalizePhoneNumber("977", "09841-234-567"), "+9779841234567");
  assert.equal(normalizePhoneNumber("+977", "+977 9841234567"), "+9779841234567");
  assert.equal(normalizePhoneNumber("+91", "9876543210"), "+919876543210");

  assert.equal(isValidPhoneNumber("+977", "9841234567"), true);
  assert.equal(isValidPhoneNumber("+977", "9765432109"), true);
  assert.equal(isValidPhoneNumber("+977", "1234567890"), false);
  assert.equal(isValidPhoneNumber("+977", "98412345"), false);

  assert.equal(isValidPhoneNumber("+91", "9876543210"), true);
  assert.equal(isValidPhoneNumber("+91", "5123456789"), false);

  assert.equal(parseE164PhoneNumber("+977 984-123-4567"), "+9779841234567");
  assert.equal(parseE164PhoneNumber("12345"), "");

  assert.equal(maskPhoneNumber("+9779841234567"), "+977 98••••567");
  assert.equal(maskPhoneNumber("+919876543210"), "+91 98••••210");
});

test("Supabase auth error mapper distinguishes phone unconfirmed and SMS provider disabled", () => {
  const unconfirmedPhone = mapSupabaseAuthError("Phone not confirmed");
  assert.equal(unconfirmedPhone.code, "phone_not_confirmed");
  assert.equal(unconfirmedPhone.status, 403);

  const smsDisabled = mapSupabaseAuthError("Unsupported phone provider / phone_provider_disabled");
  assert.equal(smsDisabled.code, "sms_provider_unavailable");
  assert.equal(smsDisabled.status, 503);

  const missingTwilioSid = mapSupabaseAuthError("missing Twilio account SID");
  assert.equal(missingTwilioSid.code, "sms_provider_unavailable");
  assert.equal(missingTwilioSid.status, 503);

  const unregisteredOtp = mapSupabaseAuthError("Signups not allowed for otp");
  assert.equal(unregisteredOtp.status, 404);
});

test("Google OAuth profile sync extracts metadata and never overwrites existing user data", () => {
  const details = extractGoogleUserDetails({
    email: "  Student.Google@Gmail.com ",
    user_metadata: {
      name: "Aarav Shrestha",
      picture: "https://lh3.googleusercontent.com/a/avatar-test",
    },
  });
  assert.equal(details.email, "student.google@gmail.com");
  assert.equal(details.fullName, "Aarav Shrestha");
  assert.equal(details.avatarUrl, "https://lh3.googleusercontent.com/a/avatar-test");

  // Existing student with custom full name, custom avatar, and pathway: nothing overwritten.
  const noOverwritePatch = buildNonDestructiveProfilePatch(
    {
      full_name: "Aarav Custom Name",
      email: "student.google@gmail.com",
      avatar_url: "https://example.supabase.co/storage/custom.png",
      learning_pathway: "neb-pcb",
    },
    details,
    { isFreshSignup: false, requestedPathway: "prc" }
  );
  assert.equal(noOverwritePatch, null);

  // Fresh Google signup with missing avatar and requested pathway fills only missing fields.
  const fillMissingPatch = buildNonDestructiveProfilePatch(
    {
      full_name: "",
      email: "",
      avatar_url: null,
      learning_pathway: "cee-mecee-bl",
    },
    details,
    { isFreshSignup: true, requestedPathway: "prc" }
  );
  assert.deepEqual(fillMissingPatch, {
    full_name: "Aarav Shrestha",
    email: "student.google@gmail.com",
    avatar_url: "https://lh3.googleusercontent.com/a/avatar-test",
    learning_pathway: "prc",
  });
});

test("OAuth callback error mapper handles user cancellation, disabled provider, and duplicates", () => {
  const cancelled = mapOAuthCallbackError("access_denied", "The user denied the request");
  assert.equal(cancelled.isCancellation, true);
  assert.equal(cancelled.code, "oauth_cancelled");

  const disabled = mapOAuthCallbackError("Unsupported provider: provider is not enabled");
  assert.equal(disabled.isCancellation, false);
  assert.equal(disabled.code, "google_provider_disabled");

  const dup = mapOAuthCallbackError("identity_already_exists");
  assert.equal(dup.code, "duplicate_account");
});
