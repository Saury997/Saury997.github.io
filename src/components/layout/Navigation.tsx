'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Disclosure } from '@headlessui/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { cn, getNavigationHref } from '@/lib/utils';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import LanguageToggle from '@/components/ui/LanguageToggle';
import type { SiteConfig } from '@/lib/config';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { useMessages } from '@/lib/i18n/useMessages';
import type { I18nRuntimeConfig } from '@/types/i18n';

interface NavigationProps {
  items: SiteConfig['navigation'];
  siteTitle: string;
  enableOnePageMode?: boolean;
  i18n: I18nRuntimeConfig;
  itemsByLocale?: Record<string, SiteConfig['navigation']>;
  siteTitleByLocale?: Record<string, string>;
}

export default function Navigation({
  items,
  siteTitle,
  enableOnePageMode,
  i18n,
  itemsByLocale,
  siteTitleByLocale,
}: NavigationProps) {
  const pathname = usePathname().replace(/\/$/, '') || '/';
  const locale = useLocaleStore((state) => state.locale);
  const [scrolled, setScrolled] = useState(false);
  const [activeSectionHref, setActiveSectionHref] = useState<string | undefined>('/#about');
  const messages = useMessages();
  const headerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const navContainerRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    width: number;
    top: number;
    height: number;
  } | null>(null);
  const resolvedLocale = i18n.enabled ? locale : i18n.defaultLocale;

  const effectiveItems = useMemo(() => {
    const localizedItems = itemsByLocale?.[resolvedLocale] || itemsByLocale?.[i18n.defaultLocale] || items;
    return localizedItems.map((item) => ({ ...item, href: getNavigationHref(item, enableOnePageMode) }));
  }, [enableOnePageMode, i18n.defaultLocale, items, itemsByLocale, resolvedLocale]);

  const effectiveSiteTitle = useMemo(() => {
    return siteTitleByLocale?.[resolvedLocale] || siteTitleByLocale?.[i18n.defaultLocale] || siteTitle;
  }, [i18n.defaultLocale, resolvedLocale, siteTitle, siteTitleByLocale]);

  useEffect(() => {
    const anchors = pathname === '/' ? effectiveItems.filter(({ href }) => href.startsWith('/#')) : [];
    let frame: number | null = null;

    const updateScroll = () => {
      frame = null;
      const { scrollHeight, clientHeight, scrollTop } = document.scrollingElement ?? document.documentElement;
      const maxScroll = scrollHeight - clientHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      const atBottom = maxScroll > 0 && maxScroll - scrollTop <= 1;
      setScrolled(scrollTop > 20);

      if (anchors.length > 0) {
        // Include the anchor offset below the header and select the last section at the bottom.
        const readingLine = atBottom ? Infinity : (headerRef.current?.offsetHeight ?? 0) + 32;
        let firstTop = Infinity;
        let firstHref: string | undefined;
        let activeTop = -Infinity;
        let activeHref: string | undefined;

        for (const { href } of anchors) {
          const section = document.getElementById(href.slice(2));
          if (!section) continue;

          const { top } = section.getBoundingClientRect();
          if (top < firstTop) {
            firstTop = top;
            firstHref = href;
          }
          if (top <= readingLine && top > activeTop) {
            activeTop = top;
            activeHref = href;
          }
        }
        setActiveSectionHref(activeHref ?? firstHref);
      }

      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
    };

    const scheduleUpdate = () => {
      if (frame === null) frame = window.requestAnimationFrame(updateScroll);
    };

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.body);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('hashchange', scheduleUpdate);
    window.addEventListener('pageshow', scheduleUpdate);
    scheduleUpdate();

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('hashchange', scheduleUpdate);
      window.removeEventListener('pageshow', scheduleUpdate);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [effectiveItems, pathname]);

  const getItemCurrent = ({ href, target, type }: SiteConfig['navigation'][number]) => {
    if (href.startsWith('/#')) {
      if (pathname === '/') {
        return href === activeSectionHref ? 'location' : undefined;
      }
      return !enableOnePageMode && type === 'page' && pathname === `/${target}` ? 'page' : undefined;
    }

    return pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)) ? 'page' : undefined;
  };

  const activeHref = effectiveItems.find(getItemCurrent)?.href ?? null;

  useEffect(() => {
    const container = navContainerRef.current;
    const link = container && activeHref
      ? container.querySelector<HTMLElement>(`[data-nav-href="${CSS.escape(activeHref)}"]`)
      : null;
    if (!container || !link) {
      setIndicatorStyle(null);
      return;
    }

    const measureIndicator = () => {
      setIndicatorStyle({
        left: link.offsetLeft,
        width: link.offsetWidth,
        top: link.offsetTop,
        height: link.offsetHeight,
      });
    };
    const resizeObserver = new ResizeObserver(measureIndicator);
    resizeObserver.observe(container);
    measureIndicator();
    return () => resizeObserver.disconnect();
  }, [activeHref, effectiveItems]);

  return (
    <Disclosure as="nav" className="fixed top-0 left-0 right-0 z-50">
      {({ open }) => (
        <>
          <motion.div
            ref={headerRef}
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.6 }}
            className={cn(
              'relative transition-all duration-300 ease-out',
              scrolled
                ? 'bg-background/80 backdrop-blur-xl border-b border-neutral-200/50 shadow-lg'
                : 'bg-transparent'
            )}
          >
            <div
              ref={progressRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 origin-left bg-linear-to-r from-accent-dark via-accent to-accent-light [transform:scaleX(0)]"
            />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16 lg:h-20">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-shrink-0"
                >
                  <Link
                    href="/"
                    className="text-xl lg:text-2xl font-serif font-semibold text-primary hover:text-accent transition-colors duration-200"
                  >
                    {effectiveSiteTitle}
                  </Link>
                </motion.div>

                <div className="hidden xl:block">
                  <div className="ml-10 flex items-center space-x-3">
                    <div
                      ref={navContainerRef}
                      className="relative flex items-baseline space-x-1"
                    >
                      {indicatorStyle && (
                        <motion.div
                          className="pointer-events-none absolute rounded-lg bg-accent/10"
                          initial={false}
                          animate={{
                            left: indicatorStyle.left,
                            width: indicatorStyle.width,
                            top: indicatorStyle.top,
                            height: indicatorStyle.height,
                          }}
                          transition={{
                            type: 'spring',
                            stiffness: 400,
                            damping: 28,
                          }}
                        />
                      )}
                      {effectiveItems.map((item) => {
                        const current = getItemCurrent(item);
                        const { href } = item;

                        return (
                          <Link
                            key={item.target}
                            href={href}
                            data-nav-href={href}
                            prefetch={true}
                            aria-current={current}
                            className={cn(
                              'relative px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-150',
                              current
                                ? 'text-primary'
                                : 'text-neutral-600 hover:text-accent-dark dark:hover:text-accent'
                            )}
                          >
                            {item.title}
                          </Link>
                        );
                      })}
                    </div>
                    <LanguageToggle i18n={i18n} />
                    <ThemeToggle />
                  </div>
                </div>

                <div className="xl:hidden flex items-center space-x-2">
                  <LanguageToggle i18n={i18n} />
                  <ThemeToggle />
                  <Disclosure.Button className="inline-flex items-center justify-center p-2 rounded-md text-neutral-600 hover:text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent transition-colors duration-200">
                    <span className="sr-only">{messages.navigation.openMainMenu}</span>
                    <motion.div
                      animate={{ rotate: open ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {open ? (
                        <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                      ) : (
                        <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                      )}
                    </motion.div>
                  </Disclosure.Button>
                </div>
              </div>
            </div>
          </motion.div>

          <AnimatePresence>
            {open && (
              <Disclosure.Panel static>
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="xl:hidden bg-background/95 backdrop-blur-xl border-b border-neutral-200/50 shadow-lg"
                >
                  <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                    {effectiveItems.map((item, index) => {
                      const current = getItemCurrent(item);
                      const { href } = item;

                      return (
                        <motion.div
                          key={item.target}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Disclosure.Button
                            as={Link}
                            href={href}
                            prefetch={true}
                            aria-current={current}
                            className={cn(
                              'block px-3 py-2 rounded-md text-base font-medium transition-all duration-200',
                              current
                                ? 'text-primary bg-accent/10 border-l-4 border-accent'
                                : 'text-neutral-600 hover:text-primary hover:bg-neutral-50'
                            )}
                          >
                            {item.title}
                          </Disclosure.Button>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              </Disclosure.Panel>
            )}
          </AnimatePresence>
        </>
      )}
    </Disclosure>
  );
}
