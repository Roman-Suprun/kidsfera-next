import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { CatalogBrowser } from "@/components/catalog-browser";
import {
  getListing,
  listingMetadata,
  redirectListing,
  type ListingSearchParams,
} from "@/lib/pagination";
import { getEnabledLocaleStaticParams } from "@/lib/locale-routing";
import { isLocale, withLocale } from "@/lib/i18n";
import { getCategories } from "@/lib/strapi";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<ListingSearchParams>;
};

export async function generateStaticParams() {
  return getEnabledLocaleStaticParams();
}

async function getCatalog({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const { category, ...rest } = await searchParams;
  const slug = Array.isArray(category) ? category[0] : category;
  if (slug) {
    const categories = await getCategories(locale);
    if (!categories.some((entry) => entry.slug === slug)) {
      notFound();
    }

    redirectListing(withLocale(locale, `/categories/${slug}`), rest);
  }

  const [listing, categories] = await Promise.all([getListing(locale, rest), getCategories(locale)]);
  return { ...listing, categories };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return listingMetadata(await getCatalog(props));
}

export default async function CatalogPage(props: PageProps) {
  const { locale, page, products, pagination, path, categories } = await getCatalog(props);

  return (
    <section className="page-offset min-h-screen bg-[var(--color-background)]">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--color-primary)]">
              {page.filterByLabel}
            </p>
            <h1 className="font-display text-3xl font-bold md:text-4xl">
              {page.title}
            </h1>
          </div>
        </div>

        <CatalogBrowser
          categories={categories}
          locale={locale}
          page={page}
          products={products}
          pagination={pagination}
          path={path}
        />
      </div>
    </section>
  );
}
