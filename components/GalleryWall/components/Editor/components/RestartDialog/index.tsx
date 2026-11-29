'use client';

import { useState } from 'react';

import Button from '~/components/Button';
import Dialog from '~/components/Dialog';

import styles from './styles.module.css';

type RestartDialogProps = {
  open: boolean;
  onClose: () => void;
  onExport: () => void;
  onConfirm: () => void;
};

export default function RestartDialog({ open, onClose, onExport, onConfirm }: RestartDialogProps) {
  const [exported, setExported] = useState(false);

  function close() {
    setExported(false);
    onClose();
  }

  return (
    <Dialog open={open} title="Recomeçar do zero?" onClose={close}>
      <p className={styles.text}>
        Essa ação é <strong>irreversível</strong>: a parede atual e todos os quadros serão apagados deste navegador. Se
        quiser restaurar depois, baixe o arquivo JSON antes e use a opção <em>Importar</em>.
      </p>
      <Button
        onClick={() => {
          onExport();
          setExported(true);
        }}
      >
        {exported ? '✓ JSON baixado' : 'Baixar JSON da parede'}
      </Button>
      <div className={styles.actions}>
        <Button variant="ghost" onClick={close}>
          Cancelar
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            setExported(false);
            onConfirm();
          }}
        >
          {exported ? 'Apagar e recomeçar' : 'Apagar mesmo assim'}
        </Button>
      </div>
    </Dialog>
  );
}
