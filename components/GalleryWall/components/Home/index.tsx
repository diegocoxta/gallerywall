'use client';

import { useRef, useState, type ChangeEvent } from 'react';

import Button from '~/components/Button';
import LanguageSwitcher from '~/components/LanguageSwitcher';
import { useTranslator } from '~/components/TranslationProvider';
import type { MessageType } from '~/lib/i18n/translator';
import { parseDocument } from '~/lib/wall/document';
import type { WallDocumentType, WallType } from '~/lib/wall/types';
import WallForm from '~/components/GalleryWall/components/WallForm';

import styles from './styles.module.css';

type HomeProps = {
  onCreate: (wall: WallType) => void;
  onImport: (document: WallDocumentType) => void;
};

export default function Home({ onCreate, onImport }: HomeProps) {
  const t = useTranslator();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<MessageType | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const result = parseDocument(JSON.parse(await file.text()));
      if (result.ok) onImport(result.document);
      else setError({ key: result.error, params: result.params });
    } catch (_error) {
      setError({ key: 'errors.import.unreadable' });
    }
  }

  return (
    <main className={styles.home}>
      <div className={styles.layout}>
        <div className={styles.intro}>
          <div className={styles.language}>
            <LanguageSwitcher />
          </div>
          <h1 className={styles.title}>
            Gallery <em>Wall</em>
          </h1>
          <p className={styles.subtitle}>{t('components.home.subtitle')}</p>

          {creating ? (
            <WallForm
              submitLabel={t('components.home.create')}
              onCancel={() => setCreating(false)}
              onSubmit={(wall) => {
                onCreate(wall);
                return null;
              }}
            />
          ) : (
            <div className={styles.actions}>
              <Button variant="primary" onClick={() => setCreating(true)}>
                {t('components.home.new')}
              </Button>
              <Button onClick={() => inputRef.current?.click()}>{t('components.home.import')}</Button>
            </div>
          )}

          {error && !creating && (
            <p className={styles.error} role="alert">
              {t(error.key, error.params)}
            </p>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="application/json,.json"
            className="srOnly"
            tabIndex={-1}
            onChange={handleFile}
          />
        </div>

        <figure className={styles.composition} aria-hidden="true">
          <div className={styles.preview}>
            <span className={styles.tile} />
            <span className={styles.tile} />
            <span className={styles.tile} />
            <span className={styles.tile} />
            <span className={styles.tile} />
          </div>
          <span className={styles.dimension}>120 cm</span>
        </figure>
      </div>
    </main>
  );
}
