'use client';

import { useState, type FormEvent } from 'react';

import Button from '~/components/Button';
import ColorField from '~/components/ColorField';
import NumberField, { parsePositive } from '~/components/NumberField';
import { DEFAULT_WALL_COLOR } from '~/lib/wall/document';
import { WALL_COLORS } from '~/lib/wall/presets';
import type { WallType } from '~/lib/wall/types';

import styles from './styles.module.css';

type WallFormProps = {
  initial?: WallType;
  submitLabel: string;
  onSubmit: (wall: WallType) => string | null;
  onCancel?: () => void;
};

const MAX_WALL_SIZE = 10000;

export default function WallForm({ initial, submitLabel, onSubmit, onCancel }: WallFormProps) {
  const [width, setWidth] = useState(initial ? String(initial.width) : '300');
  const [height, setHeight] = useState(initial ? String(initial.height) : '250');
  const [color, setColor] = useState(initial?.color ?? DEFAULT_WALL_COLOR);
  const [gap, setGap] = useState(initial?.gap ? String(initial.gap) : '');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsedWidth = parsePositive(width);
    const parsedHeight = parsePositive(height);
    const parsedGap = gap.trim() === '' ? 0 : Number(gap.replace(',', '.'));

    if (!parsedWidth || !parsedHeight || parsedWidth > MAX_WALL_SIZE || parsedHeight > MAX_WALL_SIZE) {
      setError('Informe largura e altura entre 1 e 10.000 cm.');
      return;
    }
    if (!Number.isFinite(parsedGap) || parsedGap < 0) {
      setError('O espaçamento mínimo precisa ser zero ou um número positivo.');
      return;
    }

    setError(onSubmit({ width: parsedWidth, height: parsedHeight, color, gap: parsedGap }));
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.row}>
        <NumberField label="Largura da parede" value={width} onChange={setWidth} required autoFocus />
        <NumberField label="Altura da parede" value={height} onChange={setHeight} required />
      </div>
      <ColorField label="Cor da parede" value={color} onChange={setColor} presets={WALL_COLORS} />
      <NumberField label="Espaço mínimo entre quadros (opcional)" value={gap} onChange={setGap} placeholder="0" />
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <div className={styles.actions}>
        {onCancel && <Button onClick={onCancel}>Cancelar</Button>}
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
