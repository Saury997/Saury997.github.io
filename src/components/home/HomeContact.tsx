import { Building2, Gamepad2, Mail, MapPin, Music } from 'lucide-react';
import ContentCard from '@/components/ui/ContentCard';
import type { ContactPageConfig } from '@/types/page';

const cardClass = 'border border-neutral-200 bg-neutral-50 p-4 rounded-lg dark:border-neutral-300/65 dark:bg-neutral-800/45';
const headingClass = 'mb-4 text-2xl font-serif font-bold text-primary';
const labelClass = 'flex items-center gap-2 text-sm font-medium text-neutral-600';
const contactIconClass = 'size-4 shrink-0 text-amber-700 dark:text-accent';

function GoIcon({ className = '' }: { className?: string }) {
  return (
    <span className={`relative block rounded-sm border border-amber-800/50 bg-accent/85 text-amber-950 ${className}`}>
      <span className="absolute inset-[5px] border border-current/70 before:absolute before:inset-y-0 before:left-1/2 before:w-px before:bg-current/70 after:absolute after:inset-x-0 after:top-1/2 after:h-px after:bg-current/70" />
      <span className="absolute left-[5px] top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900" />
      <span className="absolute right-[5px] top-[5px] size-2 translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-1 ring-amber-950/45" />
    </span>
  );
}

const hobbyIcons = {
  music: Music,
  go: GoIcon,
  gaming: Gamepad2,
};

export default function HomeContact({ config }: { config: ContactPageConfig }) {
  return (
    <>
      <section aria-labelledby="contact-hobbies-title">
        <h2 id="contact-hobbies-title" className={headingClass}>{config.hobbies_title}</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {config.hobbies.map((hobby) => {
            const Icon = hobbyIcons[hobby.icon];
            return (
              <ContentCard as="li" key={hobby.icon} hoverShadow={false} className={`${cardClass} text-center`}>
                <span aria-hidden="true" className="mb-2 grid h-8 place-items-center text-amber-700 dark:text-accent">
                  <Icon className="size-7" />
                </span>
                <h3 className="text-sm font-semibold text-primary">{hobby.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-neutral-700">{hobby.description}</p>
              </ContentCard>
            );
          })}
        </ul>
      </section>
      <section aria-labelledby="contact-details-title">
        <h2 id="contact-details-title" className={headingClass}>{config.title}</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          <ContentCard as="li" hoverShadow={false} className={cardClass}>
            <h3 className={labelClass}><Mail aria-hidden="true" className={contactIconClass} />{config.email.title}</h3>
            <dl className="mt-2 space-y-2">
              {config.email.items.map(({ address, label }) => {
                const domainStart = address.lastIndexOf('@') + 1;
                return (
                  <div key={address}>
                    <dt className="text-xs text-neutral-600">{label}</dt>
                    <dd className="mt-0.5 leading-snug">
                      <a href={`mailto:${address}`} className="text-[0.8125rem] text-amber-800 underline-offset-2 [overflow-wrap:anywhere] hover:underline dark:text-accent">
                        {address.slice(0, domainStart)}<wbr />{address.slice(domainStart)}
                      </a>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </ContentCard>
          <ContentCard as="li" hoverShadow={false} className={cardClass}>
            <h3 className={labelClass}><Building2 aria-hidden="true" className={contactIconClass} />{config.office.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-700">{config.office.text}</p>
          </ContentCard>
          <ContentCard as="li" hoverShadow={false} className={cardClass}>
            <h3 className={labelClass}><MapPin aria-hidden="true" className={contactIconClass} />{config.address.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-700">{config.address.text}</p>
          </ContentCard>
        </ul>
      </section>
    </>
  );
}
