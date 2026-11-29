import { useTranslator } from '~/components/TranslationProvider';

import styles from './styles.module.css';

type ColorFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  presets: Array<{ name: string; value: string }>;
};

export default function ColorField({ label, value, onChange, presets }: ColorFieldProps) {
  const t = useTranslator();
  const current = value.toLowerCase();

  return (
    <fieldset className={styles.field}>
      <legend className={styles.label}>{label}</legend>
      <div className={styles.swatches}>
        {presets.map((preset) => (
          <button
            key={preset.value}
            type="button"
            className={styles.swatch}
            style={{ background: preset.value }}
            title={preset.name}
            aria-label={preset.name}
            aria-pressed={preset.value.toLowerCase() === current}
            onClick={() => onChange(preset.value)}
          />
        ))}
        <label className={styles.custom} title={t('components.colorfield.custom')}>
          <input
            type="color"
            className={styles.picker}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-label={t('components.colorfield.picker')}
          />
          <span className={styles.hex}>{current}</span>
        </label>
      </div>
    </fieldset>
  );
}
