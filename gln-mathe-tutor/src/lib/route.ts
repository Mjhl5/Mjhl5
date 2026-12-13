import { useEffect, useState } from 'react'

// Plain hash routes (#start, #modul-m3, #aufgabe-ila-2 …) – work on any static host.
export function useHash(): string {
  const [h, setH] = useState(() => location.hash.slice(1))
  useEffect(() => {
    const f = () => setH(location.hash.slice(1))
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return h || 'start'
}

export function go(name: string) {
  if (location.hash.slice(1) !== name) location.hash = name
  else window.scrollTo({ top: 0 })
}
