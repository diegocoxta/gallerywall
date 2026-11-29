'use client';

import { createContext, Fragment, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { detectLocale, storeLocale, type Locale } from '~/lib/i18n/locale';
import { createTranslator, type MessageKey, type Translator } from '~/lib/i18n/translator';

type ContextType = {
  t: Translator;
  setLocale: (locale: Locale) => void;
};

const TranslationContext = createContext<ContextType | null>(null);

export default function TranslationProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState(detectLocale);
  const t = useMemo(() => createTranslator(locale), [locale]);

  // The prerendered title and description are English, for crawlers; visitors get them in their own language.
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t('config.title');
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('config.description'));
  }, [locale, t]);

  // Only an explicit choice is stored, so a detected locale keeps following the browser.
  const value = useMemo(
    () => ({
      t,
      setLocale: (next: Locale) => {
        storeLocale(next);
        setLocaleState(next);
      },
    }),
    [t]
  );

  return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>;
}

function useTranslationContext(): ContextType {
  const context = useContext(TranslationContext);
  if (!context) throw new Error('useTranslator() must be used within <TranslationProvider>.');
  return context;
}

export function useTranslator(): Translator {
  return useTranslationContext().t;
}

export function useSetLocale(): ContextType['setLocale'] {
  return useTranslationContext().setLocale;
}

type RichTextProps = {
  id: MessageKey;
  values: Record<string, ReactNode>;
};

export function RichText({ id, values }: RichTextProps) {
  const t = useTranslator();
  const parts = t(id).split(/\{(\w+)\}/g);

  return parts.map((part, index) => (index % 2 ? <Fragment key={index}>{values[part]}</Fragment> : part));
}
