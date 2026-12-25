export const CEE_NEPAL_EMAIL_SUBJECT = "Your CEE Nepal Verification Code";
export const CEE_NEPAL_SENDER_NAME = "CEE Nepal";
export const CEE_NEPAL_RECOMMENDED_SENDER_EMAIL = "hello@cee-nepal.vercel.app";
export const CEE_NEPAL_SITE_URL = "https://cee-nepal.vercel.app";
export const CEE_NEPAL_LOGO_URL = `${CEE_NEPAL_SITE_URL}/icons/icon-192.png`;
export const CEE_NEPAL_FOOTER_TAGLINE =
  "CEE Nepal – Your Journey to Medical Excellence Starts Here.";

/**
 * Generates the Supabase Go-template HTML email for 6-digit signup OTP verification.
 * Uses only inline styles and HTML tables for broad Gmail/Outlook/Apple Mail compatibility,
 * the hosted CEE Nepal PNG icon from public/icons/icon-192.png, and zero external branding.
 */
export function buildConfirmSignupOtpEmailHtml(year = new Date().getFullYear()): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${CEE_NEPAL_EMAIL_SUBJECT}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f1f5f9;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(11,31,58,0.08);">
            <!-- Navy Brand Header -->
            <tr>
              <td style="background-color:#0b1f3a;background-image:linear-gradient(135deg,#0b1f3a 0%,#14366b 100%);padding:24px 32px;text-align:left;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="vertical-align:middle;width:48px;">
                      <img src="${CEE_NEPAL_LOGO_URL}" alt="CEE Nepal Logo" width="44" height="44" style="display:block;border-radius:10px;border:1px solid rgba(255,255,255,0.18);" />
                    </td>
                    <td style="vertical-align:middle;padding-left:14px;">
                      <div style="font-size:20px;font-weight:700;letter-spacing:-0.02em;color:#ffffff;line-height:1.2;">CEE Nepal</div>
                      <div style="font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#93c5fd;margin-top:3px;">MECEE-BL Preparation Portal</div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Main Content -->
            <tr>
              <td style="padding:36px 32px 28px 32px;">
                <div style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;font-size:12px;font-weight:600;letter-spacing:0.04em;margin-bottom:16px;">
                  Email Verification
                </div>

                <h1 style="margin:0 0 12px 0;font-size:24px;font-weight:700;color:#0b1f3a;line-height:1.25;">
                  Verify Your CEE Nepal Account
                </h1>

                <p style="margin:0 0 24px 0;font-size:15px;line-height:1.65;color:#334155;">
                  Welcome to CEE Nepal! Enter the 6-digit verification code below on our website to confirm <strong>{{ .Email }}</strong> and unlock your student dashboard, syllabus tracker, MCQs, and mock examinations.
                </p>

                <!-- Prominent 6-Digit OTP Box -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px 0;">
                  <tr>
                    <td align="center" style="background-color:#f8fafc;border:1.5px dashed #1d4ed8;border-radius:14px;padding:24px 16px;">
                      <div style="font-size:12px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#64748b;margin-bottom:10px;">
                        Your 6-Digit Verification Code
                      </div>
                      <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:38px;font-weight:800;letter-spacing:10px;color:#0b1f3a;line-height:1.15;padding-left:10px;">
                        {{ .Token }}
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- Expiry & Security Notice -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px 0;background-color:#fffbeb;border:1px solid #fde68a;border-radius:10px;">
                  <tr>
                    <td style="padding:12px 16px;font-size:13px;line-height:1.55;color:#92400e;">
                      <strong>Expires in 10 minutes.</strong> Enter this code on the verification screen on <a href="{{ .SiteURL }}/verify-email" style="color:#1d4ed8;font-weight:600;text-decoration:none;">cee-nepal.vercel.app</a>. Never share this code with anyone.
                    </td>
                  </tr>
                </table>

                <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">
                  Didn&rsquo;t request this account? You can safely ignore this email &mdash; no account will be activated without verification.
                </p>
              </td>
            </tr>

            <!-- Divider -->
            <tr>
              <td style="padding:0 32px;">
                <div style="height:1px;background-color:#e2e8f0;"></div>
              </td>
            </tr>

            <!-- Branded Footer -->
            <tr>
              <td style="padding:22px 32px 28px 32px;background-color:#f8fafc;text-align:center;">
                <p style="margin:0 0 8px 0;font-size:13px;font-weight:600;color:#0b1f3a;">
                  ${CEE_NEPAL_FOOTER_TAGLINE}
                </p>
                <p style="margin:0;font-size:12px;line-height:1.6;color:#64748b;">
                  <a href="${CEE_NEPAL_SITE_URL}" style="color:#1d4ed8;text-decoration:none;font-weight:600;">${CEE_NEPAL_SITE_URL}</a>
                  &nbsp;&bull;&nbsp;
                  &copy; ${year} CEE Nepal. All rights reserved.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
