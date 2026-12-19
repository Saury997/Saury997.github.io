import Image from 'next/image';
import { withBasePath } from '@/lib/utils';
import { MapPin, Presentation } from 'lucide-react';
import ContentCard from '@/components/ui/ContentCard';
import type { CardItem, InvitedTalksConfig, MentorshipConfig } from '@/types/page';

interface AcademicSectionProps {
  id: string;
  title?: string;
  items: CardItem[];
}

export function ResearchInterests({ id, title, description, items }: AcademicSectionProps & { description?: string }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="mb-4 text-2xl font-serif font-bold text-primary">{title}</h2>
      {description && (
        <p className="mb-4 text-base leading-relaxed text-neutral-700 dark:text-neutral-500">{description}</p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <ContentCard
            as="li"
            key={item.title}
            className="relative rounded-lg border border-neutral-200 bg-neutral-50 p-4 pl-5
              before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:rounded-full before:bg-accent
              dark:border-[rgba(148,163,184,0.24)] dark:bg-neutral-800"
          >
            <h3 className="mb-1 text-base font-semibold text-primary">{item.title}</h3>
            {item.content && <p className="text-sm text-neutral-700 dark:text-neutral-500">{item.content}</p>}
          </ContentCard>
        ))}
      </ul>
    </section>
  );
}

export function Mentorship({ title, label, students }: MentorshipConfig) {
  return (
    <section id="teaching-mentorship" className="scroll-mt-24">
      <h2 className="mb-4 text-2xl font-serif font-bold text-primary">{title}</h2>
      <div className="grid items-start gap-3 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-5">
        <h3 className="text-sm font-semibold text-accent sm:pt-3">{label}</h3>
        <ul className="space-y-3">
          {students.map((student) => (
            <ContentCard
              as="li"
              key={student.title}
              className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-[rgba(148,163,184,0.24)] dark:bg-neutral-800"
            >
              <h4 className="text-base font-semibold text-primary">{student.title}</h4>
              {student.subtitle && (
                <p className="mt-1 text-sm italic leading-relaxed text-neutral-700">{student.subtitle}</p>
              )}
              {student.content && (
                <p className="mt-3 text-sm leading-relaxed text-neutral-700">{student.content}</p>
              )}
            </ContentCard>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function InvitedTalks({ title, items }: InvitedTalksConfig) {
  return (
    <section id="invited-talks" aria-labelledby="invited-talks-title" className="scroll-mt-24">
      <h3 id="invited-talks-title" className="mb-4 text-2xl font-serif font-bold text-primary">
        {title}
      </h3>
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((talk) => (
          <ContentCard
            as="li"
            key={talk.title}
            hoverShadow={false}
            className="flex items-start gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-300/70 dark:bg-neutral-800/50"
          >
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-accent/15 text-amber-800 dark:text-accent">
              <Presentation className="size-4.5" />
            </span>
            <div className="min-w-0">
              <h4 className="text-base leading-snug font-semibold text-primary">{talk.title}</h4>
              <p className="mt-2 text-sm leading-snug text-neutral-600 italic">{talk.venue}</p>
              <p className="mt-1 flex items-start gap-1.5 text-sm leading-snug text-neutral-600 italic">
                <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                <span>{talk.location} · {talk.date}</span>
              </p>
            </div>
          </ContentCard>
        ))}
      </ul>
    </section>
  );
}

export function Education({ id, title, items }: AcademicSectionProps) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="mb-4 text-2xl font-serif font-bold text-primary">{title}</h2>
      <ol className="ml-1.5 space-y-6 border-l border-accent/45 pl-5">
        {items.map((item) => (
          <li
            key={`${item.title}-${item.subtitle}-${item.date}`}
            className="relative flex items-start justify-between gap-3 before:absolute before:-left-[1.625rem] before:top-1.5 before:size-[0.6875rem] before:rounded-full before:border-2 before:border-accent before:bg-background sm:gap-5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="text-base font-semibold text-primary">{item.title}</h3>
                {item.date && <span className="text-sm tabular-nums text-neutral-600">{item.date}</span>}
              </div>
              {item.subtitle && <p className="mt-1 text-sm font-medium text-neutral-700">{item.subtitle}</p>}
              {item.content && <p className="mt-1 text-sm leading-relaxed text-neutral-600">{item.content}</p>}
            </div>
            {item.image && (
              <span className="shrink-0 rounded-full bg-white p-1 sm:p-1.5 dark:ring-1 dark:ring-white/20">
                <Image
                  src={withBasePath(item.image)}
                  alt=""
                  width={72}
                  height={72}
                  className="size-12 object-contain sm:size-[72px]"
                />
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
