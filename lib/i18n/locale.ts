const STORAGE_KEY = 'gallerywall:locale';

export const LOCALES = ['pt', 'en', 'es'] as const;

export type Locale = (typeof LOCALES)[number];

const FALLBACK_LOCALE: Locale = 'en';

export function isSupportedLocale(value?: string | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export function detectLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isSupportedLocale(stored)) return stored;
  } catch (_error) {
    // Without storage we still have the browser languages.
  }

  for (const tag of navigator.languages ?? [navigator.language]) {
    const language = tag.slice(0, 2).toLowerCase();
    if (isSupportedLocale(language)) return language;
  }

  return FALLBACK_LOCALE;
}

export function storeLocale(locale: Locale) {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch (_error) {
    // The choice is a convenience; losing it only brings detection back.
  }
}
