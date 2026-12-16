import { useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import type { RoundId, SongSetId } from '../types'
import { ALL_SLOTS, DEFAULT_PLAYER_NAMES, MIN_PLAYERS, ROUND_ORDER, ROUND_PLAYERS, ROUND_TITLES } from '../types'
import { BUZZER_URL, buzzerRoom } from '../buzzer'
import Logo from './Logo'
import RoomQr from './RoomQr'

const COUNT_OPTIONS = ALL_SLOTS.map((i) => i + 1).filter((n) => n >= MIN_PLAYERS)

const SONG_SET_LABELS: Record<SongSetId, string> = { real: 'Справжні', test: 'Тестові' }

interface Props {
  songSet: SongSetId
  onSongSet: (songSet: SongSetId) => void
  // `active` are the player slots still in the game when it starts at `round`
  onStart: (names: string[], round: RoundId, active: number[]) => void
}

export default function SetupScreen({ songSet, onSongSet, onStart }: Props) {
  // the names live in the buzzer room: a phone that joins fills in its own
  // slot, and the host can still type or fix any of them by hand
  const room = useSyncExternalStore(buzzerRoom.subscribe, buzzerRoom.getSnapshot)

  // recovery after a reload or a crash: jump straight to a later round with whoever was still in
  const [round, setRound] = useState<RoundId>('quiz')
  const [playing, setPlaying] = useState<boolean[]>(() => ALL_SLOTS.map(() => true))

  const count = room.names.length
  const connected = room.phones.filter(Boolean).length
  const slots = ALL_SLOTS.slice(0, count)
  const active = round === 'quiz' ? slots : slots.filter((i) => playing[i])
  const needed = round === 'quiz' ? count : ROUND_PLAYERS[round]
  const isValid = active.length === needed

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid) return
    const names = room.names.map((name, i) => name.trim() || DEFAULT_PLAYER_NAMES[i])
    onStart(names, round, active)
  }

  return (
    <div className="screen">
      <motion.form
        className="setup-wrap"
        onSubmit={submit}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <Logo size="small" />

        <div className="setup-room">
          {room.status === 'open' && (
            <>
              <span className="setup-room-code">{room.code}</span>
              <span className="setup-room-note">
                Кнопка на телефоні: <b>{BUZZER_URL}</b> → «Вгадай мелодію» → цей код
              </span>
            </>
          )}
          {room.status === 'connecting' && <span className="setup-room-note">Готуємо кімнату для телефонів…</span>}
          {room.status === 'failed' && (
            <span className="setup-room-note">Телефони недоступні — ведучий натискає номери гравців на клавіатурі</span>
          )}
        </div>

        <div className="setup-from">
          <span className="setup-label">Гравців</span>
          {COUNT_OPTIONS.map((n) => (
            <button
              key={n}
              type="button"
              className={`setup-from-option${n === count ? ' on' : ''}`}
              disabled={n < connected}
              title={n < connected ? `Уже підключено телефонів: ${connected}` : undefined}
              onClick={() => buzzerRoom.setSlotCount(n)}
            >
              {n}
            </button>
          ))}
        </div>

        <div
          className={`setup-inputs${count > 6 ? ' crowded' : ''}`}
          style={{ '--columns': Math.ceil(count / 2) } as React.CSSProperties}
        >
          {room.names.map((name, i) => (
            <label key={i} className="setup-field">
              <span className="setup-label">
                Гравець {i + 1}
                {room.phones[i] && <span className="setup-phone">телефон підключено</span>}
                {round !== 'quiz' && (
                  <button
                    type="button"
                    className={`setup-playing${playing[i] ? ' on' : ''}`}
                    onClick={() => setPlaying((prev) => prev.map((on, k) => (k === i ? !on : on)))}
                  >
                    {playing[i] ? 'у грі' : 'вибув'}
                  </button>
                )}
              </span>
              <input
                className={`setup-input neon-block${room.phones[i] ? ' has-phone' : ''}${
                  round !== 'quiz' && !playing[i] ? ' sitting-out' : ''
                }`}
                value={name}
                placeholder={DEFAULT_PLAYER_NAMES[i]}
                maxLength={20}
                autoFocus={i === 0}
                onChange={(e) => buzzerRoom.setName(i, e.target.value)}
              />
            </label>
          ))}
        </div>

        <div className="setup-from">
          <span className="setup-label">Почати з</span>
          {ROUND_ORDER.map((r) => (
            <button
              key={r}
              type="button"
              className={`setup-from-option${r === round ? ' on' : ''}`}
              onClick={() => setRound(r)}
            >
              {ROUND_TITLES[r].label}
            </button>
          ))}
        </div>

        <div className="setup-from">
          <span className="setup-label">Пісні</span>
          {(['real', 'test'] as const).map((id) => (
            <button
              key={id}
              type="button"
              className={`setup-from-option${id === songSet ? ' on' : ''}`}
              onClick={() => onSongSet(id)}
            >
              {SONG_SET_LABELS[id]}
            </button>
          ))}
        </div>

        <button type="submit" className="pill gold-pill setup-start" disabled={!isValid}>
          {isValid ? 'Почати гру' : `Позначте, хто у грі: ${needed} з ${count}`}
        </button>
      </motion.form>

      {room.status === 'open' && room.code && <RoomQr code={room.code} connected={connected} total={count} />}
    </div>
  )
}
