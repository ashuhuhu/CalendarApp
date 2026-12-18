import { useState } from 'react'
import type { DateKey, LayerId, Photo } from '../../data/db'
import { addPhoto, deletePhoto, usePhotosForDay } from '../../data/photos'
import { usePhotoUrl } from '../../lib/usePhotoUrl'

export function PhotoStrip({ date, layer }: { date: DateKey; layer: LayerId }) {
  const photos = usePhotosForDay(date, layer)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const add = async (input: HTMLInputElement) => {
    const files = Array.from(input.files ?? [])
    if (!files.length) return
    setBusy(true)
    setError('')
    try {
      for (const f of files) await addPhoto(date, layer, f)
    } catch {
      setError("That photo couldn't be added. Try another one.")
    } finally {
      setBusy(false)
      input.value = ''
    }
  }

  return (
    <div className="block">
      <div className="photos">
        {photos?.map((p) => (
          <PhotoThumb key={p.id} photo={p} />
        ))}
        <label className={'addphoto' + (busy ? ' busy' : '')}>
          <input type="file" accept="image/*" multiple onChange={(e) => add(e.target)} />
          <span>{busy ? 'Adding…' : '+ Photo'}</span>
        </label>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  )
}

function PhotoThumb({ photo }: { photo: Photo }) {
  const url = usePhotoUrl(photo.blob)
  return (
    <div className="thumb" style={{ rotate: `${photo.rotation}deg` }}>
      {url && <img src={url} alt="" />}
      <button className="x" aria-label="Remove photo" onClick={() => deletePhoto(photo.id)}>
        ×
      </button>
    </div>
  )
}
