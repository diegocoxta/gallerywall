'use client';

import { useRef, useState, type ChangeEvent } from 'react';

import Button from '~/components/Button';
import { parseDocument } from '~/lib/wall/document';
import type { WallDocumentType, WallType } from '~/lib/wall/types';
import WallForm from '~/components/GalleryWall/components/WallForm';

import styles from './styles.module.css';

type HomeProps = {
  onCreate: (wall: WallType) => void;
  onImport: (document: WallDocumentType) => void;
};

export default function Home({ onCreate, onImport }: HomeProps) {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const result = parseDocument(JSON.parse(await file.text()));
      if (result.ok) onImport(result.document);
      else setError(result.error);
    } catch (_error) {
      setError('Não foi possível ler o arquivo. Use um JSON exportado pelo Gallery Wall.');
    }
  }

  return (
    <main className={styles.home}>
      <div className={styles.card}>
        <div className={styles.preview} aria-hidden="true">
          <span className={styles.tile} />
          <span className={styles.tile} />
          <span className={styles.tile} />
          <span className={styles.tile} />
        </div>

        <h1 className={styles.title}>Gallery Wall</h1>
        <p className={styles.subtitle}>
          Monte a composição de quadros da sua parede em escala, antes de furar. Tudo fica salvo neste navegador.
        </p>

        {creating ? (
          <WallForm
            submitLabel="Criar parede"
            onCancel={() => setCreating(false)}
            onSubmit={(wall) => {
              onCreate(wall);
              return null;
            }}
          />
        ) : (
          <div className={styles.actions}>
            <Button variant="primary" onClick={() => setCreating(true)}>
              Nova
            </Button>
            <Button onClick={() => inputRef.current?.click()}>Importar</Button>
          </div>
        )}

        {error && !creating && (
          <p className={styles.error} role="alert">
            {error}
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
    </main>
  );
}
