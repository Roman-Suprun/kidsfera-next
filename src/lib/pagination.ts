import { notFound, permanentRedirect } from "next/navigation";

import { type Locale, withLocale } from "@/lib/i18n";
import { getEnabledLocales, getPreferredLocale } from "@/lib/locale-routing";
import { buildMetadata } from "@/lib/metadata";
import {
  getBaseSiteUrl,
  getBlogPage,
  getCatalogPage,
  getProjectsPage,
  getCategories,
  getProductPage,
  hasListingPage,
  isPreviewDeployment,
  ITEMS_PER_PAGE,
  type Category,
  type Seo,
} from "@/lib/strapi";

export type ListingSearchParams = Record<string, string | string[] | undefined>;

export const paginationLabels = {
  uk: { nav: "Навігація сторінками", page: "Сторінка", prev: "Попередня сторінка", next: "Наступна сторінка" },
  ru: { nav: "Навигация по страницам", page: "Страница", prev: "Предыдущая страница", next: "Следующая страница" },
  en: { nav: "Pagination", page: "Page", prev: "Previous page", next: "Next page" },
  pl: { nav: "Nawigacja po stronach", page: "Strona", prev: "Poprzednia strona", next: "Następna strona" },
};

export function pageUrl(path: string, page: number) {
  return page === 1 ? path : `${path}${path.includes("?") ? "&" : "?"}page=${page}`;
}

function listingPath(locale: Locale, slug?: string) {
  return withLocale(locale, slug ? `/categories/${slug}` : "/catalog");
}

// Keep campaign parameters on redirects, but always use the bare URL for page one.
export function redirectListing(path: string, search: ListingSearchParams): never {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (value === undefined || (key === "page" && value === "1")) continue;
    for (const item of Array.isArray(value) ? value : [value]) query.append(key, item);
  }
  permanentRedirect(query.size ? `${path}?${query}` : path);
}

function readPage(path: string, search: ListingSearchParams) {
  if (search.page === "1") redirectListing(path, search);

  const value = search.page ?? "1";
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) notFound();
  const pageNumber = Number(value);
  if (!Number.isSafeInteger(pageNumber * ITEMS_PER_PAGE)) notFound();

  return pageNumber;
}

export function filteredPath(path: string, slug?: string) {
  return slug ? `${path}?category=${encodeURIComponent(slug)}` : path;
}

export function readSectionParams(path: string, search: ListingSearchParams) {
  const pageNumber = readPage(path, search);
  const slug = search.category;
  if (Array.isArray(slug) || slug === "") notFound();
  return { pageNumber, slug, path: filteredPath(path, slug) };
}

export async function getListing(locale: Locale, search: ListingSearchParams, category?: Category) {
  const path = listingPath(locale, category?.slug);
  const pageNumber = readPage(path, search);
  const [page, { products, pagination }] = await Promise.all([
    getCatalogPage(locale),
    getProductPage(locale, pageNumber, category?.slug),
  ]);
  if (!page || (pageNumber > 1 && pageNumber > pagination.pageCount)) notFound();

  return { locale, page, category, products, pagination, path };
}

export async function listingMetadata(listing: Awaited<ReturnType<typeof getListing>>) {
  const { locale, page, category, products, pagination, path } = listing;
  return paginatedMetadata({
    locale, path, pagination, category,
    section: "catalog",
    seo: category ? category.seo : page.seo,
    title: category ? `${category.pageHeading?.trim() || category.name} | Kidsfera` : page.title,
    description: category
      ? category.description || category.cardDescription
      : page.description || page.title,
    imageUrl: category ? category.imageUrl?.url : products[0]?.gallery[0]?.url,
  });
}

const sections = {
  catalog: { getPage: getCatalogPage, collection: "products" },
  projects: { getPage: getProjectsPage, collection: "projects" },
  blogs: { getPage: getBlogPage, collection: "blog-posts" },
} as const;

type ListingMetadata = {
  section: keyof typeof sections;
  locale: Locale;
  path: string;
  pagination: { page: number };
  category?: Category;
  filtered?: boolean;
  seo?: Seo | null;
  title: string;
  description: string;
  imageUrl?: string;
};

export async function paginatedMetadata({
  section, locale, path, pagination, category, filtered, seo, title: fallback, description, imageUrl,
}: ListingMetadata) {
  const origin = getBaseSiteUrl();
  const number = pagination.page;
  const title = seo?.metaTitle || fallback;
  const suffix = number > 1 ? ` — ${paginationLabels[locale].page} ${number}` : "";
  const metadata = buildMetadata({
    ...seo,
    metaTitle: title + suffix,
    ogTitle: (seo?.ogTitle || title) + suffix,
    canonicalPath: pageUrl(path, number),
  }, { title, description, baseUrl: origin, imageUrl });

  if (seo?.noIndex) return metadata;
  if (filtered) {
    return { ...metadata, robots: { index: false, follow: !isPreviewDeployment() } };
  }

  const { getPage, collection } = sections[section];
  const locales = await getEnabledLocales();
  const translations = await Promise.all(locales.map(async (target) => {
    const page = await getPage(target);
    if (!page || (!category && page.seo?.noIndex)) return null;

    let slug: string | undefined;
    if (category) {
      const categories = await getCategories(target);
      const translation = categories.find((entry) =>
        category.documentId ? entry.documentId === category.documentId : entry.slug === category.slug,
      );
      if (!translation || translation.seo?.noIndex) return null;
      slug = translation.slug;
    }
    if (target !== locale && (number > 1 || section === "projects")) {
      if (!(await hasListingPage(collection, target, number, slug))) return null;
    }

    const targetPath = category ? listingPath(target, slug) : withLocale(target, `/${section}`);
    const url = new URL(pageUrl(targetPath, number), origin);
    return [target, url.href] as const;
  }));
  const languages = Object.fromEntries(translations.filter((entry) => entry !== null));
  languages["x-default"] = languages[getPreferredLocale(locales)] ?? Object.values(languages)[0];

  return { ...metadata, alternates: { ...metadata.alternates, languages } };
}
