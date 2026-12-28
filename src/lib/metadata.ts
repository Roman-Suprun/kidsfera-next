import type { Metadata } from "next";

import { isPreviewDeployment, type Seo } from "@/lib/strapi";

type MetadataFallback = {
  title: string;
  description: string;
  baseUrl?: string;
  canonicalPath?: string;
  imageUrl?: string | null;
  openGraphType?: "article" | "website";
};

function resolveCanonical(path?: string | null, origin?: string) {
  if (!path || !origin || !URL.canParse(path, origin)) return undefined;
  const url = new URL(path, origin);
  return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
}

// Sitemaps and language alternates should point to indexable, canonical URLs.
export function isIndexablePage(seo: Seo | null | undefined, path: string, origin: string) {
  if (seo?.noIndex) return false;
  const canonical = resolveCanonical(seo?.canonicalPath, origin);
  return !canonical || canonical === new URL(path, origin).href;
}

export function buildMetadata(
  seo: Seo | null | undefined,
  fallback: MetadataFallback,
): Metadata {
  const title = seo?.metaTitle || fallback.title;
  const description = seo?.metaDescription || fallback.description;
  const ogTitle = seo?.ogTitle || title;
  const ogDescription = seo?.ogDescription || description;
  const canonical = resolveCanonical(seo?.canonicalPath, fallback.baseUrl) ??
    resolveCanonical(fallback.canonicalPath, fallback.baseUrl);
  const imageUrl = seo?.ogImageUrl || fallback.imageUrl || undefined;
  const noIndex = Boolean(seo?.noIndex) || isPreviewDeployment();

  return {
    title,
    description,
    alternates: canonical
      ? {
          canonical,
        }
      : undefined,
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      type: fallback.openGraphType ?? "website",
      siteName: "Kidsfera",
      images: imageUrl ? [{ url: imageUrl, alt: ogTitle }] : undefined,
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title: ogTitle,
      description: ogDescription,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}
