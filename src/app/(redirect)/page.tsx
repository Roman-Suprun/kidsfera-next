import { redirect } from "next/navigation";

import { getFreshEnabledLocales } from "@/lib/locale-routing";
import { getRequestLocale } from "./request-locale";

export default async function IndexPage() {
  const enabledLocales = await getFreshEnabledLocales();
  const locale = await getRequestLocale(enabledLocales);

  redirect(`/${locale}`);
}
