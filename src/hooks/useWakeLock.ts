import { useCallback, useEffect, useRef, useState } from 'react'

interface Sentinel {
  release: () => Promise<void>
  addEventListener: (t: 'release', f: () => void) => void
}

export function useWakeLock() {
  const [active, setActive] = useState(false)
  const ref = useRef<Sentinel | null>(null)
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator

  const request = useCallback(async () => {
    try {
      const wl = (navigator as unknown as { wakeLock: { request: (t: 'screen') => Promise<Sentinel> } }).wakeLock
      const s = await wl.request('screen')
      s.addEventListener('release', () => setActive(false))
      ref.current = s
      setActive(true)
    } catch {
      setActive(false)
    }
  }, [])

  const release = useCallback(async () => {
    await ref.current?.release()
    ref.current = null
    setActive(false)
  }, [])

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible' && active && !ref.current) void request()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      void ref.current?.release()
    }
  }, [active, request])

  return { supported, active, toggle: () => (active ? release() : request()) }
}
