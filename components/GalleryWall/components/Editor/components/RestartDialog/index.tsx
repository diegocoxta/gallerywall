'use client';

import { useState } from 'react';

import Button from '~/components/Button';
import Dialog from '~/components/Dialog';
import { RichText, useTranslator } from '~/components/TranslationProvider';

import styles from './styles.module.css';

type RestartDialogProps = {
  open: boolean;
  onClose: () => void;
  onExport: () => void;
  onConfirm: () => void;
};

export default function RestartDialog({ open, onClose, onExport, onConfirm }: RestartDialogProps) {
  const t = useTranslator();
  const [exported, setExported] = useState(false);

  function close() {
    setExported(false);
    onClose();
  }

  return (
    <Dialog open={open} title={t('components.restart.title')} onClose={close}>
      <p className={styles.text}>
        <RichText
          id="components.restart.text"
          values={{
            irreversible: <strong>{t('components.restart.irreversible')}</strong>,
            import: <em>{t('components.home.import')}</em>,
          }}
        />
      </p>
      <Button
        onClick={() => {
          onExport();
          setExported(true);
        }}
      >
        {exported ? t('components.restart.exported') : t('components.restart.export')}
      </Button>
      <div className={styles.actions}>
        <Button variant="ghost" onClick={close}>
          {t('components.restart.cancel')}
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            setExported(false);
            onConfirm();
          }}
        >
          {exported ? t('components.restart.confirmexported') : t('components.restart.confirm')}
        </Button>
      </div>
    </Dialog>
  );
}
