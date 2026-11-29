import type { InputHTMLAttributes } from 'react';

import styles from './styles.module.css';

type NumberFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  suffix?: string;
};

export default function NumberField({ label, value, onChange, suffix = 'cm', ...props }: NumberFieldProps) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <span className={styles.control}>
        <input
          type="number"
          inputMode="decimal"
          step="any"
          min={0}
          {...props}
          className={styles.input}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </span>
    </label>
  );
}

export function parsePositive(value: string) {
  const number = Number(value.replace(',', '.'));
  return Number.isFinite(number) && number > 0 ? number : null;
}
