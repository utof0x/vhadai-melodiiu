import { useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import type { BidSong, RoundPlayer } from '../types'
import { ALL_SLOTS } from '../types'
import { buzzerRoom } from '../buzzer'
import { playDing, playWrong } from '../sfx'
import KeyHints from './KeyHints'
import PlayerPlate from './PlayerPlate'

// ready: the clue is up, the pianist hasn't started
// playing: the pianist plays; only the tied players' phones work
// buzzed: one of them answers
// revealed: the song is on screen, with who won it (or nobody)
type Stage = 'ready' | 'playing' | 'buzzed' | 'revealed'

interface Props {
  tiebreak: BidSong
  players: RoundPlayer[] // the tied players
  scores: number[]
  onDone: (winnerIndex: number | null) => void
  onCancel: () => void // back to the standings before the song is played
}

const HINTS: Record<Stage, [string, string][]> = {
  ready: [['Space', 'піаніст грає'], ['Esc', 'назад до підсумків']],
  playing: [], // depends on how many are tied, built where it is rendered
  buzzed: [['Enter', 'правильно'], ['Backspace', 'неправильно'], ['Esc', 'скасувати']],
  revealed: [['Space', 'до підсумків']],
}

// after round 2, one live song settles a tie: the first to guess it goes to the final
export default function TieBreak({ tiebreak, players, scores, onDone, onCancel }: Props) {
  const [stage, setStage] = useState<Stage>('ready')
  const [buzzer, setBuzzer] = useState<number | null>(null) // position in `players`
  const [lockedOut, setLockedOut] = useState<number[]>([])
  const [winner, setWinner] = useState<number | null>(null)
  const phones = useSyncExternalStore(buzzerRoom.subscribe, buzzerRoom.getSnapshot).phones

  function buzz(pos: number) {
    if (stage !== 'playing' || pos >= players.length || lockedOut.includes(pos)) return
    setBuzzer(pos)
    setStage('buzzed')
  }

  function reveal(winnerPos: number | null) {
    setWinner(winnerPos)
    setBuzzer(null)
    setStage('revealed')
  }

  function judge(correct: boolean) {
    if (stage !== 'buzzed' || buzzer === null) return
    if (correct) {
      playDing()
      reveal(buzzer)
      return
    }
    playWrong()
    const nextLocked = [...lockedOut, buzzer]
    setLockedOut(nextLocked)
    if (nextLocked.length >= players.length) {
      reveal(null)
      return
    }
    // the pianist plays on for the others
    setBuzzer(null)
    setStage('playing')
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.repeat) return
    const isForward = e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight'
    const digit = e.key >= '1' && e.key <= '9' ? Number(e.key) - 1 : null
    if (isForward || e.code === 'Backspace') e.preventDefault()

    if (stage === 'ready') {
      if (isForward) setStage('playing')
      else if (e.code === 'Escape' || e.code === 'ArrowLeft') onCancel()
    } else if (stage === 'playing') {
      if (digit !== null) buzz(digit)
      else if (e.code === 'Space') reveal(null)
    } else if (stage === 'buzzed') {
      if (e.code === 'Enter') judge(true)
      else if (e.code === 'Backspace') judge(false)
      else if (e.code === 'Escape') {
        setBuzzer(null)
        setStage('playing')
      }
    } else if (stage === 'revealed') {
      if (isForward) onDone(winner === null ? null : players[winner].index)
    }
  })

  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKey(e)
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const onPhoneBuzz = useEffectEvent((playerIndex: number) => {
    const pos = players.findIndex((p) => p.index === playerIndex)
    if (pos >= 0) buzz(pos)
  })

  useEffect(() => buzzerRoom.onBuzz((playerIndex) => onPhoneBuzz(playerIndex)), [])

  // only the tied players can buzz, minus whoever already missed
  useEffect(() => {
    if (stage === 'playing') {
      const live = players.filter((_, pos) => !lockedOut.includes(pos)).map((p) => p.index)
      buzzerRoom.arm(ALL_SLOTS.filter((slot) => !live.includes(slot)))
    } else if (stage === 'buzzed' && buzzer !== null) buzzerRoom.showBuzzed(players[buzzer].index)
    else buzzerRoom.idle()
  }, [stage, lockedOut, buzzer, players])

  useEffect(() => () => buzzerRoom.idle(), [])

  return (
    <div className="screen round-screen">
      <div className="round-header">
        <span className="pill gold-pill">Тай-брейк</span>
        <span className="round-header-theme">Перший, хто вгадає, іде у фінал</span>
      </div>

      <div className="round-body">
        <div className="bid-stage">
          {stage === 'revealed' ? (
            <motion.div
              className="song-answer"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <span className="song-answer-name">{tiebreak.song.name}</span>
              <span className="song-answer-artist">{tiebreak.song.artist}</span>
              <span className="song-answer-result">
                {winner === null ? 'Ніхто не вгадав — ведучий обирає сам' : `У фінал іде ${players[winner].name}`}
              </span>
            </motion.div>
          ) : (
            <>
              <div className="clue-card neon-block">{tiebreak.clue}</div>
              <div className="song-stage-caption">
                {stage === 'ready' && <span className="song-stage-note">Піаніст готується</span>}
                {stage === 'playing' && <span className="song-stage-note">Грає піаніст · хто перший?</span>}
                {stage === 'buzzed' && buzzer !== null && (
                  <motion.span
                    className="song-stage-answering"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', bounce: 0.45, duration: 0.5 }}
                  >
                    Відповідає {players[buzzer].name}
                  </motion.span>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="scoreboard">
        {players.map((p, pos) => (
          <PlayerPlate
            key={p.index}
            name={p.name}
            score={scores[p.index]}
            hotkey={String(pos + 1)}
            phone={phones[p.index]}
            state={buzzer === pos || winner === pos ? 'active' : lockedOut.includes(pos) ? 'locked' : 'idle'}
            onClick={stage === 'playing' && !lockedOut.includes(pos) ? () => buzz(pos) : undefined}
          />
        ))}
      </div>

      <KeyHints
        hints={
          stage === 'playing'
            ? [[`1–${players.length}`, 'хто натиснув (або кнопка на телефоні)'], ['Space', 'ніхто не вгадав']]
            : HINTS[stage]
        }
      />
    </div>
  )
}
