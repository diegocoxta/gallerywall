'use client';

import { useState } from 'react';

import Button from '~/components/Button';
import ColorField from '~/components/ColorField';
import NumberField from '~/components/NumberField';
import SegmentedControl from '~/components/SegmentedControl';
import { formatCm } from '~/lib/wall/geometry';
import { FRAME_COLORS, SHAPE_OPTIONS } from '~/lib/wall/presets';
import type { FrameType, WallType } from '~/lib/wall/types';
import type { WallStoreType } from '~/components/GalleryWall/hooks/useWallStore';

import styles from './styles.module.css';

type FrameInspectorProps = {
  frame: FrameType;
  wall: WallType;
  store: WallStoreType;
};

type CommitFieldProps = {
  label: string;
  value: number;
  allowZero?: boolean;
  onCommit: (value: number) => void;
};

function round(value: number) {
  return Math.round(value * 10) / 10;
}

function CommitField({ label, value, allowZero = false, onCommit }: CommitFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);

  function commit() {
    if (draft === null) return;
    const number = Number(draft.replace(',', '.'));
    setDraft(null);
    if (draft.trim() === '' || !Number.isFinite(number) || number < 0 || (!allowZero && number === 0)) return;
    if (number !== round(value)) onCommit(number);
  }

  return (
    <NumberField
      label={label}
      value={draft ?? String(round(value))}
      onChange={setDraft}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.currentTarget.blur();
        if (event.key === 'Escape') setDraft(null);
      }}
    />
  );
}

export default function FrameInspector({ frame, wall, store }: FrameInspectorProps) {
  const [error, setError] = useState<string | null>(null);
  const centerX = frame.x + frame.width / 2;
  const centerFromBottom = wall.height - (frame.y + frame.height / 2);

  function run(result: string | null) {
    setError(result);
  }

  return (
    <section className={styles.panel} aria-label="Quadro selecionado">
      <div className={styles.header}>
        <h2 className={styles.title}>Quadro selecionado</h2>
        <Button variant="ghost" size="small" onClick={() => store.select(null)} aria-label="Fechar">
          ✕
        </Button>
      </div>

      <SegmentedControl
        label="Formato"
        value={frame.shape}
        options={SHAPE_OPTIONS}
        onChange={(shape) => run(store.updateFrame(frame.id, { shape }))}
      />
      <div className={styles.row}>
        <CommitField
          label="Largura"
          value={frame.width}
          onCommit={(width) => run(store.updateFrame(frame.id, { width }))}
        />
        <CommitField
          label="Altura"
          value={frame.height}
          onCommit={(height) => run(store.updateFrame(frame.id, { height }))}
        />
      </div>
      <div className={styles.row}>
        <CommitField
          label="Da borda esquerda"
          value={frame.x}
          allowZero
          onCommit={(x) => run(store.updateFrame(frame.id, { x }))}
        />
        <CommitField
          label="Do topo"
          value={frame.y}
          allowZero
          onCommit={(y) => run(store.updateFrame(frame.id, { y }))}
        />
      </div>
      <ColorField
        label="Cor"
        value={frame.color}
        presets={FRAME_COLORS}
        onChange={(color) => run(store.updateFrame(frame.id, { color }, `color:${frame.id}`))}
      />

      <p className={styles.hint}>
        Centro a <strong>{formatCm(centerX)}</strong> da borda esquerda e <strong>{formatCm(centerFromBottom)}</strong>{' '}
        da base da parede.
      </p>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.actions}>
        <Button size="small" onClick={() => run(store.rotateFrame(frame.id))}>
          Girar 90°
        </Button>
        <Button size="small" onClick={() => run(store.duplicateFrame(frame.id))}>
          Duplicar
        </Button>
        <Button size="small" variant="danger" onClick={() => store.removeFrame(frame.id)}>
          Excluir
        </Button>
      </div>
    </section>
  );
}
