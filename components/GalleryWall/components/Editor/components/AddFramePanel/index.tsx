'use client';

import { useState, type FormEvent } from 'react';

import Button from '~/components/Button';
import ColorField from '~/components/ColorField';
import NumberField, { parsePositive } from '~/components/NumberField';
import SegmentedControl from '~/components/SegmentedControl';
import { useTranslator } from '~/components/TranslationProvider';
import type { MessageKey } from '~/lib/i18n/translator';
import { FRAME_COLORS, FRAME_SIZES, SHAPE_OPTIONS } from '~/lib/wall/presets';
import type { FrameSpecType, ShapeType } from '~/lib/wall/types';

import styles from './styles.module.css';

type AddFramePanelProps = {
  onAdd: (spec: FrameSpecType) => MessageKey | null;
};

export default function AddFramePanel({ onAdd }: AddFramePanelProps) {
  const t = useTranslator();
  const [shape, setShape] = useState<ShapeType>('rect');
  const [width, setWidth] = useState('40');
  const [height, setHeight] = useState('50');
  const [color, setColor] = useState(FRAME_COLORS[0].value);
  const [error, setError] = useState<MessageKey | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsedWidth = parsePositive(width);
    const parsedHeight = parsePositive(height);
    if (!parsedWidth || !parsedHeight) {
      setError('errors.frame.size');
      return;
    }
    setError(onAdd({ shape, width: parsedWidth, height: parsedHeight, color }));
  }

  return (
    <form className={styles.panel} onSubmit={handleSubmit} noValidate>
      <h2 className={styles.title}>{t('components.addframe.title')}</h2>
      <SegmentedControl
        label={t('components.addframe.shape')}
        value={shape}
        options={SHAPE_OPTIONS.map((option) => ({ ...option, label: t(option.label) }))}
        onChange={setShape}
      />
      <div className={styles.row}>
        <NumberField label={t('components.addframe.width')} value={width} onChange={setWidth} />
        <NumberField label={t('components.addframe.height')} value={height} onChange={setHeight} />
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
      <ColorField
        label={t('components.addframe.color')}
        value={color}
        onChange={setColor}
        presets={FRAME_COLORS.map((preset) => ({ ...preset, name: t(preset.name) }))}
      />
      {error && (
        <p className={styles.error} role="alert">
          {t(error)}
        </p>
      )}
      <Button type="submit" variant="primary">
        {t('components.addframe.submit')}
      </Button>
    </form>
  );
}
