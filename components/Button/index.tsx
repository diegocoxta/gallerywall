import type { ButtonHTMLAttributes } from 'react';

import styles from './styles.module.css';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'regular' | 'small';
};

export default function Button({ variant = 'secondary', size = 'regular', className, ...props }: ButtonProps) {
  const classes = [styles.button, styles[variant], size === 'small' && styles.small, className].filter(Boolean);
  return <button type="button" {...props} className={classes.join(' ')} />;
}
