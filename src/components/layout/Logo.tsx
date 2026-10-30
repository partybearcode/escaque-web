import styles from './Logo.module.css';

export function Logo({ conTexto = true, tamano = 32 }: { conTexto?: boolean; tamano?: number }) {
  return (
    <span className={styles.logo}>
      <svg width={tamano} height={tamano} viewBox="27 27 54 54" aria-hidden="true" focusable="false">
        <path fill="#ede6d3" d="M27,27h18v18h-18zM63,27h18v18h-18zM45,45h18v18h-18zM27,63h18v18h-18zM63,63h18v18h-18z" />
        <path fill="#2f8f6a" d="M45,27h18v18h-18zM27,45h18v18h-18zM63,45h18v18h-18zM45,63h18v18h-18z" />
        <path d="M36,72L36,36L54,36" fill="none" stroke="#e3b341" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="54" cy="36" r="6" fill="#e3b341" />
      </svg>
      {conTexto && <span className={styles.texto}>Escaque</span>}
    </span>
  );
}
