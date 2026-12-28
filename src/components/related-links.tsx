import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import { type Locale, stripLocaleFromPath, withLocale } from "@/lib/i18n";
import type { LinkGroup } from "@/lib/strapi";

type Props = {
  locale: Locale;
  group?: LinkGroup | null;
};

export function RelatedLinks({ locale, group }: Props) {
  const heading = group?.title.trim();
  if (!heading || !group?.items?.length) return null;

  const links = new Map<string, string>();
  for (const item of group.items) {
    const name = item.label.trim();
    const path = item.href?.trim();
    if (!name || !path?.startsWith("/") || path.startsWith("//") || path.includes("\\")) continue;
    const href = withLocale(locale, stripLocaleFromPath(path));
    if (!links.has(href)) links.set(href, name);
  }
  if (!links.size) return null;

  return (
    <nav aria-label={heading} className="mt-10 border-t border-[var(--color-border)] pt-6">
      <h2 className="font-display mb-4 text-lg font-bold">{heading}</h2>
      <ul className="flex flex-wrap gap-3">
        {Array.from(links, ([href, name]) => (
          <li key={href} className="max-w-full">
            <Link
              href={href}
              className="flex items-center gap-3 rounded-2xl bg-[var(--color-panel)] px-4 py-3 text-sm font-medium transition-colors hover:text-[var(--color-primary)]"
            >
              {name}
              <ArrowRightIcon className="size-4 shrink-0 text-[var(--color-primary)]" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
