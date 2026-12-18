import { useEffect, useRef, useState } from 'react'
import { format } from 'date-fns'
import { useLiveQuery } from 'dexie-react-hooks'
import imageCompression from 'browser-image-compression'
import { db, uid, type Entry, type Layer, type Meals, type Photo } from '../db'
import { parseYmd } from '../dates'
import { useUI } from '../store'
import { usePhotoUrl } from '../usePhotoUrl'
import Sheet from './Sheet'

export const TINTS = ['#ece3d6', '#d9c3a5', '#cfcac6', '#eedb9f', '#f2d0d3', '#d3dfcc', '#cfd8ea']

export default function DaySheet({ date }: { date: string }) {
  const layer = useUI((s) => s.layer)
  const close = () => useUI.getState().setOpenDay(null)
  const d = parseYmd(date)

  return (
    <Sheet onClose={close} label={format(d, 'EEEE d MMMM')}>
      <div className="sheet-head">
        <div>
          <div className="sheet-kicker">{format(d, 'EEEE')}</div>
          <h3 className="sheet-title">{format(d, 'd MMMM')}</h3>
        </div>
        <span className="layer-pill">{layer === 'calendar' ? 'Calendar' : 'Food'}</span>
      </div>
      <TintPicker date={date} layer={layer} />
      {layer === 'calendar' ? <Entries date={date} /> : <MealsForm date={date} />}
      <Photos date={date} layer={layer} />
    </Sheet>
  )
}

function TintPicker({ date, layer }: { date: string; layer: Layer }) {
  const key = `${date}:${layer}`
  const style = useLiveQuery(() => db.dayStyles.get(key), [key])
  const current = style?.tint ?? null
  const pick = (tint: string | null) => db.dayStyles.put({ key, date, layer, tint })
  return (
    <div className="tints" role="radiogroup" aria-label="Day colour">
      <button
        role="radio"
        aria-checked={current === null}
        className={'tint none' + (current === null ? ' on' : '')}
        aria-label="No colour"
        onClick={() => pick(null)}
      />
      {TINTS.map((t) => (
        <button
          key={t}
          role="radio"
          aria-checked={current === t}
          className={'tint' + (current === t ? ' on' : '')}
          style={{ background: t }}
          aria-label={`Colour ${t}`}
          onClick={() => pick(t)}
        />
      ))}
    </div>
  )
}

function Entries({ date }: { date: string }) {
  const entries = useLiveQuery(() => db.entries.where('date').equals(date).sortBy('createdAt'), [date])
  const [text, setText] = useState('')
  const [kind, setKind] = useState<Entry['kind']>(() => (date >= format(new Date(), 'yyyy-MM-dd') ? 'plan' : 'memory'))

  const add = (e: React.FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    db.entries.add({ id: uid(), date, kind, text: t, done: false, createdAt: Date.now() })
    setText('')
  }

  return (
    <div className="block">
      <ul className="entries">
        {entries?.map((en) => (
          <li key={en.id} className={'entry ' + en.kind + (en.done ? ' done' : '')}>
            {en.kind === 'plan' ? (
              <button
                className="check"
                aria-label={en.done ? 'Mark not done' : 'Mark done'}
                aria-pressed={en.done}
                onClick={() => db.entries.update(en.id, { done: !en.done })}
              />
            ) : (
              <span className="heart" aria-hidden="true">♡</span>
            )}
            <span className="entry-text">{en.text}</span>
            <button className="x" aria-label="Delete" onClick={() => db.entries.delete(en.id)}>
              ×
            </button>
          </li>
        ))}
        {entries?.length === 0 && <li className="hint">Nothing here yet. Add a plan, or something that happened.</li>}
      </ul>
      <form className="add" onSubmit={add}>
        <div className="seg" role="radiogroup" aria-label="Entry type">
          <button type="button" className={kind === 'plan' ? 'on' : ''} onClick={() => setKind('plan')}>
            Plan
          </button>
          <button type="button" className={kind === 'memory' ? 'on' : ''} onClick={() => setKind('memory')}>
            Happened
          </button>
        </div>
        <div className="add-row">
          <input
            id="entry-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={kind === 'plan' ? 'Something to do…' : 'Something that happened…'}
            enterKeyHint="done"
          />
          <button className="addbtn" type="submit" disabled={!text.trim()}>
            Add
          </button>
        </div>
      </form>
    </div>
  )
}

const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'] as const
const blankMeals = (date: string): Meals => ({ date, breakfast: '', lunch: '', dinner: '', snacks: '', water: 0 })

function MealsForm({ date }: { date: string }) {
  const stored = useLiveQuery(() => db.meals.get(date).then((m) => m ?? null), [date])
  const [meals, setMeals] = useState<Meals | null>(null)
  const timer = useRef<number>(undefined)

  useEffect(() => {
    if (stored !== undefined && meals === null) setMeals(stored ?? blankMeals(date))
  }, [stored])

  const change = (patch: Partial<Meals>) => {
    const next = { ...(meals ?? blankMeals(date)), ...patch }
    setMeals(next)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => db.meals.put(next), 300)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  if (!meals) return <div className="block" />
  return (
    <div className="block meals">
      {MEALS.map((m) => (
        <label key={m} className="meal">
          <span className="meal-name">{m[0].toUpperCase() + m.slice(1)}</span>
          <textarea
            id={`meal-${m}`}
            rows={2}
            value={meals[m]}
            placeholder={m === 'snacks' ? 'Anything in between' : 'What did you have?'}
            onChange={(e) => change({ [m]: e.target.value })}
            onBlur={() => db.meals.put({ ...meals })}
          />
        </label>
      ))}
      <div className="water-row">
        <span className="meal-name">Water</span>
        <div className="glasses">
          {Array.from({ length: 8 }, (_, i) => (
            <button
              key={i}
              className={'glass' + (i < meals.water ? ' full' : '')}
              aria-label={`${i + 1} glasses`}
              onClick={() => change({ water: meals.water === i + 1 ? i : i + 1 })}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function Photos({ date, layer }: { date: string; layer: Layer }) {
  const photos = useLiveQuery(() => db.photos.where('[date+layer]').equals([date, layer]).sortBy('createdAt'), [date, layer])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const add = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    setError('')
    try {
      for (const f of Array.from(files)) {
        const blob = await imageCompression(f, { maxWidthOrHeight: 1200, maxSizeMB: 0.35, useWebWorker: false })
        await db.photos.add({
          id: uid(),
          date,
          layer,
          blob,
          rotation: Math.round((Math.random() * 10 - 5) * 10) / 10,
          createdAt: Date.now(),
        })
      }
    } catch {
      setError("That photo couldn't be added. Try another one.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="block">
      <div className="photos">
        {photos?.map((p) => <PhotoThumb key={p.id} photo={p} />)}
        <label className={'addphoto' + (busy ? ' busy' : '')}>
          <input type="file" accept="image/*" multiple onChange={(e) => add(e.target.files).then(() => (e.target.value = ''))} />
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
      <button className="x" aria-label="Remove photo" onClick={() => db.photos.delete(photo.id)}>
        ×
      </button>
    </div>
  )
}
