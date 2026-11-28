import { type ClassValue, clsx } from "clsx";
import type { SiteConfig } from '@/lib/config';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function getNavigationHref(item: SiteConfig['navigation'][number], enableOnePageMode?: boolean): string {
  return enableOnePageMode && item.type === 'page' ? `/#${item.target}` : item.href;
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date(date));
}

export function formatYear(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric'
  }).format(new Date(date));
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
