import { useEffect, useState } from 'react'

const cache = new WeakMap<Blob, string>()

/** An object URL for a stored photo, reused across renders. */
export function usePhotoUrl(blob: Blob | undefined) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    if (!blob) return setUrl(undefined)
    let u = cache.get(blob)
    if (!u) {
      u = URL.createObjectURL(blob)
      cache.set(blob, u)
    }
    setUrl(u)
  }, [blob])
  return url
}
