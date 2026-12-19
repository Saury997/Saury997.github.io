import { type ClassValue, clsx } from "clsx";
import type { SiteConfig } from '@/lib/config';
import type { ContactPageConfig } from '@/types/page';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// Next Link handles basePath automatically. Public files and plain URLs need it explicitly.
export function withBasePath(path: string): string {
  return path.startsWith('/') && !path.startsWith('//')
    ? (process.env.NEXT_PUBLIC_BASE_PATH || '') + path
    : path;
}

export function getNavigationHref(item: SiteConfig['navigation'][number], enableOnePageMode?: boolean): string {
  return enableOnePageMode && item.type === 'page' ? `/#${item.target}` : item.href;
}

export function getContactEmailAddresses(email: ContactPageConfig['email']): string[] {
  return email.addresses ?? email.items?.map(({ address }) => address) ?? [];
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
