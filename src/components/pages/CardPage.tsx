'use client';

import ReactMarkdown from 'react-markdown';
import { DocumentCheckIcon, TrophyIcon } from '@heroicons/react/16/solid';
import ContentCard from '@/components/ui/ContentCard';
import { CardPageConfig } from '@/types/page';

const markdownComponents = {
    p: ({ children }: React.ComponentProps<'p'>) => <p className="mb-3 last:mb-0">{children}</p>,
    ul: ({ children }: React.ComponentProps<'ul'>) => <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>,
    ol: ({ children }: React.ComponentProps<'ol'>) => <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>,
    li: ({ children }: React.ComponentProps<'li'>) => <li className="mb-1">{children}</li>,
    a: ({ ...props }) => (
        <a
            {...props}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent font-medium transition-all duration-200 rounded hover:bg-accent/10 hover:shadow-sm"
        />
    ),
    blockquote: ({ children }: React.ComponentProps<'blockquote'>) => (
        <blockquote className="border-l-4 border-accent/50 pl-4 italic my-4 text-neutral-600 dark:text-neutral-500">
            {children}
        </blockquote>
    ),
    strong: ({ children }: React.ComponentProps<'strong'>) => <strong className="font-semibold text-primary">{children}</strong>,
    em: ({ children }: React.ComponentProps<'em'>) => <em className="italic">{children}</em>,
    code: ({ children }: React.ComponentProps<'code'>) => (
        <code className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-[0.95em]">{children}</code>
    ),
};

export default function CardPage({ config, embedded = false }: { config: CardPageConfig; embedded?: boolean }) {
    const Heading = embedded ? 'h2' : 'h1';
    const headingClass = `${embedded ? 'text-2xl' : 'text-4xl'} font-serif font-bold text-primary mb-4`;

    if (config.layout === 'awards') {
        return (
            <div>
                <Heading className={headingClass}>{config.title}</Heading>
                <ul className="grid gap-x-6 sm:grid-cols-2">
                    {config.items.map((item, index) => (
                        <li key={index} className="flex items-start gap-2.5 border-b border-dashed border-neutral-200 py-2.5 dark:border-neutral-800">
                            {item.award_type === 'honor' ? (
                                <DocumentCheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
                            ) : (
                                <TrophyIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
                            )}
                            <p className="min-w-0 text-sm leading-relaxed text-neutral-700">
                                <strong className="font-semibold text-primary">{item.title}</strong>
                                {item.subtitle && <> · {item.subtitle}</>}
                                {item.date && (
                                    <span className="whitespace-nowrap text-neutral-600">
                                        {" · "}<time dateTime={item.date}>{item.date}</time>
                                    </span>
                                )}
                            </p>
                        </li>
                    ))}
                </ul>
            </div>
        );
    }

    if (config.layout === 'list') {
        return (
            <div>
                <Heading className={headingClass}>{config.title}</Heading>
                <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
                    {config.items.map((item, index) => (
                        <li key={index} className="flex items-baseline justify-between gap-4 py-2.5">
                            <span className="text-base font-medium text-primary">{item.title}</span>
                            {item.date && (
                                <time dateTime={item.date} className="shrink-0 text-sm tabular-nums text-neutral-600">
                                    {item.date}
                                </time>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        );
    }

    return (
        <div>
            <div className={embedded ? "mb-4" : "mb-8"}>
                <Heading className={headingClass}>{config.title}</Heading>
                {config.description && (
                    <div className={`${embedded ? "text-base" : "text-lg"} text-neutral-600 dark:text-neutral-500 max-w-2xl leading-relaxed`}>
                        <ReactMarkdown components={markdownComponents}>
                            {config.description}
                        </ReactMarkdown>
                    </div>
                )}
            </div>

            <div className={`grid ${embedded ? "gap-4" : "gap-6"}`}>
                {config.items.map((item, index) => (
                    <ContentCard
                        key={index}
                        hoverShadow={false}
                        className={`bg-white dark:bg-neutral-900 ${embedded ? "p-4" : "p-6"} rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800`}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <h3 className={`${embedded ? "text-lg" : "text-xl"} font-semibold text-primary`}>{item.title}</h3>
                            {item.date && (
                                <span className="text-sm text-neutral-500 font-medium bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded">
                                    {item.date}
                                </span>
                            )}
                        </div>
                        {item.subtitle && (
                            <p className={`${embedded ? "text-sm" : "text-base"} text-accent font-medium mb-3`}>{item.subtitle}</p>
                        )}
                        {item.content && (
                            <div className={`${embedded ? "text-sm" : "text-base"} text-neutral-600 dark:text-neutral-500 leading-relaxed`}>
                                <ReactMarkdown components={markdownComponents}>
                                    {item.content}
                                </ReactMarkdown>
                            </div>
                        )}
                        {item.tags && (
                            <div className="flex flex-wrap gap-2 mt-4">
                                {item.tags.map(tag => (
                                    <span key={tag} className="text-xs text-neutral-500 bg-neutral-50 dark:bg-neutral-800/50 px-2 py-1 rounded border border-neutral-100 dark:border-neutral-800">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </ContentCard>
                ))}
            </div>
        </div>
    );
}
