import { useEffect, useRef } from 'react'
import { useApp } from '../context/AppContext'
import { useSettings } from '../context/SettingsContext'
import { exportLibrary } from '../utils/transfer'
import { offerHubBackup, scheduleHubSync } from './hub-client'
import { HUB_APP_ID, hubSummary } from './summary'

/** Keeps the Personal Hub summary up to date. If the hub isn't there, nothing happens. */
export function useHubSync() {
  const { ready, projects, ideas } = useApp()
  const { settings } = useSettings()
  const latest = useRef({ ready, projects, ideas, settings })
  latest.current = { ready, projects, ideas, settings }

  useEffect(() => {
    if (ready) scheduleHubSync(() => hubSummary(projects, ideas))
  }, [ready, projects, ideas])

  useEffect(
    () =>
      offerHubBackup(HUB_APP_ID, () => {
        const { ready, projects, ideas, settings } = latest.current
        if (ready) void exportLibrary({ version: 2, projects, ideas }, settings)
      }),
    [],
  )
}
