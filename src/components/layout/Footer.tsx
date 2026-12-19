'use client';

import { Clock3, Eye } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { useMessages } from '@/lib/i18n/useMessages';

const SITE_ORIGIN = 'https://saury997.github.io';
const VISIT_COUNTER_URL = 'https://bsz.iirose.cn/api';
let latestVisit: { pathname: string; result: Promise<number | null> } | undefined;

interface FooterProps {
  lastUpdated?: string;
  lastUpdatedByLocale?: Record<string, string | undefined>;
  defaultLocale?: string;
}

async function recordVisit(pathname: string): Promise<number | null> {
  try {
    const response = await fetch(VISIT_COUNTER_URL, {
      method: 'POST',
      headers: { 'x-bsz-referer': new URL(pathname, SITE_ORIGIN).href },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;

    const { success, data } = await response.json();
    const count = data?.site_pv;
    return success === true && Number.isSafeInteger(count) && count >= 0 ? count : null;
  } catch {
    return null;
  }
}

function VisitCounter() {
  const pathname = usePathname();
  const { footer } = useMessages();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (window.location.origin !== SITE_ORIGIN) return;

    // The theme provider remounts the footer during hydration.
    if (latestVisit?.pathname !== pathname) {
      latestVisit = { pathname, result: recordVisit(window.location.pathname) };
    }

    let active = true;
    void latestVisit.result.then((total) => {
      if (active && total !== null) setCount(total);
    });
    return () => { active = false; };
  }, [pathname]);

  const digits = count === null ? '------' : String(count).padStart(6, '0');
  const countText = count === null ? footer.visitsUnavailable : `${footer.siteVisits}: ${count}`;

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 sm:gap-2" role="status" title={countText}>
      <span className="sr-only">{countText}</span>
      <Eye aria-hidden="true" className="size-4 text-amber-700 dark:text-accent" />
      <span aria-hidden="true" className="inline-flex gap-px rounded-sm bg-slate-950 p-px shadow-sm">
        {Array.from(digits, (digit, index) => (
          <span
            key={index}
            className="grid h-[1.125rem] w-3 place-items-center rounded-[2px] border border-slate-700/70 bg-linear-to-b from-slate-700 to-slate-950 font-mono text-xs leading-none font-semibold text-slate-100 sm:w-3.5"
          >
            {digit}
          </span>
        ))}
      </span>
    </span>
  );
}

export default function Footer({ lastUpdated, lastUpdatedByLocale, defaultLocale = 'en' }: FooterProps) {
  const locale = useLocaleStore((state) => state.locale);
  const messages = useMessages();

  const resolvedLastUpdated =
    lastUpdatedByLocale?.[locale] ||
    (defaultLocale ? lastUpdatedByLocale?.[defaultLocale] : undefined) ||
    lastUpdated;
  const updateDate = resolvedLastUpdated && /^\d{4}-\d{2}-\d{2}(?:T|$)/.test(resolvedLastUpdated)
    ? new Date(resolvedLastUpdated)
    : null;
  const validDate = updateDate && Number.isFinite(updateDate.getTime()) ? updateDate : null;
  const updateMonth = validDate
    ? new Intl.DateTimeFormat(locale || defaultLocale, {
        month: 'long', year: 'numeric', timeZone: 'Asia/Shanghai',
      }).format(validDate)
    : resolvedLastUpdated;

  return (
    <footer className="border-t border-slate-200 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.025]">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-5 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs text-slate-600 sm:gap-x-3 sm:text-sm dark:text-slate-300">
          {updateMonth && (
            <>
              <span className="inline-flex items-center gap-1.5 sm:gap-2">
                <Clock3 aria-hidden="true" className="size-4 shrink-0 text-amber-700 dark:text-accent" />
                <span>
                  {messages.footer.lastUpdated}{' '}
                  {validDate ? <time dateTime={validDate.toISOString()}>{updateMonth}</time> : updateMonth}
                </span>
              </span>
              <span aria-hidden="true" className="text-amber-700/70 dark:text-accent/70">·</span>
            </>
          )}
          <VisitCounter />
        </div>
        <a
          href="https://github.com/xyjoey/PRISM"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-xs text-slate-600 underline-offset-4 hover:underline dark:text-slate-400"
        >
          {messages.footer.builtWithPrism}
        </a>
      </div>
    </footer>
  );
}
