import { StrapiRichText } from "@/components/strapi-rich-text";
import { RelatedLinks } from "@/components/related-links";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CatalogBrowser } from "@/components/catalog-browser";
import { ChevronRightIcon } from "@/components/icons";
import { buildBreadcrumbSchema, StructuredData } from "@/components/structured-data";
import { getListing, listingMetadata, pageUrl, type ListingSearchParams } from "@/lib/pagination";
import { isLocale, withLocale } from "@/lib/i18n";
import { getLocalizedStaticParams } from "@/lib/locale-routing";
import { getBaseSiteUrl, getCategories, getSiteSettings } from "@/lib/strapi";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<ListingSearchParams>;
};

export async function generateStaticParams() {
  return getLocalizedStaticParams(getCategories);
}

async function getCategory({ params, searchParams }: PageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const categories = await getCategories(locale);
  const category = categories.find((entry) => entry.slug === slug);
  if (!category) notFound();

  const [listing, settings] = await Promise.all([
    getListing(locale, await searchParams, category),
    getSiteSettings(locale),
  ]);
  if (!settings) notFound();
  return { ...listing, category, categories, settings };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return listingMetadata(await getCategory(props));
}

export default async function CategoryPage(props: PageProps) {
  const { locale, category, categories, path, page, products, pagination, settings } =
    await getCategory(props);

  const origin = getBaseSiteUrl();
  const breadcrumbs = [
    { name: settings.siteName, path: withLocale(locale) },
    { name: settings.navCategoriesLabel, path: withLocale(locale, "/categories") },
    { name: category.name, path },
  ];
  const heading = category.pageHeading?.trim() || category.name;
  const description = category.description || category.cardDescription;

  return (
    <section className="page-offset min-h-screen bg-[var(--color-background)]">
      <StructuredData data={[
        buildBreadcrumbSchema(origin, breadcrumbs),
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: heading,
          description,
          url: new URL(pageUrl(path, pagination.page), origin).href,
          inLanguage: locale,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: pagination.total,
            itemListElement: products.map((product, index) => ({
              "@type": "ListItem",
              position: (pagination.page - 1) * pagination.pageSize + index + 1,
              name: product.name,
              url: new URL(withLocale(locale, `/products/${product.slug}`), origin).href,
            })),
          },
        },
      ]} />
      <div className="mx-auto max-w-7xl px-6 py-10">
        <ol className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--color-muted-foreground)]">
          {breadcrumbs.map((item) => (
            <li key={item.path} className="flex items-center gap-2">
              {item.path === path ? (
                <span aria-current="page" className="text-[var(--color-foreground)]">{item.name}</span>
              ) : (
                <>
                  <Link href={item.path} className="hover:text-[var(--color-foreground)]">
                    {item.name}
                  </Link>
                  <ChevronRightIcon className="h-3 w-3" />
                </>
              )}
            </li>
          ))}
        </ol>
        <h1 className="font-display text-3xl font-bold md:text-4xl">{heading}</h1>
        <p className="mt-4 mb-10 max-w-3xl whitespace-pre-line leading-relaxed text-[var(--color-muted-foreground)]">
          {description}
        </p>
        <CatalogBrowser
          activeSlug={category.slug}
          categories={categories}
          locale={locale}
          page={page}
          products={products}
          pagination={pagination}
          path={path}
        />
        {pagination.page === 1 && (
          <>
            {category.seoContent?.trim() && (
              <StrapiRichText
                className="mt-14 max-w-3xl leading-relaxed [&_p]:text-[var(--color-muted-foreground)]"
                content={category.seoContent}
              />
            )}
            <RelatedLinks locale={locale} group={category.relatedLinks} />
          </>
        )}
      </div>
    </section>
  );
}
