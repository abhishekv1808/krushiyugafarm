import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Supabase OAuth callback handler.
 *
 * For the PKCE flow (used by @supabase/supabase-js v2 by default), the code
 * verifier lives in the browser's localStorage/cookies, so the server cannot
 * exchange the code on behalf of the browser.
 *
 * Instead we redirect the browser to a client-side page (/auth/confirm) that
 * has access to the verifier and can complete the exchange itself.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');

  if (error) {
    const msg = encodeURIComponent(errorDescription || error);
    return NextResponse.redirect(`${origin}/login?error=${msg}`);
  }

  const code = searchParams.get('code');
  if (code) {
    // Pass the code to the client-side confirm page which will exchange it
    return NextResponse.redirect(`${origin}/auth/confirm?code=${code}`);
  }

  return NextResponse.redirect(`${origin}/`);
}

