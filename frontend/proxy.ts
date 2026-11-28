import { NextResponse, type NextRequest } from "next/server";

/**
 * Staff sign-in for Careloop Admin, and the server-side admin key for the API.
 *
 * - `/admin/*` asks for a username and password (HTTP Basic) when
 *   CARELOOP_ADMIN_PASSWORD is set. A successful sign-in sets an httpOnly
 *   cookie so the admin pages' API calls are recognised too.
 * - Staff API calls through `/careloop-api/*` need that sign-in, and get the
 *   `X-Careloop-Admin-Key` header added here, so the key never reaches a browser.
 * - Customer endpoints (chat answers, reply polling, unsubscribe, health) stay public.
 *
 * With no password configured (local development) everything stays open.
 */

const COOKIE = "careloop_admin";
const ADMIN_KEY_HEADER = "x-careloop-admin-key";

const PUBLIC_API = [
  /^\/careloop-api\/health$/,
  /^\/careloop-api\/api\/v1\/answer$/,
  /^\/careloop-api\/api\/v1\/conversations\/\d+\/updates$/,
  /^\/careloop-api\/api\/v1\/emails\/(unsubscribe|resubscribe)(\/one-click)?$/,
];

async function sessionValue(username: string, password: string): Promise<string> {
  const data = new TextEncoder().encode(`careloop-admin:${username}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function basicCredentials(request: NextRequest): [string, string] | null {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Basic ")) return null;
  try {
    const decoded = atob(header.slice(6));
    const split = decoded.indexOf(":");
    return split < 0 ? null : [decoded.slice(0, split), decoded.slice(split + 1)];
  } catch {
    return null;
  }
}

function challenge() {
  return new NextResponse("Sign in to Careloop Admin.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Careloop Admin", charset="UTF-8"' },
  });
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const headers = new Headers(request.headers);
  // Never trust an admin key sent by a browser.
  headers.delete(ADMIN_KEY_HEADER);

  if (path.startsWith("/careloop-api/") && PUBLIC_API.some((pattern) => pattern.test(path))) {
    return NextResponse.next({ request: { headers } });
  }

  const username = process.env.CARELOOP_ADMIN_USERNAME || "admin";
  const password = process.env.CARELOOP_ADMIN_PASSWORD;
  let setCookie: string | null = null;

  if (password) {
    const expected = await sessionValue(username, password);
    const cookieOk = request.cookies.get(COOKIE)?.value === expected;
    if (!cookieOk) {
      const credentials = basicCredentials(request);
      const valid = credentials && credentials[0] === username && credentials[1] === password;
      if (!valid) {
        // Pages get the browser's sign-in prompt; API calls just get a 401.
        return path.startsWith("/admin")
          ? challenge()
          : NextResponse.json({ detail: "Sign in to Careloop Admin first" }, { status: 401 });
      }
      setCookie = expected;
    }
  }

  const apiKey = process.env.CARELOOP_ADMIN_API_KEY;
  if (path.startsWith("/careloop-api/") && apiKey) headers.set(ADMIN_KEY_HEADER, apiKey);

  const response = NextResponse.next({ request: { headers } });
  if (setCookie) {
    response.cookies.set(COOKIE, setCookie, {
      httpOnly: true,
      sameSite: "strict",
      secure: request.nextUrl.protocol === "https:",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/careloop-api/:path*"],
};
