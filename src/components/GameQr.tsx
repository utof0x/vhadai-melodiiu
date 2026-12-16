import { useEffect, useSyncExternalStore } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { RoundPlayer } from '../types'
import { buzzerRoom } from '../buzzer'
import { setGameQrOpen, toggleGameQr, useGameQrOpen } from '../gameQr'
import { RoomQrCard } from './RoomQr'

interface Props {
  players: RoundPlayer[] // who is still in the game, so the host sees whose phone is missing
}

// once the game is on, Q brings up the QR so a dropped phone can rejoin; while it is up
// the round underneath takes no keys
export default function GameQr({ players }: Props) {
  const open = useGameQrOpen()
  const room = useSyncExternalStore(buzzerRoom.subscribe, buzzerRoom.getSnapshot)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.code === 'KeyQ') {
        e.preventDefault()
        e.stopImmediatePropagation()
        if (!e.repeat) toggleGameQr()
      } else if (open) {
        // capture phase: the round's own listeners never see the key
        e.stopImmediatePropagation()
        if (e.code === 'Escape') setGameQrOpen(false)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open])

  // leaving the game closes it, so it doesn't greet the next one
  useEffect(() => () => setGameQrOpen(false), [])

  const connected = room.phones.filter(Boolean).length

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="game-qr"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="game-qr-panel neon-block"
            initial={{ scale: 0.94, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 10 }}
            transition={{ duration: 0.18 }}
          >
            {room.status === 'open' && room.code ? (
              <div className="game-qr-code">
                <RoomQrCard code={room.code} connected={connected} total={room.phones.length} />
              </div>
            ) : (
              <span className="setup-room-note">
                {room.status === 'connecting'
                  ? 'Готуємо кімнату для телефонів…'
                  : 'Телефони не підключаються, ведучий натискає номери гравців на клавіатурі'}
              </span>
            )}
            <ul className="game-qr-players">
              {players.map((p) => (
                <li key={p.index} className={room.phones[p.index] ? 'on' : ''}>
                  <span className="game-qr-dot" />
                  {p.name}
                  <span className="game-qr-state">{room.phones[p.index] ? 'телефон є' : 'немає телефона'}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="pill game-qr-close"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setGameQrOpen(false)}
            >
              Закрити <kbd>Q</kbd>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
