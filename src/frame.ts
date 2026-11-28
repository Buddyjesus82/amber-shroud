/**
 * Keep the app shell inside the pixels the player can actually see.
 *
 * Android Chrome (and some iOS toolbar states) will report 100dvh / 100vh
 * as the large viewport, taller than the visible area once the URL bar or
 * the bottom toolbar is showing. The shell is overflow:hidden, so the Do
 * box is clipped with no way to scroll to it.
 *
 * visualViewport.height is the visible rectangle. --frame-h follows it.
 */
export function bindFrameSize(): void {
  const root = document.documentElement
  const sync = () => {
    const vv = window.visualViewport
    const height = vv?.height ?? window.innerHeight
    const top = vv?.offsetTop ?? 0
    const left = vv?.offsetLeft ?? 0
    root.style.setProperty('--frame-h', `${height}px`)
    root.style.setProperty('--frame-top', `${top}px`)
    root.style.setProperty('--frame-left', `${left}px`)
  }
  sync()
  window.visualViewport?.addEventListener('resize', sync)
  window.visualViewport?.addEventListener('scroll', sync)
  window.addEventListener('resize', sync)
  window.addEventListener('orientationchange', sync)
}
