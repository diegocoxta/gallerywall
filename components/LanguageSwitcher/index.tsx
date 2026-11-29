'use client';

import Tooltip from '~/components/Tooltip';
import { useSetLocale, useTranslator } from '~/components/TranslationProvider';
import { LOCALES } from '~/lib/i18n/locale';

import styles from './styles.module.css';

export default function LanguageSwitcher() {
  const t = useTranslator();
  const setLocale = useSetLocale();

  return (
    <div className={styles.switcher} role="group" aria-label={t('components.languageswitcher.label')}>
      {LOCALES.map((locale) => (
        <Tooltip
          key={locale}
          text={new Intl.DisplayNames([locale], { type: 'language' }).of(locale) ?? locale}
          align="end"
        >
          <button
            type="button"
            className={styles.option}
            lang={locale}
            aria-pressed={locale === t.locale}
            onClick={() => setLocale(locale)}
          >
            {locale}
          </button>
        </Tooltip>
      ))}
    </div>
  );
}
