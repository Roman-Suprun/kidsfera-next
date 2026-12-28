import { cookies, headers } from "next/headers";

import { getLocaleFromHeader, localeCookie, type Locale } from "@/lib/i18n";
import { getPreferredLocale } from "@/lib/locale-routing";

export async function getRequestLocale(enabled: readonly Locale[]) {
  const selected = (await cookies()).get(localeCookie)?.value;
  return enabled.find((locale) => locale === selected) ??
    getLocaleFromHeader((await headers()).get("accept-language"), enabled, getPreferredLocale(enabled));
}
