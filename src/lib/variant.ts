import { useSyncExternalStore } from 'react'

/** The prototype versions of the agent scope flow. The review toolbar switches between them. */
export const variants = [
  { value: 'steps', label: 'A · Steps' },
  { value: 'single', label: 'B · One screen' },
] as const
export type Variant = (typeof variants)[number]['value']

const KEY = 'ro-variant'
const EVENT = 'ro-variant'

export function getVariant(): Variant {
  const saved = sessionStorage.getItem(KEY)
  return variants.find((v) => v.value === saved)?.value ?? variants[0].value
}

export function setVariant(value: Variant) {
  sessionStorage.setItem(KEY, value)
  window.dispatchEvent(new Event(EVENT))
}

let switcherShown = false
/** Whether the review toolbar should offer the version switcher: only while the agent scope dialog is open. */
export const isSwitcherShown = () => switcherShown
export function showSwitcher(shown: boolean) {
  switcherShown = shown
  window.dispatchEvent(new Event(EVENT))
}

export function useVariant() {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener(EVENT, onChange)
      return () => window.removeEventListener(EVENT, onChange)
    },
    getVariant,
  )
}

/** Whether the review toolbar is on (?review=1). */
export const reviewActive = () => sessionStorage.getItem('ro-on') === '1'
