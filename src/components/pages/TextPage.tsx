'use client';

import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownTrayIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/16/solid';
import { useMessages } from '@/lib/i18n/useMessages';
import { withBasePath } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import { TextPageConfig } from '@/types/page';

interface TextPageProps {
    config: TextPageConfig;
    content: string;
    embedded?: boolean;
}

const pdfActionClass = "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium";
const activePdfAction = "border-accent/40 text-accent hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const inactivePdfAction = "cursor-default border-neutral-200 bg-neutral-100 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-800";

export default function TextPage({ config, content, embedded = false }: TextPageProps) {
    const messages = useMessages();
    const previewId = useId();
    const statusId = useId();
    const [showPreview, setShowPreview] = useState(false);
    const pdfEnabled = config.pdf?.enabled === true;
    const previewVisible = pdfEnabled && showPreview;
    const actionClass = pdfActionClass + " " + (pdfEnabled ? activePdfAction : inactivePdfAction);
    const downloadLabel = (
        <>
            <ArrowDownTrayIcon aria-hidden="true" className="size-4" />
            {messages.pdf.download}
        </>
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className={embedded ? "" : "max-w-3xl mx-auto"}
        >
            <h1 className={`${embedded ? "text-2xl" : "text-4xl"} font-serif font-bold text-primary mb-4`}>{config.title}</h1>
            {config.description && (
                <p className={`${embedded ? "text-base" : "text-lg"} text-neutral-600 dark:text-neutral-500 mb-8 max-w-2xl`}>
                    {config.description}
                </p>
            )}
            {config.pdf && (
                <div className="mb-6">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            disabled={!pdfEnabled}
                            aria-describedby={pdfEnabled ? undefined : statusId}
                            aria-controls={pdfEnabled ? previewId : undefined}
                            aria-expanded={pdfEnabled ? previewVisible : undefined}
                            onClick={() => setShowPreview((visible) => !visible)}
                            className={actionClass}
                        >
                            {previewVisible ? <EyeSlashIcon aria-hidden="true" className="size-4" /> : <EyeIcon aria-hidden="true" className="size-4" />}
                            {previewVisible ? messages.pdf.hidePreview : messages.pdf.preview}
                        </button>
                        {pdfEnabled ? (
                            <a href={withBasePath(config.pdf.source)} download className={actionClass}>
                                {downloadLabel}
                            </a>
                        ) : (
                            <button type="button" disabled aria-describedby={statusId} className={actionClass}>
                                {downloadLabel}
                            </button>
                        )}
                        <span id={statusId} className="text-sm text-neutral-600">
                            {pdfEnabled ? config.pdf.title : messages.pdf.unavailable}
                        </span>
                    </div>
                    <div id={previewId} hidden={!previewVisible}>
                        {previewVisible && (
                            <div className="mt-4 overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800">
                                <a
                                    href={withBasePath(config.pdf.source)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-block px-3 py-2 text-sm font-medium text-accent hover:underline"
                                >
                                    {messages.pdf.open}
                                </a>
                                <iframe
                                    src={withBasePath(config.pdf.source)}
                                    title={config.pdf.title}
                                    className="block h-[75vh] min-h-80 w-full bg-white"
                                />
                            </div>
                        )}
                    </div>
                </div>
            )}
            <div className="text-neutral-700 dark:text-neutral-600 leading-relaxed">
                <ReactMarkdown
                    components={{
                        h1: ({ children }) => <h1 className="text-3xl font-serif font-bold text-primary mt-8 mb-4">{children}</h1>,
                        h2: ({ children }) => <h2 className="text-2xl font-serif font-bold text-primary mt-8 mb-4 border-b border-neutral-200 dark:border-neutral-800 pb-2">{children}</h2>,
                        h3: ({ children }) => <h3 className="text-xl font-semibold text-primary mt-6 mb-3">{children}</h3>,
                        p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
                        ul: ({ children }) => <ul className="list-disc list-inside mb-4 space-y-1 ml-4">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal list-inside mb-4 space-y-1 ml-4">{children}</ol>,
                        li: ({ children }) => <li className="mb-1">{children}</li>,
                        a: ({ ...props }) => (
                            <a
                                {...props}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-accent font-medium transition-all duration-200 rounded hover:bg-accent/10 hover:shadow-sm"
                            />
                        ),
                        blockquote: ({ children }) => (
                            <blockquote className="border-l-4 border-accent/50 pl-4 italic my-4 text-neutral-600 dark:text-neutral-500">
                                {children}
                            </blockquote>
                        ),
                        strong: ({ children }) => <strong className="font-semibold text-primary">{children}</strong>,
                        em: ({ children }) => <em className="italic text-neutral-600 dark:text-neutral-500">{children}</em>,
                    }}
                >
                    {content}
                </ReactMarkdown>
            </div>
        </motion.div>
    );
}
