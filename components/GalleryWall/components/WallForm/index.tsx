'use client';

import { useState, type FormEvent } from 'react';

import Button from '~/components/Button';
import ColorField from '~/components/ColorField';
import NumberField, { parsePositive } from '~/components/NumberField';
import { useTranslator } from '~/components/TranslationProvider';
import type { MessageKey } from '~/lib/i18n/translator';
import { DEFAULT_WALL_COLOR } from '~/lib/wall/document';
import { WALL_COLORS } from '~/lib/wall/presets';
import type { WallType } from '~/lib/wall/types';

import styles from './styles.module.css';

type WallFormProps = {
  initial?: WallType;
  submitLabel: string;
  onSubmit: (wall: WallType) => MessageKey | null;
  onCancel?: () => void;
};

const MAX_WALL_SIZE = 10000;

export default function WallForm({ initial, submitLabel, onSubmit, onCancel }: WallFormProps) {
  const t = useTranslator();
  const [width, setWidth] = useState(initial ? String(initial.width) : '300');
  const [height, setHeight] = useState(initial ? String(initial.height) : '250');
  const [color, setColor] = useState(initial?.color ?? DEFAULT_WALL_COLOR);
  const [gap, setGap] = useState(initial?.gap ? String(initial.gap) : '');
  const [error, setError] = useState<MessageKey | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsedWidth = parsePositive(width);
    const parsedHeight = parsePositive(height);
    const parsedGap = gap.trim() === '' ? 0 : Number(gap.replace(',', '.'));

    if (!parsedWidth || !parsedHeight || parsedWidth > MAX_WALL_SIZE || parsedHeight > MAX_WALL_SIZE) {
      setError('errors.wall.size');
      return;
    }
    if (!Number.isFinite(parsedGap) || parsedGap < 0) {
      setError('errors.wall.gap');
      return;
    }

    setError(onSubmit({ width: parsedWidth, height: parsedHeight, color, gap: parsedGap }));
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.row}>
        <NumberField label={t('components.wallform.width')} value={width} onChange={setWidth} required autoFocus />
        <NumberField label={t('components.wallform.height')} value={height} onChange={setHeight} required />
      </div>
      <ColorField
        label={t('components.wallform.color')}
        value={color}
        onChange={setColor}
        presets={WALL_COLORS.map((preset) => ({ ...preset, name: t(preset.name) }))}
      />
      <NumberField label={t('components.wallform.gap')} value={gap} onChange={setGap} placeholder="0" />
      {error && (
        <p className={styles.error} role="alert">
          {t(error)}
        </p>
      )}
      <div className={styles.actions}>
        {onCancel && <Button onClick={onCancel}>{t('components.wallform.cancel')}</Button>}
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
