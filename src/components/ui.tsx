import type { ReactNode } from 'react'

export type SourceKind = 'ufficiale' | 'gioco' | 'segnalato' | 'comunita'

const sourceInfo: Record<SourceKind, { label: string; title: string }> = {
  ufficiale: {
    label: 'Ufficiale',
    title: 'Confermato da Rockstar (sito ufficiale, mappa ufficiale, trailer).',
  },
  gioco: {
    label: 'Dal gioco',
    title: 'Verificato nel gioco uscito il 19 novembre 2026 e riportato da testate e database di terze parti: Rockstar non ha pubblicato un documento ufficiale.',
  },
  comunita: {
    label: 'Comunità · CC BY',
    title: 'Dato proveniente da un dataset aperto della comunità (CC BY 4.0), convertito nella griglia del poster ufficiale. Non verificato da Rockstar.',
  },
  segnalato: {
    label: 'Non confermato',
    title: 'Riportato da una sola fonte o ancora contestato: provalo con cautela.',
  },
}

export function SourceBadge({ kind }: { kind: SourceKind }) {
  const s = sourceInfo[kind]
  return (
    <span className={`badge src-${kind}`} title={s.title}>
      <i aria-hidden="true" />
      {s.label}
    </span>
  )
}

export function Chip({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
  count?: number
}) {
  return (
    <button type="button" className={`chip${active ? ' on' : ''}`} aria-pressed={active} onClick={onClick}>
      {children}
      {count !== undefined && <span className="chip-n">{count}</span>}
    </button>
  )
}

export function SearchBox({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  label: string
}) {
  return (
    <label className="search">
      <span className="sr-only">{label}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        spellCheck={false}
      />
    </label>
  )
}

export function Progress({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0
  return (
    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
      <div style={{ width: `${pct}%` }} />
    </div>
  )
}

export function PageHead({
  kicker,
  title,
  lead,
  children,
}: {
  kicker: string
  title: string
  lead: string
  children?: ReactNode
}) {
  return (
    <header className="page-head" data-reveal>
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
      {children}
    </header>
  )
}

export function Medal({ grade }: { grade: 'platino' | 'oro' | 'argento' | 'bronzo' }) {
  return (
    <svg className={`medal medal-${grade}`} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M14 6h20v12a10 10 0 0 1-20 0V6Z" />
      <path d="M14 9H7v3a7 7 0 0 0 7 7M34 9h7v3a7 7 0 0 1-7 7" fill="none" strokeWidth="2.4" />
      <path d="M24 28v8M16 42h16l-2-6H18l-2 6Z" />
    </svg>
  )
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="empty">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="28" r="14" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M8 46h48M14 53h36" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <p>{text}</p>
    </div>
  )
}

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
