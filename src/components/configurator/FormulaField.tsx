import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  currentIdentifier,
  filterCatalog,
  type CatalogItem,
} from '../../math/catalog'
import { FunctionPicker } from './FunctionPicker'
import styles from './FormulaField.module.css'

type FormulaFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  placeholder?: string
}

export function FormulaField({
  label,
  value,
  onChange,
  error,
  placeholder,
}: FormulaFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const [pendingCursor, setPendingCursor] = useState<number | null>(null)
  const [query, setQuery] = useState<string | null>(null)
  const [highlight, setHighlight] = useState(0)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [rowRect, setRowRect] = useState<DOMRect | null>(null)

  const suggestions = useMemo(() => {
    if (!query) return []
    return filterCatalog(query).slice(0, 8)
  }, [query])

  useEffect(() => {
    if (pendingCursor === null || !inputRef.current) return
    inputRef.current.focus()
    inputRef.current.setSelectionRange(pendingCursor, pendingCursor)
    setPendingCursor(null)
  }, [pendingCursor, value])

  useLayoutEffect(() => {
    if (!query || !rowRef.current) return
    const update = () => setRowRect(rowRef.current!.getBoundingClientRect())
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [query])

  function applyItem(item: CatalogItem, replaceStart?: number) {
    const el = inputRef.current
    const cursor = el?.selectionStart ?? value.length
    const start = replaceStart ?? cursor
    const prefix = value.slice(0, start)
    const suffix = value.slice(cursor)
    const next = prefix + item.snippet + suffix
    onChange(next)
    setPendingCursor(prefix.length + item.cursorOffset)
    setQuery(null)
    setPickerOpen(false)
  }

  function handleInsert(item: CatalogItem) {
    applyItem(item)
  }

  function updateTypeahead(nextValue: string, cursor: number) {
    const ident = currentIdentifier(nextValue, cursor)
    if (ident && ident.text.length >= 1) {
      setQuery(ident.text)
      setHighlight(0)
    } else {
      setQuery(null)
    }
  }

  return (
    <div className={styles.wrap}>
      <span className={styles.label}>{label}</span>
      <div ref={rowRef} className={`${styles.row} ${error ? styles.invalid : ''}`}>
        <input
          ref={inputRef}
          className={styles.input}
          value={value}
          placeholder={placeholder}
          spellCheck={false}
          autoComplete="off"
          onChange={(event) => {
            const next = event.target.value
            onChange(next)
            updateTypeahead(next, event.target.selectionStart ?? next.length)
          }}
          onKeyDown={(event) => {
            if (!query || suggestions.length === 0) return
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setHighlight((i) => (i + 1) % suggestions.length)
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              setHighlight((i) => (i - 1 + suggestions.length) % suggestions.length)
            } else if (event.key === 'Enter' || event.key === 'Tab') {
              event.preventDefault()
              const ident = currentIdentifier(value, inputRef.current?.selectionStart ?? value.length)
              applyItem(suggestions[highlight], ident?.start)
            } else if (event.key === 'Escape') {
              setQuery(null)
            }
          }}
          onBlur={() => {
            window.setTimeout(() => setQuery(null), 120)
          }}
        />
        <FunctionPicker
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          onSelect={handleInsert}
        />
        {query && !pickerOpen && suggestions.length > 0 && rowRect &&
          createPortal(
            <ul
              className={styles.typeahead}
              role="listbox"
              style={{
                top: rowRect.bottom + 4,
                left: rowRect.left,
                width: rowRect.width,
              }}
            >
              {suggestions.map((item, index) => (
                <li key={item.name}>
                  <button
                    type="button"
                    className={`${styles.suggestion} ${index === highlight ? styles.active : ''}`}
                    onMouseDown={(event) => {
                      event.preventDefault()
                      const ident = currentIdentifier(
                        value,
                        inputRef.current?.selectionStart ?? value.length,
                      )
                      applyItem(item, ident?.start)
                    }}
                  >
                    <code>{item.snippet}</code>
                    <span>{item.description}</span>
                  </button>
                </li>
              ))}
            </ul>,
            document.body,
          )}
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  )
}
