import { useState, type ReactNode } from 'react'
import styles from './CollapsibleSection.module.css'

type CollapsibleSectionProps = {
  title: string
  defaultOpen?: boolean
  children: ReactNode
}

export function CollapsibleSection({
  title,
  defaultOpen = true,
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <section className={styles.section}>
      <button
        type="button"
        className={styles.head}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={styles.title}>{title}</span>
        <span className={`${styles.chevron} ${open ? styles.open : ''}`} aria-hidden>
          ›
        </span>
      </button>
      {open && <div className={styles.body}>{children}</div>}
    </section>
  )
}
