/**
 * iOS doesn't shrink the page when the keyboard opens, so a sheet pinned to the bottom ends up behind it.
 * This keeps `--keyboard` (how much of the screen the keyboard covers) and `--viewport-top` (how far iOS has
 * scrolled the page to show the field) on the root element, so sheets fit exactly in the part still visible. It also keeps the focused field in view as the keyboard slides in.
 */
export function trackKeyboardInset() {
  const vv = window.visualViewport
  if (!vv) return
  const root = document.documentElement
  const update = () => {
    const covered = Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
    root.style.setProperty('--keyboard', `${Math.round(covered)}px`)
    root.style.setProperty('--viewport-top', `${Math.round(vv.offsetTop)}px`)
    root.classList.toggle('keyboard-open', covered > 80)
    if (covered > 80) (document.activeElement as HTMLElement | null)?.scrollIntoView?.({ block: 'nearest' })
  }
  vv.addEventListener('resize', update)
  vv.addEventListener('scroll', update)
  update()
}
