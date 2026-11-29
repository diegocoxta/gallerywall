'use client';

import { useState } from 'react';

import Button from '~/components/Button';
import ColorField from '~/components/ColorField';
import NumberField from '~/components/NumberField';
import SegmentedControl from '~/components/SegmentedControl';
import TextField from '~/components/TextField';
import { RichText, useTranslator } from '~/components/TranslationProvider';
import type { MessageKey } from '~/lib/i18n/translator';
import { MAX_NAME_LENGTH } from '~/lib/wall/document';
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
  const t = useTranslator();
  const [error, setError] = useState<MessageKey | null>(null);
  const centerX = frame.x + frame.width / 2;
  const centerFromBottom = wall.height - (frame.y + frame.height / 2);

  function run(result: MessageKey | null) {
    setError(result);
  }

  return (
    <section className={styles.panel} aria-label={t('components.inspector.title')}>
      <div className={styles.header}>
        <h2 className={styles.title}>{t('components.inspector.title')}</h2>
        <Button
          variant="ghost"
          size="small"
          onClick={() => store.select(null)}
          aria-label={t('components.inspector.close')}
        >
          ✕
        </Button>
      </div>

      <TextField
        label={t('components.inspector.name')}
        placeholder={t('components.inspector.nameplaceholder')}
        value={frame.name ?? ''}
        maxLength={MAX_NAME_LENGTH}
        onChange={(name) => run(store.updateFrame(frame.id, { name }, `name:${frame.id}`))}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
        }}
      />

      <SegmentedControl
        label={t('components.addframe.shape')}
        value={frame.shape}
        options={SHAPE_OPTIONS.map((option) => ({ ...option, label: t(option.label) }))}
        onChange={(shape) => run(store.updateFrame(frame.id, { shape }))}
      />
      <div className={styles.row}>
        <CommitField
          label={t('components.addframe.width')}
          value={frame.width}
          onCommit={(width) => run(store.updateFrame(frame.id, { width }))}
        />
        <CommitField
          label={t('components.addframe.height')}
          value={frame.height}
          onCommit={(height) => run(store.updateFrame(frame.id, { height }))}
        />
      </div>
      <div className={styles.row}>
        <CommitField
          label={t('components.inspector.left')}
          value={frame.x}
          allowZero
          onCommit={(x) => run(store.updateFrame(frame.id, { x }))}
        />
        <CommitField
          label={t('components.inspector.top')}
          value={frame.y}
          allowZero
          onCommit={(y) => run(store.updateFrame(frame.id, { y }))}
        />
      </div>
      <ColorField
        label={t('components.addframe.color')}
        value={frame.color}
        presets={FRAME_COLORS.map((preset) => ({ ...preset, name: t(preset.name) }))}
        onChange={(color) => run(store.updateFrame(frame.id, { color }, `color:${frame.id}`))}
      />

      <p className={styles.hint}>
        <RichText
          id="components.inspector.center"
          values={{
            left: <strong>{t.cm(centerX)}</strong>,
            bottom: <strong>{t.cm(centerFromBottom)}</strong>,
          }}
        />
      </p>

      {error && (
        <p className={styles.error} role="alert">
          {t(error)}
        </p>
      )}

      <div className={styles.actions}>
        <Button size="small" onClick={() => run(store.rotateFrame(frame.id))}>
          {t('components.inspector.rotate')}
        </Button>
        <Button size="small" onClick={() => run(store.duplicateFrame(frame.id))}>
          {t('components.inspector.duplicate')}
        </Button>
        <Button size="small" variant="danger" onClick={() => store.removeFrame(frame.id)}>
          {t('components.inspector.delete')}
        </Button>
      </div>
    </section>
  );
}
