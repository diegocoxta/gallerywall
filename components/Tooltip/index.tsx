import { cloneElement, useId, type ReactElement } from 'react';

import styles from './styles.module.css';

type TooltipProps = {
  text: string;
  align?: 'center' | 'end';
  className?: string;
  children: ReactElement<{ 'aria-describedby'?: string }>;
};

export default function Tooltip({ text, align = 'center', className, children }: TooltipProps) {
  const id = useId();

  return (
    <span className={[styles.tooltip, className].filter(Boolean).join(' ')} data-align={align}>
      {cloneElement(children, { 'aria-describedby': id })}
      <span id={id} role="tooltip" className={styles.bubble}>
        {text}
      </span>
    </span>
  );
}
