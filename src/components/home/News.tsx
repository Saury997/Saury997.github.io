'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { AcademicCapIcon, DocumentCheckIcon, DocumentTextIcon, TrophyIcon } from '@heroicons/react/16/solid';
import { useMessages } from '@/lib/i18n/useMessages';

const newsIcons = {
    education: AcademicCapIcon,
    competition: TrophyIcon,
    publication: DocumentTextIcon,
    honor: DocumentCheckIcon,
};

export interface NewsItem {
    date: string;
    content: string;
    icon?: keyof typeof newsIcons;
}

interface NewsProps {
    id: string;
    items: NewsItem[];
    title?: string;
}

const INITIAL_NEWS_COUNT = 15;

export default function News({ id, items, title }: NewsProps) {
    const messages = useMessages();
    const [expanded, setExpanded] = useState(false);
    const sortedItems = [...items].sort((a, b) => b.date.localeCompare(a.date));
    const visibleItems = expanded ? sortedItems : sortedItems.slice(0, INITIAL_NEWS_COUNT);
    const itemsByYear = new Map<string, NewsItem[]>();

    for (const item of visibleItems) {
        const year = item.date.split('-', 1)[0];
        const entries = itemsByYear.get(year) ?? [];
        entries.push(item);
        itemsByYear.set(year, entries);
    }

    return (
        <section id={id} className="scroll-mt-24">
            <h2 className="mb-4 text-2xl font-serif font-bold text-primary">{title || messages.home.news}</h2>
            <ol id={id + "-items"} className="ml-1.5 space-y-5 border-l border-accent/45 pl-5">
                {[...itemsByYear].map(([year, entries]) => (
                    <li
                        key={year}
                        className="relative before:absolute before:-left-[1.625rem] before:top-1.5 before:size-[0.6875rem]
                            before:rounded-full before:border-2 before:border-accent before:bg-background"
                    >
                        <h3 className="mb-2 text-base font-semibold tabular-nums text-primary">{year}</h3>
                        <ul className="space-y-2">
                            {entries.map((item, index) => {
                                const Icon = item.icon ? newsIcons[item.icon] : undefined;
                                return (
                                    <li
                                        key={index}
                                        className={"grid items-baseline gap-x-3 " + (Icon
                                            ? "grid-cols-[4.5rem_1rem_minmax(0,1fr)]"
                                            : "grid-cols-[4.5rem_minmax(0,1fr)]")}
                                    >
                                        <time dateTime={item.date} className="text-sm tabular-nums text-neutral-600">{item.date}</time>
                                        {Icon && <Icon aria-hidden="true" className="mt-1 size-4 self-start text-accent" />}
                                        <div className="text-base leading-relaxed text-neutral-700">
                                            <ReactMarkdown
                                                components={{
                                                    a: ({ href, title, children }) => (
                                                        <a
                                                            href={href}
                                                            title={title}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-accent underline decoration-accent/50 underline-offset-2 hover:decoration-current"
                                                        >
                                                            {children}
                                                        </a>
                                                    ),
                                                }}
                                            >
                                                {item.content}
                                            </ReactMarkdown>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </li>
                ))}
            </ol>
            {!expanded && items.length > INITIAL_NEWS_COUNT && (
                <button
                    type="button"
                    aria-controls={id + "-items"}
                    aria-expanded={expanded}
                    onClick={() => setExpanded(true)}
                    className="ml-6 mt-4 rounded-md border border-accent/40 px-3 py-1.5 text-sm font-medium text-accent transition-colors hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    {messages.home.showMoreNews}
                </button>
            )}
        </section>
    );
}
