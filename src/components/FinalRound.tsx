import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { FinalResult, Song } from '../types'
import { ALL_SLOTS } from '../types'
import { FINAL_SECONDS } from '../data/songs'
import { buzzerRoom } from '../buzzer'
import { playDing, playWrong } from '../sfx'
import KeyHints from './KeyHints'

// ready: waiting for the host to start the clock
// playing: a melody is on and the clock runs
// stopped: the player stopped the melody to answer; clock and music are paused
// overtime: time ran out with one melody left; the finalist still gets one answer
// won / timeout: the final is over; a wrong answer only costs time
type Stage = 'ready' | 'playing' | 'stopped' | 'overtime' | FinalResult['outcome']

interface Props {
  songs: Song[]
  playerIndex: number // the finalist, whose phone works as the stop button
  onDone: (result: FinalResult) => void
  onBack: () => void
}

const HINTS: Record<Stage, [string, string][]> = {
  ready: [['Space', 'старт'], ['←', 'назад']],
  playing: [['Space', 'стоп — гравець відповідає (або кнопка на телефоні)'], ['→', 'пропустити'], ['клік на номер', 'обрати мелодію']],
  stopped: [['Enter', 'правильно'], ['Backspace', 'неправильно, грати далі'], ['→', 'пропустити'], ['Esc', 'грати далі']],
  overtime: [['Enter', 'правильно'], ['Backspace', 'неправильно']],
  won: [['Space', 'далі']],
  timeout: [['Space', 'показати пісні']],
}

const OUTCOME_TEXT: Record<FinalResult['outcome'], string> = {
  won: 'Усі мелодії вгадано!',
  timeout: 'Час вийшов',
}

const TOTAL_MS = FINAL_SECONDS * 1000
const WRONG_VOLUME = 0.3 // the miss sound, softer than in the other rounds
// with this few melodies left when time runs out, the finalist still gets to answer
const OVERTIME_LEFT = 1
const WAVE_BARS = [0.35, 0.7, 1, 0.55, 0.8]

