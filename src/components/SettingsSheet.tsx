import { useState } from 'react'
import { exportBackup, importBackup } from '../db'
import { today } from '../dates'
import Sheet from './Sheet'

export default function SettingsSheet({ onClose }: { onClose: () => void }) {
  const [status, setStatus] = useState('')
  const installed = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone

  const backup = async () => {
    setStatus('Preparing backup…')
    try {
      const json = await exportBackup()
      const file = new File([json], `calendar-backup-${today()}.json`, { type: 'application/json' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Calendar backup' })
      } else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(file)
        a.download = file.name
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 5000)
      }
      setStatus('Backup ready. Save it to Files or iCloud Drive.')
    } catch (e) {
      setStatus(e instanceof Error && e.name === 'AbortError' ? '' : "The backup couldn't be made.")
    }
  }

  const restore = async (files: FileList | null) => {
    const f = files?.[0]
    if (!f) return
    try {
      await importBackup(await f.text())
      setStatus('Backup restored.')
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "That file couldn't be read.")
    }
  }

  return (
    <Sheet onClose={onClose} label="Settings">
      <h3 className="sheet-title">Your data</h3>
      <p className="note">
        Everything is saved on this phone only.
        {!installed && ' Add the app to your Home Screen (Share → Add to Home Screen) so iPhone keeps your data safe.'}
      </p>
      <div className="stack">
        <button className="wide" onClick={backup}>
          Back up everything
        </button>
        <label className="wide secondary">
          <input type="file" accept="application/json,.json" onChange={(e) => restore(e.target.files)} />
          Restore from a backup
        </label>
      </div>
      {status && <p className="note" role="status">{status}</p>}
    </Sheet>
  )
}
