import { sectionSeo } from "@/lib/page-copy";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { BlogsBrowser } from "@/components/blogs-browser";
import { getEnabledLocaleStaticParams } from "@/lib/locale-routing";
import { isLocale, withLocale } from "@/lib/i18n";
import { paginatedMetadata, readSectionParams, type ListingSearchParams } from "@/lib/pagination";
import { getBlogCategories, getBlogPage, getBlogPostPage } from "@/lib/strapi";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<ListingSearchParams>;
};

export async function generateStaticParams() {
  return getEnabledLocaleStaticParams();
}

async function loadBlogs({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const { pageNumber, slug, path } = readSectionParams(withLocale(locale, "/blogs"), await searchParams);
  const [page, categories, { posts, pagination }] = await Promise.all([
    getBlogPage(locale),
    getBlogCategories(locale),
    getBlogPostPage(locale, pageNumber, slug),
  ]);
  if (!page || (pageNumber > 1 && pageNumber > pagination.pageCount)) notFound();
  if (slug && !categories.some((category) => category.slug === slug)) notFound();

  return { locale, path, page, categories, posts, pagination, activeSlug: slug };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale, path, page, posts, pagination, activeSlug } = await loadBlogs(props);
  return paginatedMetadata({
    section: "blogs",
    locale,
    path,
    pagination,
    filtered: Boolean(activeSlug),
    seo: sectionSeo(locale, "blogs", page.seo),
    title: page.heroEyebrow,
    description: page.heroSubtitle,
    imageUrl: posts[0]?.coverImage?.url,
  });
}

export default async function BlogsPage(props: PageProps) {
  const listing = await loadBlogs(props);
  return <BlogsBrowser {...listing} />;
}
