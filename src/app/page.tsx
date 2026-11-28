import { getConfig } from '@/lib/config';
import { getMarkdownContent, getBibtexContent, getTomlContent, getPageConfig } from '@/lib/content';
import { parseBibTeX } from '@/lib/bibtexParser';
import HomePageClient, { type HomePageLocaleData, type SectionConfig } from '@/components/home/HomePageClient';
import type { NewsItem } from '@/components/home/News';
import { Publication } from '@/types/publication';
import { BasePageConfig, PublicationPageConfig, TextPageConfig, CardPageConfig, CardItem, ContactPageConfig } from '@/types/page';
import { getRuntimeI18nConfig } from '@/lib/i18n/config';
import { getContactEmailAddresses, getNavigationHref } from '@/lib/utils';

type PageData =
  | { type: 'about'; id: string; sections: SectionConfig[] }
  | { type: 'publication'; id: string; config: PublicationPageConfig; publications: Publication[] }
  | { type: 'text'; id: string; config: TextPageConfig; content: string }
  | { type: 'card'; id: string; config: CardPageConfig }
  | { type: 'contact'; id: string; config: ContactPageConfig };

function processSections(sections: SectionConfig[], locale?: string): SectionConfig[] {
  return sections.map((section: SectionConfig) => {
    switch (section.type) {
      case 'markdown':
        return {
          ...section,
          content: section.source ? getMarkdownContent(section.source, locale) : '',
        };
      case 'publications': {
        const bibtex = getBibtexContent('publications.bib', locale);
        const allPubs = parseBibTeX(bibtex, locale);
        const filteredPubs = section.filter === 'selected'
          ? allPubs.filter((p) => p.selected)
          : allPubs;
        return {
          ...section,
          publications: filteredPubs.slice(0, section.limit || 5),
        };
      }
      case 'list': {
        const newsData = section.source ? getTomlContent<{ news: NewsItem[] }>(section.source, locale) : null;
        return {
          ...section,
          items: newsData?.news || [],
        };
      }
      case 'research':
      case 'education': {
        const data = section.source ? getTomlContent<{ description?: string; items: CardItem[] }>(section.source, locale) : null;
        return { ...section, description: data?.description ?? section.description, cards: data?.items || [] };
      }
      default:
        return section;
    }
  });
}

function versionLocalAvatar(avatar: string): string {
  const updatedAt = process.env.SITE_UPDATED_AT;
  if (!updatedAt || !avatar.startsWith('/') || avatar.startsWith('//')) return avatar;

  const base = 'https://local.invalid';
  const url = new URL(avatar, base);
  if (url.origin !== base) return avatar;

  url.searchParams.set('v', updatedAt);
  return url.pathname + url.search + url.hash;
}

function loadPageDataForLocale(locale: string | undefined): HomePageLocaleData {
  const localeConfig = getConfig(locale);
  const enableOnePageMode = localeConfig.features.enable_one_page_mode;

  const aboutConfig = getPageConfig<{ profile?: { research_interests?: string[] }; sections?: SectionConfig[] }>('about', locale);
  const researchInterests = aboutConfig?.profile?.research_interests;

  let pagesToShow: PageData[] = [];

  const embeddedItems = localeConfig.navigation.filter((item) =>
    item.type === 'section' || (item.type === 'page' && (item.target === 'about' || enableOnePageMode))
  );

  if (embeddedItems.some((item) => item.target !== 'about')) {
    pagesToShow = embeddedItems
      .map((item) => {
        const rawConfig = getPageConfig(item.target, locale);
        if (!rawConfig) return null;

        const pageConfig = rawConfig as BasePageConfig;

        if (pageConfig.type === 'about' || 'sections' in (rawConfig as object)) {
          return {
            type: 'about',
            id: item.target,
            sections: processSections((rawConfig as { sections: SectionConfig[] }).sections || [], locale),
          } as PageData;
        }

        if (pageConfig.type === 'publication') {
          const pubConfig = pageConfig as PublicationPageConfig;
          const bibtex = getBibtexContent(pubConfig.source, locale);
          return {
            type: 'publication',
            id: item.target,
            config: pubConfig,
            publications: parseBibTeX(bibtex, locale),
          } as PageData;
        }

        if (pageConfig.type === 'text') {
          const textConfig = pageConfig as TextPageConfig;
          return {
            type: 'text',
            id: item.target,
            config: textConfig,
            content: getMarkdownContent(textConfig.source, locale),
          } as PageData;
        }

        if (pageConfig.type === 'card') {
          return {
            type: 'card',
            id: item.target,
            config: pageConfig as CardPageConfig,
          } as PageData;
        }

        if (pageConfig.type === 'contact') {
          const contact = pageConfig as ContactPageConfig;
          const addresses = getContactEmailAddresses(contact.email);
          return {
            type: 'contact',
            id: item.target,
            config: {
              ...contact,
              email: {
                ...contact.email,
                addresses,
                // Cached clients from before the email layout change still read items.
                items: addresses.map((address) => ({ address })),
              },
            },
          } as PageData;
        }

        return null;
      })
      .filter((item): item is PageData => item !== null);
  } else if (aboutConfig) {
    pagesToShow = [{
      type: 'about',
      id: 'about',
      sections: processSections(aboutConfig.sections || [], locale),
    }];
  }

  const bookmarks = new Set(
    localeConfig.navigation
      .map((item) => getNavigationHref(item, enableOnePageMode))
      .filter((href) => href.startsWith('/#'))
      .map((href) => href.slice(2))
  );
  const renderedIds = pagesToShow.flatMap((page) =>
    page.type === 'about' ? [page.id, ...page.sections.map(({ id }) => id)] : [page.id]
  );
  const sectionDividers = [...new Set(renderedIds.filter((id) => bookmarks.has(id)))].slice(1);

  return {
    author: { ...localeConfig.author, avatar: versionLocalAvatar(localeConfig.author.avatar) },
    social: localeConfig.social,
    features: localeConfig.features,
    enableOnePageMode,
    researchInterests,
    pagesToShow,
    sectionDividers,
  };
}

export default function Home() {
  const baseConfig = getConfig();
  const runtimeI18n = getRuntimeI18nConfig(baseConfig.i18n);
  const targetLocales = runtimeI18n.enabled ? runtimeI18n.locales : [runtimeI18n.defaultLocale];

  const dataByLocale: Record<string, HomePageLocaleData> = {};

  for (const locale of targetLocales) {
    dataByLocale[locale] = loadPageDataForLocale(locale);
  }

  if (!dataByLocale[runtimeI18n.defaultLocale]) {
    dataByLocale[runtimeI18n.defaultLocale] = loadPageDataForLocale(undefined);
  }

  return <HomePageClient dataByLocale={dataByLocale} defaultLocale={runtimeI18n.defaultLocale} />;
}
