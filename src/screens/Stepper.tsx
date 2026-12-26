import { Minus, Plus } from '@phosphor-icons/react'

interface Props { label: string; text: string; unit: string; step: (n: number) => void }

export function Stepper({ label, text, unit, step }: Props) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button aria-label={`Less ${label}`} onClick={() => step(-1)}><Minus weight="bold" size={22} /></button>
      <span aria-live="polite"><b>{text}</b>{unit}</span>
      <button aria-label={`More ${label}`} onClick={() => step(1)}><Plus weight="bold" size={22} /></button>
    </div>
  )
}
