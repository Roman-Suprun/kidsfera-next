import type { NextRequest } from "next/server";

import { withLocale } from "@/lib/i18n";
import { getEnabledLocales } from "@/lib/locale-routing";
import { getRequestLocale } from "./request-locale";

export async function redirectLegacyPage(request: NextRequest) {
  const locale = await getRequestLocale(await getEnabledLocales());
  const { pathname, searchParams } = request.nextUrl;
  const query = new URLSearchParams(searchParams);
  let path = pathname;

  if (pathname === "/catalog") {
    const category = query.get("category");
    if (category && /^[a-z0-9-]+$/.test(category)) path = `/categories/${category}`;
    query.delete("category");
  }
  if (query.get("page") === "1") query.delete("page");

  // The old path is retired, but the destination depends on each visitor's language.
  return new Response(null, {
    status: 308,
    headers: {
      Location: withLocale(locale, path) + (query.size ? `?${query}` : ""),
      "Cache-Control": "private, no-store",
      Vary: "Cookie, Accept-Language",
    },
  });
}
