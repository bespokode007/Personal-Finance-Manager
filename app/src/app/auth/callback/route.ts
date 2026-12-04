import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";

// The email link lands here with a one-time code; swap it for a session.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const { error } = await (await supabase()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.redirect(new URL("/login?e=1", request.url));
}
