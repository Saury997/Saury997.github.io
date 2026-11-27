'use client';

import { useMessages } from '@/lib/i18n/useMessages';

export interface NewsItem {
    date: string;
    content: string;
}

interface NewsProps {
    id: string;
    items: NewsItem[];
    title?: string;
}

export default function News({ id, items, title }: NewsProps) {
    const messages = useMessages();
    const itemsByYear = new Map<string, NewsItem[]>();

    for (const item of [...items].sort((a, b) => b.date.localeCompare(a.date))) {
        const year = item.date.split('-', 1)[0];
        const entries = itemsByYear.get(year) ?? [];
        entries.push(item);
        itemsByYear.set(year, entries);
    }

    return (
        <section id={id} className="scroll-mt-24">
            <h2 className="mb-4 text-2xl font-serif font-bold text-primary">{title || messages.home.news}</h2>
            <ol className="ml-1.5 space-y-5 border-l border-accent/45 pl-5">
                {[...itemsByYear].map(([year, entries]) => (
                    <li
                        key={year}
                        className="relative before:absolute before:-left-[1.625rem] before:top-1.5 before:size-[0.6875rem]
                            before:rounded-full before:border-2 before:border-accent before:bg-background"
                    >
                        <h3 className="mb-2 text-base font-semibold tabular-nums text-primary">{year}</h3>
                        <ul className="space-y-2">
                            {entries.map((item, index) => (
                                <li key={index} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-baseline gap-x-3">
                                    <time dateTime={item.date} className="text-sm tabular-nums text-neutral-600">{item.date}</time>
                                    <p className="text-base leading-relaxed text-neutral-700">{item.content}</p>
                                </li>
                            ))}
                        </ul>
                    </li>
                ))}
            </ol>
        </section>
    );
}
