import { useSyncExternalStore } from 'react'

// whether the in-game QR panel is up; Q toggles it, and so does its button in the hint bar
let open = false
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setGameQrOpen(next: boolean) {
  if (next === open) return
  open = next
  for (const listener of listeners) listener()
}

export function toggleGameQr() {
  setGameQrOpen(!open)
}

export function useGameQrOpen() {
  return useSyncExternalStore(subscribe, () => open)
}
