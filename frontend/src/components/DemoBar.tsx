import { ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

import { useDemoAccounts, useDemoLogin } from '../api/demo'
import { useCurrentUser } from '../auth/useCurrentUser'
import styles from './DemoBar.module.css'

const HIDDEN_KEY = 'firstflow.demoBarHidden'

function readHidden() {
  try {
    return localStorage.getItem(HIDDEN_KEY) === '1'
  } catch {
    return false
  }
}

function saveHidden(hidden: boolean) {
  try {
    localStorage.setItem(HIDDEN_KEY, hidden ? '1' : '0')
  } catch {
    // Utan lagring fälls raden ut igen vid nästa sidladdning.
  }
}

/**
 * Demoläget (Texas plan för demot, 2026-12-18): en rad längst ner där man byter mellan
 * demoskolans konton med ett klick. Visas bara när API:t har demoläget på, alltså aldrig i
 * produktion.
 */
export function DemoBar() {
  const { data: accounts } = useDemoAccounts()
  const { data: user } = useCurrentUser()
  const login = useDemoLogin()
  const [hidden, setHidden] = useState(readHidden)

  if (!accounts || accounts.length === 0) return null

  const active = accounts.find((a) => a.user_id === user?.id)

  function toggle(next: boolean) {
    setHidden(next)
    saveHidden(next)
  }

  if (hidden) {
    return (
      <button type="button" className={`${styles.button} ${styles.mini}`} onClick={() => toggle(false)}>
        <span className={styles.dot} aria-hidden="true" />
        Demo{active ? ` · ${active.label}` : ''}
        <ChevronUp aria-hidden="true" />
      </button>
    )
  }

  return (
    <nav className={styles.bar} aria-label="Demoläge">
      <span className={styles.label}>
        <span className={styles.dot} aria-hidden="true" />
        Demoläge
      </span>
      <span className={styles.separator} aria-hidden="true" />
      {accounts.map((a) => (
        <button
          key={a.key}
          type="button"
          className={styles.button}
          aria-pressed={a === active}
          disabled={login.isPending}
          onClick={() => a !== active && login.mutate(a.key)}
        >
          {a.label} <span className={styles.name}>{a.first_name}</span>
        </button>
      ))}
      <span className={styles.separator} aria-hidden="true" />
      <button
        type="button"
        className={`${styles.button} ${styles.icon}`}
        aria-label="Dölj demoraden"
        onClick={() => toggle(true)}
      >
        <ChevronDown aria-hidden="true" />
      </button>
    </nav>
  )
}
