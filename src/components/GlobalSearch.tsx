import { useEffect, useMemo, useRef, useState } from 'react'
import { typeLabel } from '../content'
import { searchEntities } from '../lib/search'
import { useRouter } from '../router'

export function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { navigate } = useRouter()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const results = useMemo(() => searchEntities(q, 10), [q])

  useEffect(() => {
    if (open) {
      setQ('')
      setSel(0)
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  useEffect(() => setSel(0), [q])

  if (!open) return null

  const go = (path: string) => {
    onClose()
    navigate(path)
  }

  return (
    <div className="gs-back" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="gs" role="dialog" aria-modal="true" aria-label="Ricerca nel sito">
        <input
          ref={inputRef}
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cerca trofei, missioni, cheat, luoghi, wiki…"
          aria-label="Cerca"
          autoComplete="off"
          spellCheck={false}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose()
            else if (e.key === 'ArrowDown') {
              e.preventDefault()
              setSel((s) => Math.min(results.length - 1, s + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setSel((s) => Math.max(0, s - 1))
            } else if (e.key === 'Enter') {
              if (results[sel]) go(results[sel].path)
              else if (q.trim()) go(`/cerca?q=${encodeURIComponent(q.trim())}`)
            }
          }}
        />
        <ul role="listbox" aria-label="Risultati">
          {results.map((r, i) => (
            <li key={r.path} role="option" aria-selected={i === sel}>
              <button type="button" className={i === sel ? 'on' : ''} onMouseEnter={() => setSel(i)} onClick={() => go(r.path)}>
                <span className="tag">{typeLabel[r.type]}</span>
                <b>{r.title}</b>
                <small>{r.hint}</small>
              </button>
            </li>
          ))}
          {q && results.length === 0 && <li className="gs-empty">Nessun risultato.</li>}
        </ul>
        <p className="gs-foot">
          <kbd>↑</kbd> <kbd>↓</kbd> per scegliere · <kbd>Invio</kbd> per aprire · <kbd>Esc</kbd> per chiudere
        </p>
      </div>
    </div>
  )
}
