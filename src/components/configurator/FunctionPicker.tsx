import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { filterCatalog, getCatalog, type CatalogItem } from '../../math/catalog'
import styles from './FunctionPicker.module.css'

type FunctionPickerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (item: CatalogItem) => void
}

export function FunctionPicker({ open, onOpenChange, onSelect }: FunctionPickerProps) {
  const [search, setSearch] = useState('')
  const wrapRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const catalog = useMemo(() => getCatalog(), [])
  const filtered = useMemo(() => {
    if (!search.trim()) return null
    return filterCatalog(search)
  }, [search])

  useLayoutEffect(() => {
    if (!open || !wrapRef.current) return
    const update = () => setRect(wrapRef.current!.getBoundingClientRect())
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (wrapRef.current?.contains(target) || panelRef.current?.contains(target)) return
      onOpenChange(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open, onOpenChange])

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        title="Függvények"
        onClick={() => onOpenChange(!open)}
      >
        ƒ
      </button>
      {open && rect &&
        createPortal(
          <div
            ref={panelRef}
            className={styles.panel}
            style={{
              top: rect.bottom + 4,
              right: window.innerWidth - rect.right,
            }}
          >
            <input
              className={styles.search}
              value={search}
              autoFocus
              placeholder="Keresés (sin, sqrt, pi…)"
              onChange={(event) => setSearch(event.target.value)}
            />
            <div className={styles.list}>
              {filtered ? (
                <ul>
                  {filtered.map((item) => (
                    <PickerRow key={item.name} item={item} onSelect={onSelect} />
                  ))}
                  {filtered.length === 0 && (
                    <li className={styles.empty}>Nincs találat</li>
                  )}
                </ul>
              ) : (
                catalog.map((category) => (
                  <section key={category.id}>
                    <h4>{category.label}</h4>
                    <ul>
                      {category.items.map((item) => (
                        <PickerRow key={item.name} item={item} onSelect={onSelect} />
                      ))}
                    </ul>
                  </section>
                ))
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}

function PickerRow({
  item,
  onSelect,
}: {
  item: CatalogItem
  onSelect: (item: CatalogItem) => void
}) {
  return (
    <li>
      <button type="button" className={styles.item} onClick={() => onSelect(item)}>
        <code>{item.snippet}</code>
        <span>{item.description}</span>
      </button>
    </li>
  )
}
