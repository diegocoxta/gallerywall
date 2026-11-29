import type { Locale } from './locale';
import en from './translations/en.json';
import es from './translations/es.json';
import pt from './translations/pt.json';

export type MessageKey = keyof typeof pt;

export type ParamsType = Record<string, string | number>;

export type MessageType = { key: MessageKey; params?: ParamsType };

export type Translator = {
  (key: MessageKey, params?: ParamsType): string;
  locale: Locale;
  cm: (value: number) => string;
};

// Typing every dictionary as complete makes the build fail when a translation misses a key.
const DICTIONARIES: Record<Locale, Record<MessageKey, string>> = { pt, en, es };

export function createTranslator(locale: Locale): Translator {
  const messages = DICTIONARIES[locale];

  const t = ((key: MessageKey, params?: ParamsType): string => {
    const value = messages[key] ?? key;
    return params
      ? value.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match))
      : value;
  }) as Translator;

  t.locale = locale;
  t.cm = (value) => {
    const rounded = Math.round(value * 10) / 10;
    return `${rounded.toLocaleString(locale, { maximumFractionDigits: 1 })} cm`;
  };

  return t;
}
