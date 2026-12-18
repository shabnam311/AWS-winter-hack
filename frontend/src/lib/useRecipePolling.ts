import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { getRecipe } from '../api/client'
import type { Recipe } from '../types'

const BASE_POLL_MS = 3000
const MAX_BACKOFF_MS = 24000

export interface UseRecipeResult {
  recipe: Recipe | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

export function useRecipePolling(id: string | undefined): UseRecipeResult {
  const location = useLocation()
  const requestKey = `${id ?? ''}:${location.search}`

  const [state, setState] = useState<{
    key: string
    recipe: Recipe | null
    error: string | null
  }>({
    key: '',
    recipe: null,
    error: null,
  })

  const retryDelayRef = useRef<number>(BASE_POLL_MS)
  const timerRef = useRef<number | null>(null)
  const activeKeyRef = useRef<string>(requestKey)

  const clearScheduled = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const runFetch = useCallback(
    async (targetId: string | undefined, targetKey: string, scheduleNext: boolean) => {
      const execute = async () => {
        if (!targetId) {
          setState({ key: targetKey, recipe: null, error: 'Missing recipe id.' })
          return
        }

        try {
          const data = await getRecipe(targetId)
          if (activeKeyRef.current !== targetKey) return
          setState({ key: targetKey, recipe: data, error: null })
          retryDelayRef.current = BASE_POLL_MS

          if (scheduleNext && data.status !== 'READY' && data.status !== 'FAILED') {
            clearScheduled()
            timerRef.current = window.setTimeout(() => {
              void execute()
            }, BASE_POLL_MS)
          }
        } catch (err) {
          if (activeKeyRef.current !== targetKey) return
          const message =
            err instanceof Error ? err.message : 'Unable to load this recipe right now.'
          setState((prev) => ({
            key: targetKey,
            recipe: prev.key === targetKey ? prev.recipe : null,
            error: message,
          }))

          if (scheduleNext) {
            const delay = retryDelayRef.current
            retryDelayRef.current = Math.min(delay * 2, MAX_BACKOFF_MS)
            clearScheduled()
            timerRef.current = window.setTimeout(() => {
              void execute()
            }, delay)
          }
        }
      }

      await execute()
    },
    [clearScheduled],
  )

  const refresh = useCallback(async () => {
    clearScheduled()
    retryDelayRef.current = BASE_POLL_MS
    await runFetch(id, requestKey, true)
  }, [clearScheduled, id, requestKey, runFetch])

  useEffect(() => {
    activeKeyRef.current = requestKey
    retryDelayRef.current = BASE_POLL_MS
    void runFetch(id, requestKey, true)

    return () => {
      activeKeyRef.current = ''
      clearScheduled()
    }
  }, [id, requestKey, runFetch, clearScheduled])

  const loading = state.key !== requestKey
  return {
    recipe: loading ? null : state.recipe,
    loading,
    error: loading ? null : state.error,
    refresh,
  }
}
