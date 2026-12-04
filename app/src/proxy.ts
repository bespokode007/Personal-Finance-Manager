import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Refreshes the session cookie and sends anyone signed out to /login.
export async function proxy(request: NextRequest) {
  if (!url || !key) {
    // shortcut: lets the shell be previewed before Supabase exists; never in production.
    if (process.env.NODE_ENV === "development") return NextResponse.next();
    return new NextResponse("Server is missing Supabase settings", { status: 500 });
  }

  let response = NextResponse.next({ request });
  const db = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getClaims checks the token locally when it can, instead of a round trip to Supabase on every click.
  const { data } = await db.auth.getClaims();
  const open = request.nextUrl.pathname.startsWith("/login");
  if (!data?.claims && !open) return NextResponse.redirect(new URL("/login", request.url));
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon|manifest.webmanifest).*)"],
};
