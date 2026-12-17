import { type NextRequest, NextResponse } from "next/server";
import { isLang, isPortalPath, LANG_COOKIE, LANG_HEADER, type Lang, sitePath, splitLang } from "@/lib/i18n";

const YEAR = 365 * 24 * 60 * 60;

function preferred(header: string | null): Lang {
  const wanted = (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.map((param) => param.trim()).find((param) => param.startsWith("q="));
      return { lang: tag.split("-")[0], weight: q ? Number(q.slice(2)) || 0 : 1 };
    })
    .filter((item) => item.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .find((item) => isLang(item.lang));
  return wanted ? (wanted.lang as Lang) : "en";
}

function remember(response: NextResponse, lang: Lang) {
  response.cookies.set(LANG_COOKIE, lang, { path: "/", maxAge: YEAR, sameSite: "lax" });
  return response;
}

function redirect(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.redirect(url);
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { prefix, path } = splitLang(pathname);
  const portal = isPortalPath(path);
  const cookie = request.cookies.get(LANG_COOKIE)?.value;
  const saved = isLang(cookie) ? cookie : null;

  if (prefix === "en" || (prefix && portal)) return remember(redirect(request, path), prefix);

  const choice = saved ?? preferred(request.headers.get("accept-language"));
  const reading = request.method === "GET" || request.method === "HEAD";
  if (!prefix && !portal && choice !== "en" && reading) return redirect(request, sitePath(choice, path));

  const lang = prefix ?? (portal ? choice : "en");

  if (/^\/portal(?=\/|$)/.test(path)) {
    const hasSession = request.cookies.has("better-auth.session_token") || request.cookies.has("__Secure-better-auth.session_token");
    if (!hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      if (path !== "/portal") url.searchParams.set("next", path + search);
      return NextResponse.redirect(url);
    }
  }

  const headers = new Headers(request.headers);
  headers.set(LANG_HEADER, lang);
  const url = request.nextUrl.clone();
  url.pathname = `/${lang}${path === "/" ? "" : path}`;
  const response = NextResponse.rewrite(url, { request: { headers } });
  return prefix && saved !== prefix ? remember(response, prefix) : response;
}

export const config = {
  matcher: ["/((?!api/|_next/|og/|robots\\.txt|sitemap\\.xml|favicon\\.ico|icon\\.svg|apple-icon\\.png).*)"],
};
