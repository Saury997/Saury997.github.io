'use client';

import { Fragment } from 'react';
import Profile from '@/components/home/Profile';
import About from '@/components/home/About';
import HomeContact from '@/components/home/HomeContact';
import { Education, InvitedTalks, Mentorship, ResearchInterests } from '@/components/home/AcademicSections';
import SelectedPublications from '@/components/home/SelectedPublications';
import News, { NewsItem } from '@/components/home/News';
import PublicationsList from '@/components/publications/PublicationsList';
import TextPage from '@/components/pages/TextPage';
import CardPage from '@/components/pages/CardPage';
import type { SiteConfig } from '@/lib/config';
import { Publication } from '@/types/publication';
import { CardItem, CardPageConfig, ContactPageConfig, PublicationPageConfig, TextPageConfig } from '@/types/page';
import { useLocaleStore } from '@/lib/stores/localeStore';

export interface SectionConfig {
  id: string;
  type: 'markdown' | 'publications' | 'list' | 'research' | 'education';
  title?: string;
  source?: string;
  description?: string;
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
  | { type: 'card'; id: string; config: CardPageConfig }
  | { type: 'contact'; id: string; config: ContactPageConfig };

export interface HomePageLocaleData {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  enableOnePageMode?: boolean;
  researchInterests?: string[];
  pagesToShow: PageData[];
  sectionDividers: string[];
}

interface HomePageClientProps {
  dataByLocale: Record<string, HomePageLocaleData>;
  defaultLocale: string;
}

const homeColumns = 'mx-auto max-w-6xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-3 lg:px-8';

function SectionDivider() {
  return (
    <div aria-hidden="true" className="flex justify-center gap-9">
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className="size-2.5 bg-accent/85 [clip-path:polygon(50%_0%,65%_35%,100%_50%,65%_65%,50%_100%,35%_65%,0%_50%,35%_35%)]"
        />
      ))}
    </div>
  );
}

function AboutSection({ section, pageId, enableOnePageMode }: {
  section: SectionConfig;
  pageId: string;
  enableOnePageMode?: boolean;
}) {
  switch (section.type) {
    case 'markdown':
      return (
        <div id={section.id === pageId ? undefined : section.id} className="scroll-mt-24">
          <About content={section.content || ''} title={section.title} />
        </div>
      );
    case 'publications':
      return (
        <div id={section.id} className="scroll-mt-24">
          <SelectedPublications
            publications={section.publications || []}
            title={section.title}
            enableOnePageMode={enableOnePageMode}
          />
        </div>
      );
    case 'list':
      return <News id={section.id} items={section.items || []} title={section.title} />;
    case 'research':
      return (
        <ResearchInterests
          id={section.id}
          title={section.title}
          description={section.description}
          items={section.cards || []}
        />
      );
    case 'education':
      return <Education id={section.id} items={section.cards || []} title={section.title} />;
    default:
      return null;
  }
}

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
            <Fragment key={page.id}>
              {data.sectionDividers.includes(page.id) && <SectionDivider />}
              <section id={page.id} className="scroll-mt-24 space-y-8">
                {page.type === 'about' && page.sections.map((section) => (
                  <Fragment key={section.id}>
                    {section.id !== page.id && data.sectionDividers.includes(section.id) && <SectionDivider />}
                    <AboutSection section={section} pageId={page.id} enableOnePageMode={data.enableOnePageMode} />
                  </Fragment>
                ))}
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
                  <>
                    <CardPage config={page.config} embedded={true} />
                    {page.config.mentorship && <Mentorship {...page.config.mentorship} />}
                    {page.config.invited_talks && <InvitedTalks {...page.config.invited_talks} />}
                  </>
                )}
                {page.type === 'contact' && <HomeContact config={page.config} />}
              </section>
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
