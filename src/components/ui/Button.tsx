import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import { Spinner } from './Spinner';
import styles from './Button.module.css';

export type ButtonVariant = 'primario' | 'secundario' | 'fantasma' | 'peligro';

interface Apariencia {
  variant?: ButtonVariant;
  icon?: IconName;
  bloque?: boolean;
  pequeno?: boolean;
  children: ReactNode;
}

function clases({ variant = 'primario', bloque, pequeno }: Omit<Apariencia, 'children'>, extra?: string) {
  return [styles.button, styles[variant], bloque && styles.bloque, pequeno && styles.pequeno, extra].filter(Boolean).join(' ');
}

type ButtonProps = Apariencia & ButtonHTMLAttributes<HTMLButtonElement> & { cargando?: boolean };

export function Button({ variant, icon, bloque, pequeno, cargando, children, className, disabled, type = 'button', ...resto }: ButtonProps) {
  return (
    <button type={type} className={clases({ variant, bloque, pequeno }, className)} disabled={disabled || cargando} {...resto}>
      {cargando ? <Spinner size={18} /> : icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}

type ButtonLinkProps = Apariencia & LinkProps;

export function ButtonLink({ variant, icon, bloque, pequeno, children, className, ...resto }: ButtonLinkProps) {
  return (
    <Link className={clases({ variant, bloque, pequeno }, className)} {...resto}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </Link>
  );
}
