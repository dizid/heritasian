import { inject } from 'vue'
import type { InjectionKey } from 'vue'
import type { Hotel } from '../types/index'

/**
 * Data the prerender embeds in each page, so the first client render shows the
 * same content as the static HTML instead of a loading state.
 */
export interface PageState {
  path: string
  hotels?: Hotel[]
  hotel?: Hotel | null
}

export const PAGE_STATE: InjectionKey<PageState> = Symbol('pageState')
export const PAGE_STATE_ID = 'page-state'

export function usePageState(): PageState | undefined {
  return inject(PAGE_STATE, undefined)
}

// Lists only print the description of the first (featured) hotel; leave the
// other long texts out to keep the HTML small. The API refresh restores them.
function slimHotels(hotels: Hotel[]): Hotel[] {
  return hotels.map((hotel, i) => (i === 0 ? hotel : { ...hotel, description: '', highlights: [] }))
}

/** JSON for a <script> tag: "<" is escaped so content can't close the tag. */
export function serializePageState(state: PageState): string {
  const slim = state.hotels ? { ...state, hotels: slimHotels(state.hotels) } : state
  return JSON.stringify(slim).replace(/</g, '\\u003c')
}

/** Run a background refresh once the page has loaded and the browser is idle. */
export function whenIdle(task: () => void): void {
  const schedule = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(task, { timeout: 3000 })
    else setTimeout(task, 1)
  }
  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true })
}
