import Link from "next/link";

import { filteredPath } from "@/lib/pagination";

type Props = {
  path: string;
  allLabel: string;
  activeSlug?: string;
  categories: { slug: string; name: string; color: string }[];
};

export function ListingFilters({ path, allLabel, activeSlug, categories }: Props) {
  const options = [{ slug: "", name: allLabel, color: "var(--color-primary)" }, ...categories];
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(({ slug, name, color }) => {
        const active = slug === (activeSlug ?? "");
        return (
          <Link
            key={slug}
            href={active ? path : filteredPath(path, slug)}
            scroll={false}
            prefetch={false}
            aria-current={active ? "true" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
              active
                ? "text-white"
                : "bg-[var(--color-panel)] text-[var(--color-muted-foreground)] hover:bg-[var(--color-panel-strong)]"
            }`}
            style={active ? { backgroundColor: color } : undefined}
          >
            {name}
          </Link>
        );
      })}
    </div>
  );
}
