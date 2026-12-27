import Link from "next/link";

import { Pagination } from "@/components/pagination";
import { ArrowRightIcon, ChevronDownIcon, SlidersHorizontalIcon } from "@/components/icons";
import { StrapiImage } from "@/components/strapi-image";
import { formatItemCount, type Locale, withLocale } from "@/lib/i18n";
import { getProductPriceLabel, type CatalogPage, type Category, type Product, type PaginationInfo } from "@/lib/strapi";

type Props = {
  locale: Locale;
  page: CatalogPage;
  categories: Category[];
  products: Product[];
  path: string;
  pagination: PaginationInfo;
  activeSlug?: string;
};

export function CatalogBrowser({ locale, page, categories, products, path, pagination, activeSlug }: Props) {
  const navigation = (
    <nav aria-label={page.categoryLabel} className="flex flex-col gap-1">
      <Link
        href={withLocale(locale, "/catalog")}
        aria-current={!activeSlug ? "page" : undefined}
        className="rounded-xl px-3 py-2 text-sm text-[var(--color-muted-foreground)] hover:bg-[var(--color-panel)] aria-[current=page]:bg-[var(--color-primary)] aria-[current=page]:font-semibold aria-[current=page]:text-white"
      >
        {page.allLabel}
      </Link>
      {categories.map((category) => {
        const active = category.slug === activeSlug;
        return (
          <Link
            key={category.slug}
            href={withLocale(locale, `/categories/${category.slug}`)}
            aria-current={active ? "page" : undefined}
            className="rounded-xl px-3 py-2 text-sm text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-panel)] hover:text-[var(--color-foreground)] aria-[current=page]:font-semibold aria-[current=page]:text-[var(--color-foreground)]"
            style={active ? { backgroundColor: `${category.themeColor}22` } : undefined}
          >
            {category.name}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex gap-8">
      <aside className="hidden w-56 shrink-0 md:block">
        <div className="sticky top-[calc(var(--site-header-height)+1.5rem)]">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[var(--color-muted-foreground)]">
            {page.categoryLabel}
          </p>
          {navigation}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="relative mb-6 md:text-right">
          <details key={activeSlug} className="group md:hidden">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-xl bg-[var(--color-panel)] px-4 py-2.5 text-sm font-medium">
              <SlidersHorizontalIcon className="h-4 w-4" />
              {page.filtersLabel}
              <ChevronDownIcon className="h-3.5 w-3.5 group-open:rotate-180" />
            </summary>
            <div className="mt-4 rounded-2xl border border-[var(--color-border)] bg-white p-4">
              {navigation}
            </div>
          </details>
          <p className="absolute top-0 right-0 py-2.5 text-sm text-[var(--color-muted-foreground)] md:static md:py-0">
            {formatItemCount(locale, pagination.total, page.itemsLabel)}
          </p>
        </div>

        {products.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <Link
                key={product.slug}
                className="group overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white text-left transition-all hover:border-[color:rgba(255,69,0,0.3)] hover:shadow-lg focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                href={withLocale(locale, `/products/${product.slug}`)}
              >
                <div className="relative aspect-[4/3] bg-[var(--color-panel)]">
                  {product.gallery[0] ? (
                    <StrapiImage
                      alt={product.gallery[0].alt}
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      fill
                      image={product.gallery[0]}
                      sizes="(min-width: 1280px) 20vw, (min-width: 640px) 50vw, 100vw"
                    />
                  ) : null}
                  {product.categories.length ? (
                    <div className="absolute left-3 top-3 flex max-w-[70%] flex-wrap gap-1">
                      {product.categories.slice(0, 2).map((category) => (
                        <span
                          key={`${product.slug}-${category.slug}`}
                          className="inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold text-white"
                          style={{ backgroundColor: category.themeColor }}
                        >
                          {category.name}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {product.certifications.length ? (
                    <div className="absolute right-3 top-3 flex gap-1">
                      {product.certifications.slice(0, 2).map((badge) => (
                        <span
                          key={badge.label}
                          className="inline-flex rounded-full bg-white/90 px-2 py-1 text-[10px] font-bold text-[var(--color-foreground)]"
                        >
                          {badge.label}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="p-5">
                  <h2
                    className="font-display mb-1 text-base font-bold"
                    style={{ fontSize: "0.85rem" }}
                  >
                    {product.name}
                  </h2>
                  <div className="mt-5 flex items-center justify-between gap-4">
                    <span className="text-sm font-bold text-[var(--color-primary)]">
                      {getProductPriceLabel(product, locale)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--color-muted-foreground)] transition-all group-hover:gap-2 group-hover:text-[var(--color-primary)]">
                      {page.viewDetailsLabel}
                      <ArrowRightIcon className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center text-[var(--color-muted-foreground)]">
            {page.noResultsLabel}
          </div>
        )}
        <Pagination locale={locale} path={path} pagination={pagination} />
      </div>
    </div>
  );
}
