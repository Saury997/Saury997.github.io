'use client';

import Profile from '@/components/home/Profile';
import About from '@/components/home/About';
import { Education, ResearchInterests } from '@/components/home/AcademicSections';
import SelectedPublications from '@/components/home/SelectedPublications';
import News, { NewsItem } from '@/components/home/News';
import PublicationsList from '@/components/publications/PublicationsList';
import TextPage from '@/components/pages/TextPage';
import CardPage from '@/components/pages/CardPage';
import type { SiteConfig } from '@/lib/config';
import { Publication } from '@/types/publication';
import { CardItem, CardPageConfig, PublicationPageConfig, TextPageConfig } from '@/types/page';
import { useLocaleStore } from '@/lib/stores/localeStore';

export interface SectionConfig {
  id: string;
  type: 'markdown' | 'publications' | 'list' | 'research' | 'education';
  title?: string;
  source?: string;
  filter?: string;
  limit?: number;
  content?: string;
  publications?: Publication[];
  items?: NewsItem[];
  cards?: CardItem[];
}

type PageData =
  | { type: 'about'; id: string; sections: SectionConfig[] }
  | { type: 'publication'; id: string; config: PublicationPageConfig; publications: Publication[] }
  | { type: 'text'; id: string; config: TextPageConfig; content: string }
  | { type: 'card'; id: string; config: CardPageConfig };

export interface HomePageLocaleData {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  enableOnePageMode?: boolean;
  researchInterests?: string[];
  pagesToShow: PageData[];
}

interface HomePageClientProps {
  dataByLocale: Record<string, HomePageLocaleData>;
  defaultLocale: string;
}

const homeColumns = 'mx-auto max-w-6xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-3 lg:px-8';

export default function HomePageClient({ dataByLocale, defaultLocale }: HomePageClientProps) {
  const locale = useLocaleStore((state) => state.locale);
  const fallback = dataByLocale[defaultLocale] || Object.values(dataByLocale)[0];
  const data = dataByLocale[locale] || fallback;

  if (!data) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className={`grid ${homeColumns}`}>
        <aside className="contents lg:pointer-events-none lg:fixed lg:inset-x-0 lg:top-24 lg:bottom-20 lg:z-10 lg:block">
          <div className={`contents lg:grid lg:h-full lg:grid-rows-[minmax(0,1fr)] ${homeColumns}`}>
            <div className="lg:pointer-events-auto lg:overflow-y-auto lg:pt-4 lg:pb-2">
              <Profile
                author={data.author}
                social={data.social}
                features={data.features}
                researchInterests={data.researchInterests}
              />
            </div>
          </div>
        </aside>

        <div className="space-y-8 lg:col-span-2 lg:col-start-2">
          {data.pagesToShow.map((page) => (
            <section key={page.id} id={page.id} className="scroll-mt-24 space-y-8">
              {page.type === 'about' && page.sections.map((section: SectionConfig) => {
                switch (section.type) {
                  case 'markdown':
                    return (
                      <div key={section.id} id={section.id === page.id ? undefined : section.id} className="scroll-mt-24">
                        <About content={section.content || ''} title={section.title} />
                      </div>
                    );
                  case 'publications':
                    return (
                      <div key={section.id} id={section.id} className="scroll-mt-24">
                        <SelectedPublications
                          publications={section.publications || []}
                          title={section.title}
                          enableOnePageMode={data.enableOnePageMode}
                        />
                      </div>
                    );
                  case 'list':
                    return (
                      <News
                        key={section.id}
                        id={section.id}
                        items={section.items || []}
                        title={section.title}
                      />
                    );
                  case 'research':
                    return (
                      <ResearchInterests key={section.id} id={section.id} title={section.title} items={section.cards || []} />
                    );
                  case 'education':
                    return (
                      <Education key={section.id} id={section.id} title={section.title} items={section.cards || []} />
                    );
                  default:
                    return null;
                }
              })}
              {page.type === 'publication' && (
                <PublicationsList
                  config={page.config}
                  publications={page.publications}
                  embedded={true}
                />
              )}
              {page.type === 'text' && (
                <TextPage
                  config={page.config}
                  content={page.content}
                  embedded={true}
                />
              )}
              {page.type === 'card' && (
                <CardPage
                  config={page.config}
                  embedded={true}
                />
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
