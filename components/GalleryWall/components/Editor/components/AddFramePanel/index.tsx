'use client';

import { useState, type FormEvent } from 'react';

import Button from '~/components/Button';
import ColorField from '~/components/ColorField';
import NumberField, { parsePositive } from '~/components/NumberField';
import SegmentedControl from '~/components/SegmentedControl';
import { FRAME_COLORS, FRAME_SIZES, SHAPE_OPTIONS } from '~/lib/wall/presets';
import type { FrameSpecType, ShapeType } from '~/lib/wall/types';

import styles from './styles.module.css';

type AddFramePanelProps = {
  onAdd: (spec: FrameSpecType) => string | null;
};

export default function AddFramePanel({ onAdd }: AddFramePanelProps) {
  const [shape, setShape] = useState<ShapeType>('rect');
  const [width, setWidth] = useState('40');
  const [height, setHeight] = useState('50');
  const [color, setColor] = useState(FRAME_COLORS[0].value);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsedWidth = parsePositive(width);
    const parsedHeight = parsePositive(height);
    if (!parsedWidth || !parsedHeight) {
      setError('Informe largura e altura maiores que zero.');
      return;
    }
    setError(onAdd({ shape, width: parsedWidth, height: parsedHeight, color }));
  }

  return (
    <form className={styles.panel} onSubmit={handleSubmit} noValidate>
      <h2 className={styles.title}>Adicionar quadro</h2>
      <SegmentedControl label="Formato" value={shape} options={SHAPE_OPTIONS} onChange={setShape} />
      <div className={styles.row}>
        <NumberField label="Largura" value={width} onChange={setWidth} />
        <NumberField label="Altura" value={height} onChange={setHeight} />
      </div>
      <div className={styles.sizes}>
        {FRAME_SIZES.map((size) => (
          <button
            key={size.label}
            type="button"
            className={styles.size}
            onClick={() => {
              setWidth(String(size.width));
              setHeight(String(size.height));
            }}
          >
            {size.label}
          </button>
        ))}
      </div>
      <ColorField label="Cor" value={color} onChange={setColor} presets={FRAME_COLORS} />
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <Button type="submit" variant="primary">
        Adicionar quadro
      </Button>
    </form>
  );
}
