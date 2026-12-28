import type { Locale } from "@/lib/i18n";
import type { HomePage, Project, Seo } from "@/lib/strapi";

export function homeHeading(locale: Locale, page: HomePage) {
  const lines = [page.heroTitleLine1, page.heroTitleLine2, page.heroTitleLine3];
  const title = lines.join(" ");
  if (locale === "uk" && title === "Де діти Відкривають Пригоди") {
    return ["Дитячі ігрові", "лабіринти", "від виробника"];
  }
  if (locale === "ru" && title === "Пространства для живой детской игры") {
    return ["Детские игровые", "лабиринты", "от производителя"];
  }
  return lines;
}

const sections = {
  projects: {
    uk: {
      oldTitle: "KidSfera | Проєкти",
      oldDescription: "Перегляньте реалізовані ігрові простори KidSfera у торгових центрах, парках і сімейних локаціях по всьому світу.",
      title: "Реалізовані дитячі лабіринти та майданчики | Kidsfera",
      description: "Фото дитячих ігрових зон у Києві, Вінниці, Дніпрі та інших містах України. Перегляньте площу кожного об’єкта, планування та встановлене обладнання.",
    },
    ru: {
      oldTitle: "Kidsfera | Проекты",
      oldDescription: "Изучите реализованные игровые пространства Kidsfera для торговых центров, парков и семейных локаций по всему миру.",
      title: "Готовые детские лабиринты и площадки | Проекты Kidsfera",
      description: "Фото детских игровых зон в Киеве, Виннице, Днепре и других городах Украины. Посмотрите площадь каждого объекта, планировку и установленное оборудование.",
    },
  },
  blogs: {
    uk: {
      oldTitle: "Блог KidSfera",
      oldDescription: "Думки, дослідження та практичні інсайти про бізнес атракціонів, дизайн ігрових просторів і розвиток дитини.",
      title: "Блог про дитячі лабіринти та ігрові кімнати | Kidsfera",
      description: "Як спланувати ігрову зону в кафе чи ТРЦ, що врахувати перед відкриттям батутного парку та як діти досліджують лабіринт. Статті команди Kidsfera.",
    },
    ru: {
      oldTitle: "Блог Kidsfera",
      oldDescription: "Мысли, исследования и практические инсайты о бизнесе аттракционов, дизайне игровых пространств и развитии ребёнка.",
      title: "Блог о детских лабиринтах и игровых комнатах | Kidsfera",
      description: "Как спланировать игровую зону в кафе или ТРЦ, что учесть перед открытием батутного парка и как дети исследуют лабиринт. Статьи команды Kidsfera.",
    },
  },
  about: {
    uk: {
      oldTitle: "KidSfera | Про нас",
      oldDescription: "Познайомтеся з командою, заводом, цінностями та сертифікаціями KidSfera.",
      title: "Виробництво дитячих ігрових лабіринтів | Про Kidsfera",
      description: "Як Kidsfera проєктує та виготовляє дитячі лабіринти. Перегляньте фото виробництва та дізнайтеся, як створюємо обладнання для ігрових кімнат.",
    },
    ru: {
      oldTitle: "KidSfera | О компании",
      oldDescription: "Познакомьтесь с командой, производством, ценностями и сертификациями KidSfera.",
      title: "Производство детских игровых лабиринтов | О Kidsfera",
      description: "Как Kidsfera проектирует и изготавливает детские лабиринты. Посмотрите фотографии производства и узнайте, как создаём оборудование для игровых комнат.",
    },
  },
};

// Replace only the original seed values. A later editor can override either field independently.
export function sectionSeo(locale: Locale, key: keyof typeof sections, seo?: Seo | null) {
  if (locale !== "uk" && locale !== "ru") return seo;
  const copy = sections[key][locale];
  return {
    ...seo,
    metaTitle: !seo?.metaTitle || seo.metaTitle === copy.oldTitle ? copy.title : seo.metaTitle,
    metaDescription: !seo?.metaDescription || seo.metaDescription === copy.oldDescription
      ? copy.description : seo.metaDescription,
  };
}

type CaseStudy = { heading: string; description: string };
const caseStudies: Record<string, Record<"uk" | "ru", CaseStudy>> = {
  burunduchky: {
    uk: {
      heading: "Лабіринт «Бурундучки» у Києві, 20 м²",
      description: "Як на 20 м² розмістили два рівні, спіральну гірку, канатні перешкоди та сухий басейн. Фото дитячої ігрової зони «Бурундучки» в Києві.",
    },
    ru: {
      heading: "Лабиринт «Бурундучки» в Киеве, 20 м²",
      description: "Как на 20 м² разместили два уровня, спиральную горку, канатные препятствия и сухой бассейн. Фото детской игровой зоны «Бурундучки» в Киеве.",
    },
  },
  "dream-vinnytsia": {
    uk: {
      heading: "Ігрова зона Dream у Вінниці, 25 м²",
      description: "Дитячий лабіринт «Скеля» в ігровій зоні Dream у Вінниці. Перегляньте фото готового комплексу та дізнайтеся, як використали площу 25 м².",
    },
    ru: {
      heading: "Игровая зона Dream в Виннице, 25 м²",
      description: "Детский лабиринт «Скала» в игровой зоне Dream в Виннице. Посмотрите фотографии готового комплекса и узнайте, как использовали площадь 25 м².",
    },
  },
  "dnipro-promin": {
    uk: {
      heading: "Вуличний майданчик «Промінь» у Дніпрі, 40 м²",
      description: "Фото вуличного комплексу «Альтанка пригод» у Дніпрі. Подивіться, як під синім навісом облаштували ігровий простір площею 40 м².",
    },
    ru: {
      heading: "Уличная площадка «Промінь» в Днепре, 40 м²",
      description: "Фото уличного комплекса «Беседка приключений» в Днепре. Посмотрите, как под синим навесом обустроили игровое пространство площадью 40 м².",
    },
  },
  "private-complex": {
    uk: {
      heading: "Ігровий комплекс в Івано-Франківську, 45 м²",
      description: "Лабіринт «Оазис» у приватному дитячому центрі. На фото видно, як чорний каркас і сітка поєднуються з яскравими ігровими елементами.",
    },
    ru: {
      heading: "Игровой комплекс в Ивано-Франковске, 45 м²",
      description: "Лабиринт «Оазис» в частном детском центре. На фотографиях видно, как чёрный каркас и сетка сочетаются с яркими игровыми элементами.",
    },
  },
  "ternopil-albion": {
    uk: {
      heading: "Дитячий лабіринт Albion у Тернополі, 40 м²",
      description: "Фото багаторівневого лабіринту Albion у Тернополі. Як на площі 40 м² розташували ігрові переходи, кольорові сітки та пластикову гірку.",
    },
    ru: {
      heading: "Детский лабиринт Albion в Тернополе, 40 м²",
      description: "Фото многоуровневого лабиринта Albion в Тернополе. Как на площади 40 м² расположили игровые переходы, цветные сетки и пластиковую горку.",
    },
  },
};

export function projectCopy(locale: Locale, project: Project) {
  const copy = locale === "uk" || locale === "ru" ? caseStudies[project.slug]?.[locale] : undefined;
  const heading = project.pageHeading?.trim() || copy?.heading ||
    [project.title, project.location, project.area].filter(Boolean).join(", ");
  const summary = (project.subtitle || project.description || heading).replace(/\s+/g, " ").trim();
  return {
    heading,
    title: heading + " | Kidsfera",
    description: copy?.description ||
      (summary.length > 160 ? summary.slice(0, 159).replace(/\s+\S*$/, "") + "…" : summary),
  };
}
