import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

// Handles the PKCE callback from Supabase's default email flow:
//   {{ .ConfirmationURL }} → Supabase /auth/v1/verify → redirects here with ?code=...
// We exchange the code for a session, then route invites/recoveries to /set-password.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error.message)}`);
  }

  // For fresh invites the user has no password yet → send them to set one.
  // We detect this with a simple heuristic: if last_sign_in_at is null, it's their first session.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user && !user.last_sign_in_at) {
    return NextResponse.redirect(`${origin}/set-password`);
  }

  return NextResponse.redirect(`${origin}${next ?? "/dashboard"}`);
}
