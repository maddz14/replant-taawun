import { useEffect, useState, type ReactNode } from 'react'
import { CheckCircle2, Info, TriangleAlert } from 'lucide-react'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { getLocal, setLocal } from './ui'
import type { Command, Simulation, summary } from './cooperative'

export type Model = {
  s: Simulation
  q: ReturnType<typeof summary>
  run: (cmd: Command) => void
  next: (stage: number) => void
}
export function Note({
  title,
  children,
  kind = 'info',
}: {
  title: string
  children?: ReactNode
  kind?: 'ok' | 'warn' | 'info'
}) {
  const Icon = kind === 'ok' ? CheckCircle2 : kind === 'warn' ? TriangleAlert : Info
  return (
    <Alert role={kind === 'warn' ? 'alert' : 'status'} className={'msg ' + kind}>
      <Icon />
      <AlertTitle>{title}</AlertTitle>
      {children && <AlertDescription>{children}</AlertDescription>}
    </Alert>
  )
}
export function Tag({ children, gold = false }: { children: ReactNode; gold?: boolean }) {
  return <Badge variant={gold ? 'secondary' : 'default'}>{children}</Badge>
}
export function useStored<T>(key: string, initial: T) {
  const [value, set] = useState<T>(() => getLocal(key, initial))
  const [saved, save] = useState(true)
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === 'taawun-' + key) set(getLocal(key, initial))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [key, initial])
  function put(v: T) {
    set(v)
    save(setLocal(key, v))
  }
  return [value, put, saved] as const
}
export function Rows({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl>
      {items.map(([label, v]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
export function field(values: Record<string, string>, update: (changes: Record<string, string>) => void) {
  return (
    id: string,
    label: string,
    type = 'text',
    extra: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <label>
      {label}
      <input
        name={id}
        type={type}
        required
        maxLength={100}
        value={values[id] ?? ''}
        onChange={(e) => update({ [id]: e.target.value })}
        {...extra}
      />
    </label>
  )
}
export function top() {
  window.scrollTo(0, 0)
  document.getElementById('utama')?.focus({ preventScroll: true })
}
export function useOnline() {
  const [online, set] = useState(navigator.onLine)
  useEffect(() => {
    const check = () => set(navigator.onLine)
    window.addEventListener('online', check)
    window.addEventListener('offline', check)
    return () => {
      window.removeEventListener('online', check)
      window.removeEventListener('offline', check)
    }
  }, [])
  return online
}
