import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductGrid } from "@/components/catalog-browser";
import { ArrowRightIcon, ChevronRightIcon } from "@/components/icons";
import { QuoteRequestLink } from "@/components/quote-request-link";
import { RelatedLinks } from "@/components/related-links";
import { buildBreadcrumbSchema, StructuredData } from "@/components/structured-data";
import { isLocale, withLocale } from "@/lib/i18n";
import { getEnabledLocales, getLocalizedStaticParams, getPreferredLocale } from "@/lib/locale-routing";
import { buildMetadata, isIndexablePage } from "@/lib/metadata";
import { StrapiRichText } from "@/components/strapi-rich-text";
import { getBaseSiteUrl, getCatalogPage, getProducts, getSiteSettings, getSolutions } from "@/lib/strapi";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  return getLocalizedStaticParams(getSolutions);
}

async function loadSolution({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const enabled = await getEnabledLocales();
  if (!enabled.includes(locale)) notFound();
  const solution = (await getSolutions(locale)).find((item) => item.slug === slug);
  if (!solution) notFound();

  const [page, settings, catalog] = await Promise.all([
    getCatalogPage(locale), getSiteSettings(locale), getProducts(locale),
  ]);
  if (!page || !settings) notFound();
  const bySlug = new Map(catalog.map((product) => [product.slug, product]));
  const products = solution.products.flatMap(({ slug }) => {
    const product = bySlug.get(slug);
    return product && !product.seo?.noIndex ? [product] : [];
  });
  const path = withLocale(locale, `/solutions/${solution.slug}`);
  return { locale, solution, enabled, page, settings, products, path };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, solution, enabled, path, products } = await loadSolution(props);
  const baseUrl = getBaseSiteUrl();
  const metadata = buildMetadata(solution.seo, {
    title: solution.heading,
    description: solution.description,
    canonicalPath: path,
    baseUrl,
    imageUrl: products[0]?.gallery[0]?.url,
  });
  if (!isIndexablePage(solution.seo, path, baseUrl)) return metadata;
  const translations = await Promise.all(enabled.map(async (target) => {
    const translation = target === locale ? solution : (await getSolutions(target)).find(
      (item) => item.documentId === solution.documentId,
    );
    if (!translation) return null;
    const url = withLocale(target, `/solutions/${translation.slug}`);
    if (!isIndexablePage(translation.seo, url, baseUrl)) return null;
    return [target, new URL(url, baseUrl).href] as const;
  }));
  const languages = Object.fromEntries(translations.filter((entry) => entry !== null));
  languages["x-default"] = languages[getPreferredLocale(enabled)] ?? languages[locale];
  return { ...metadata, alternates: { ...metadata.alternates, languages } };
}

export default async function SolutionPage(props: Props) {
  const { locale, solution, path, page, settings, products } = await loadSolution(props);
  const origin = getBaseSiteUrl();
  const crumbs = [
    { name: settings.siteName, path: withLocale(locale) },
    { name: settings.navCategoriesLabel, path: withLocale(locale, "/categories") },
    { name: solution.heading, path },
  ];
  const items = products.map(({ slug, name }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    url: new URL(withLocale(locale, "/products/" + slug), origin).href,
  }));

  return (
    <section className="page-offset min-h-screen bg-[var(--color-background)]">
      <StructuredData data={[
        buildBreadcrumbSchema(origin, crumbs),
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: solution.heading,
          description: solution.description,
          inLanguage: locale,
          url: new URL(path, origin).href,
          mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items },
        },
      ]} />
      <div className="site-container py-12">
        <ol className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted-foreground)]">
          {crumbs.map((crumb) => (
            <li key={crumb.path} className="flex items-center gap-2">
              {crumb.path === path ? <span aria-current="page">{crumb.name}</span> : (
                <>
                  <Link href={crumb.path} className="hover:underline">{crumb.name}</Link>
                  <ChevronRightIcon className="size-3" />
                </>
              )}
            </li>
          ))}
        </ol>
        <h1 className="font-display max-w-4xl text-3xl font-bold md:text-5xl">{solution.heading}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[var(--color-muted-foreground)]">
          {solution.description}
        </p>
        <QuoteRequestLink
          locale={locale}
          message={solution.request}
          className="mt-6 mb-10 inline-flex items-center gap-3 rounded-2xl bg-[var(--color-primary)] px-6 py-4 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          {solution.ctaLabel}
          <ArrowRightIcon className="size-4" />
        </QuoteRequestLink>
        {products.length > 0 && <ProductGrid products={products} locale={locale} page={page} />}
        {solution.seoContent?.trim() && (
          <StrapiRichText
            className="mt-12 max-w-3xl leading-relaxed [&_p]:text-[var(--color-muted-foreground)]"
            content={solution.seoContent}
          />
        )}
        <RelatedLinks locale={locale} group={solution.relatedLinks} />
      </div>
    </section>
  );
}
