// Player hotkeys: 1–9 for the first nine, 0 for the tenth.

export function hotkeyFor(pos: number) {
  return String((pos + 1) % 10)
}

// position behind a pressed key, or null when it isn't a digit
export function hotkeyPos(key: string) {
  if (!/^\d$/.test(key)) return null
  return key === '0' ? 9 : Number(key) - 1
}

export function hotkeyRange(count: number) {
  return count === 10 ? '1–9, 0' : `1–${count}`
}
