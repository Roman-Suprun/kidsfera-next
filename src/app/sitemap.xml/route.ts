import { connection } from "next/server";
import {
  getSitemapEntries,
  renderSitemapXml,
} from "@/lib/sitemap";
import { getSiteOrigin, isPreviewDeployment } from "@/lib/strapi";

export async function GET() {
  // Generate XML at request time. The underlying Strapi reads retain their
  // 60-second data cache and can be invalidated by the publication webhook.
  await connection();
  const origin = getSiteOrigin();
  const entries = await getSitemapEntries(origin);
  const body = renderSitemapXml(entries);

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      ...(isPreviewDeployment() ? { "X-Robots-Tag": "noindex, nofollow" } : {}),
    },
  });
}
