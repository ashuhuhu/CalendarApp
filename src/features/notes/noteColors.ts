/** Colours a note can be given. `undefined` means the theme's own note colour. */
export const NOTE_COLORS = [
  { label: 'Peach', value: '#c7845a' },
  { label: 'Honey', value: '#b8963f' },
  { label: 'Sage', value: '#6f8a66' },
  { label: 'Sky', value: '#5f86a8' },
  { label: 'Lilac', value: '#8a74a8' },
  { label: 'Slate', value: '#5c6470' },
] as const

const LAST_COLOR_KEY = 'lastNoteColor'

/** The colour the last new note was given, so the next one starts the same. */
export const lastNoteColor = (): string | undefined => localStorage.getItem(LAST_COLOR_KEY) ?? undefined

export const rememberNoteColor = (color: string | undefined) =>
  color ? localStorage.setItem(LAST_COLOR_KEY, color) : localStorage.removeItem(LAST_COLOR_KEY)
