import { useCallback, useEffect, useRef, useState } from 'react'
import { CHANGE_EVENT } from '@/services/api'
import { errMsg } from '@/services/errors'

/** Ambil data dari service. Otomatis ambil ulang saat data "server" berubah. */
export function useAsync<T>(fn: () => Promise<T> | T, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const fnRef = useRef(fn)
  fnRef.current = fn
  const alive = useRef(true)

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const r = await fnRef.current()
      if (!alive.current) return
      setData(r)
      setError(null)
    } catch (e) {
      if (alive.current) setError(errMsg(e))
    } finally {
      if (alive.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    alive.current = true
    void load()
    const on = () => void load(true)
    window.addEventListener(CHANGE_EVENT, on)
    return () => {
      alive.current = false
      window.removeEventListener(CHANGE_EVENT, on)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, error, loading, reload: () => load(), setData }
}
