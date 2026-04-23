import { type EmailOtpType } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

// Handles the link in Supabase's invite/recovery/signup emails.
// The email template uses {{ .ConfirmationURL }} which Supabase builds as:
//   {SITE_URL}/auth/confirm?token_hash=...&type=invite|recovery|signup|email_change
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  if (!token_hash || !type) {
    return NextResponse.redirect(`${origin}/login?error=missing_token`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type, token_hash });

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error.message)}`);
  }

  // Invite and recovery flows both land on set-password so the user can set
  // (or reset) their own password before reaching the dashboard.
  if (type === "invite" || type === "recovery") {
    return NextResponse.redirect(`${origin}/set-password`);
  }

  return NextResponse.redirect(`${origin}/dashboard`);
}
