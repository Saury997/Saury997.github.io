import Image from 'next/image';
import type { CardItem } from '@/types/page';

interface AcademicSectionProps {
  id: string;
  title?: string;
  items: CardItem[];
}

export function ResearchInterests({ id, title, items }: AcademicSectionProps) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="mb-4 text-2xl font-serif font-bold text-primary">{title}</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li
            key={item.title}
            className="relative rounded-lg border border-neutral-200 bg-neutral-50 p-4 pl-5 transition-colors
              before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:rounded-full before:bg-accent
              hover:border-accent/50 dark:border-[rgba(148,163,184,0.24)] dark:bg-neutral-800 dark:hover:border-accent/50"
          >
            <h3 className="mb-1 text-base font-semibold text-primary">{item.title}</h3>
            {item.content && <p className="text-base leading-relaxed text-neutral-700 dark:text-neutral-500">{item.content}</p>}
          </li>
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
              <Image
                src={item.image}
                alt=""
                width={72}
                height={72}
                className="size-12 shrink-0 object-contain sm:size-[72px]"
              />
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
