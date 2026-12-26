import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { X } from '@phosphor-icons/react'

interface Props { label: string; color: string; title: ReactNode; onClose: () => void; children: ReactNode }

/** Everything in a sheet saves as it changes, so closing it is always safe. */
export function Sheet({ label, color, title, onClose, children }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  })
  return (
    <div className="backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label} style={{ '--c': color } as CSSProperties} onClick={e => e.stopPropagation()}>
        <div className="sheet-top">
          {title}
          <button aria-label="Close" onClick={onClose}><X weight="bold" size={24} /></button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}
