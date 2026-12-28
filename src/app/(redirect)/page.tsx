import { redirect } from "next/navigation";
import { connection } from "next/server";

import { getFreshEnabledLocales } from "@/lib/locale-routing";
import { getRequestLocale } from "./request-locale";

export default async function IndexPage() {
  // Stop prerendering before the uncached Strapi request for enabled languages.
  await connection();
  const enabledLocales = await getFreshEnabledLocales();
  const locale = await getRequestLocale(enabledLocales);

  redirect(`/${locale}`);
}