export default function FinalRound({ songs, playerIndex, onDone, onBack }: Props) {
  const [stage, setStage] = useState<Stage>('ready')
  const [guessed, setGuessed] = useState<boolean[]>(() => songs.map(() => false))
  const [current, setCurrent] = useState(0)
  const [missed, setMissed] = useState(false) // the last answer was wrong; shown until the next stop
  const [revealed, setRevealed] = useState(false) // after a timeout the songs stay hidden until Space
  const [remainingMs, setRemainingMs] = useState(TOTAL_MS)
  const remainingRef = useRef(TOTAL_MS)
  // one element per melody, so a skipped one picks up where it left off when it comes round again
  const audiosRef = useRef<(HTMLAudioElement | null)[]>([])

  const isOver = stage === 'won' || stage === 'timeout'
  const guessedCount = guessed.filter(Boolean).length
  const canSkip = stage === 'playing' || stage === 'stopped'

  function playSong(i: number) {
    let audio = audiosRef.current[i]
    if (!audio) {
      const src = songs[i].minus
      if (!src) return
      audio = new Audio(src)
      audio.loop = true
      audiosRef.current[i] = audio
    }
    audio.play().catch(() => {})
  }

  function pauseAll() {
    for (const audio of audiosRef.current) audio?.pause()
  }

  useEffect(() => () => pauseAll(), [])

  // next not-yet-guessed melody after `from`, wrapping round; null when none is left
  function nextPending(from: number, state: boolean[]): number | null {
    for (let step = 1; step <= songs.length; step++) {
      const i = (from + step) % songs.length
      if (!state[i]) return i
    }
    return null
  }

  // where a skip would land; null when the current melody is the only one left
  const skipTarget = (() => {
    const next = nextPending(current, guessed)
    return next === null || next === current ? null : next
  })()

  const timeUp = useEffectEvent(() => {
    pauseAll()
    playWrong(WRONG_VOLUME)
    // one melody short: the finalist answers it now, with the music off
    const left = songs.length - guessedCount
    if (left <= OVERTIME_LEFT) {
      const next = guessed[current] ? nextPending(current, guessed) : current
      if (next !== null) setCurrent(next)
      setMissed(false)
      setStage('overtime')
    } else setStage('timeout')
  })

  useEffect(() => {
    if (stage !== 'playing') return
    const startedAt = performance.now()
    const startRemaining = remainingRef.current
    const id = setInterval(() => {
      const left = Math.max(0, startRemaining - (performance.now() - startedAt))
      remainingRef.current = left
      setRemainingMs(left)
      if (left <= 0) timeUp()
    }, 100)
    return () => clearInterval(id)
  }, [stage])

  function start() {
    playSong(current)
    setStage('playing')
  }

  function stop() {
    pauseAll()
    setMissed(false)
    setStage('stopped')
  }

  // jumps to a melody and plays it; also how a stopped melody is left unanswered
  function goTo(i: number) {
    pauseAll()
    setMissed(false)
    setCurrent(i)
    playSong(i)
    setStage('playing')
  }

  // the skipped melody stays pending and comes round again after the others
  function skip() {
    if (stage !== 'playing' && stage !== 'stopped') return
    if (skipTarget !== null) goTo(skipTarget)
  }

  // clicking a number picks that melody; clicking the current one stops or resumes it
  function clickDisc(i: number) {
    if (isOver || stage === 'overtime' || guessed[i]) return
    if (i !== current || stage !== 'playing') goTo(i)
    else stop()
  }

  function judge(correct: boolean) {
    if (stage === 'overtime') {
      if (correct) {
        playDing()
        setGuessed(guessed.map((g, i) => (i === current ? true : g)))
        setStage('won')
      } else {
        playWrong(WRONG_VOLUME)
        setStage('timeout')
      }
      return
    }
    if (stage !== 'stopped') return
    // a miss doesn't end the final: the same melody plays on and the clock runs again
    if (!correct) {
      playWrong(WRONG_VOLUME)
      start()
      setMissed(true)
      return
    }
    playDing()
    const nextGuessed = guessed.map((g, i) => (i === current ? true : g))
    setGuessed(nextGuessed)
    const next = nextPending(current, nextGuessed)
    if (next === null) {
      setStage('won')
      return
    }
    goTo(next)
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.repeat) return
    const isForward = e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight'
    if (isForward || e.code === 'Backspace') e.preventDefault()

    if (stage === 'ready') {
      if (e.code === 'Space' || e.code === 'Enter') start()
      else if (e.code === 'ArrowLeft') onBack()
    } else if (stage === 'playing') {
      if (e.code === 'Space') stop()
      else if (e.code === 'ArrowRight') skip()
    } else if (stage === 'stopped') {
      if (e.code === 'Enter') judge(true)
      else if (e.code === 'Backspace') judge(false)
      else if (e.code === 'ArrowRight') skip()
      else if (e.code === 'Escape') start()
    } else if (stage === 'overtime') {
      if (e.code === 'Enter') judge(true)
      else if (e.code === 'Backspace') judge(false)
    } else if (isForward && stage === 'timeout' && !revealed) {
      setRevealed(true)
    } else if (isForward && (stage === 'won' || stage === 'timeout')) {
      onDone({ guessed: guessedCount, total: songs.length, outcome: stage })
    }
  })

  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKey(e)
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // the finalist's phone is the stop button: a tap is the same as the host pressing Space
  const onPhoneBuzz = useEffectEvent((slot: number) => {
    if (slot === playerIndex && stage === 'playing') stop()
  })

  useEffect(() => buzzerRoom.onBuzz((slot) => onPhoneBuzz(slot)), [])

  // live only while a melody plays, and only for the finalist: everyone else is locked out
  useEffect(() => {
    if (stage === 'playing') {
      buzzerRoom.arm(ALL_SLOTS.filter((i) => i !== playerIndex))
    } else if (stage === 'stopped' || stage === 'overtime') buzzerRoom.showBuzzed(playerIndex)
    else buzzerRoom.idle()
  }, [stage, playerIndex])

  useEffect(() => () => buzzerRoom.idle(), [])

  const seconds = Math.ceil(remainingMs / 1000)

  return (
    <div className="screen round-screen final-screen">
      <div className="round-header">
        <span className="pill gold-pill">Фінал</span>
      </div>

      <div className="round-body">
        <div className="final-row">
          <div className="final-discs">
            {songs.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`final-disc${guessed[i] ? ' guessed' : ''}${i === current && !isOver ? ' current' : ''}${
                  i === current && stage === 'playing' ? ' playing' : ''
                }`}
                disabled={isOver || guessed[i]}
                // keeps keyboard focus off the disc, so Space/Enter never re-trigger the click
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => clickDisc(i)}
              >
                {/* only the active melody carries a waveform; the rest are plain numbers */}
                {i === current && !isOver && <Wave />}
                <span className="final-disc-number">{i + 1}</span>
                {i === current && !isOver && <Wave />}
              </button>
            ))}
          </div>
          <div
            className={`final-timer${stage === 'playing' ? ' running' : ''}${seconds <= 5 && !isOver ? ' low' : ''}`}
            style={{ '--progress': remainingMs / TOTAL_MS } as React.CSSProperties}
          >
            <span>{seconds}</span>
          </div>
        </div>

        <div className="final-status">
          {stage === 'ready' && <span className="song-stage-note">{songs.length} мелодій · {FINAL_SECONDS} секунд</span>}
          {canSkip && (
            <button
              type="button"
              className="pill final-skip"
              disabled={skipTarget === null}
              onMouseDown={(e) => e.preventDefault()}
              onClick={skip}
            >
              Пропустити →
            </button>
          )}
          {stage === 'playing' && missed && (
            <motion.span
              className="song-stage-answering lost"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', bounce: 0.45, duration: 0.5 }}
            >
              Ні! Слухаємо далі
            </motion.span>
          )}
          {stage === 'overtime' && (
            <motion.span
              className="song-stage-answering"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', bounce: 0.45, duration: 0.5 }}
            >
              Час вийшов! Остання відповідь?
            </motion.span>
          )}
          {stage === 'stopped' && (
            <motion.span
              className="song-stage-answering"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', bounce: 0.45, duration: 0.5 }}
            >
              Стоп! Ваша відповідь?
            </motion.span>
          )}
          {isOver && (
            <motion.div
              className="final-outcome"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <span className={`song-stage-answering${stage === 'won' ? '' : ' lost'}`}>{OUTCOME_TEXT[stage]}</span>
              {(stage === 'won' || revealed) && (
                <ol className="final-answers">
                  {songs.map((song, i) => (
                    <li key={i} className={guessed[i] ? 'guessed' : ''}>
                      <b>{song.name}</b> — {song.artist}
                    </li>
                  ))}
                </ol>
              )}
            </motion.div>
          )}
        </div>
      </div>

      <KeyHints hints={stage === 'timeout' && revealed ? HINTS.won : HINTS[stage]} />
    </div>
  )
}

function Wave() {
  return (
    <span className="final-disc-wave" aria-hidden="true">
      {WAVE_BARS.map((h, i) => (
        <i key={i} style={{ '--bar-height': h } as React.CSSProperties} />
      ))}
    </span>
  )
}
