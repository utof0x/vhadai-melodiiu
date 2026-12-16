import { useEffect, useEffectEvent, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { BidSong, RoundPlayer } from '../types'
import { BID_POINTS, BID_START } from '../data/songs'
import { playDing, playWrong } from '../sfx'
import KeyHints from './KeyHints'
import PlayerPlate from './PlayerPlate'

// The notes and the song itself are played live by a pianist, so this round has no audio of its own.
// opening: the clue is up, the host picks who bids first
// bidding: the players undercut each other until the host stops it
// guessing: whoever holds the lowest bid names the song from that many notes
// stealing: they missed, so the opponent tries with all the notes
// revealed: the song is named and the points, if anyone earned them, are given
type Stage = 'opening' | 'bidding' | 'guessing' | 'stealing' | 'revealed'

interface Props {
  songs: BidSong[]
  players: RoundPlayer[] // exactly two
  scores: number[]
  onScore: (playerIndex: number, delta: number) => void
  onDone: () => void
  onBack: () => void
}

const JUDGE_HINTS: [string, string][] = [
  ['Enter', 'вгадав'],
  ['Backspace', 'не вгадав'],
  ['Esc', 'крок назад'],
]

const HINTS: Record<Stage, [string, string][]> = {
  opening: [['1 / 2', 'хто починає']],
  bidding: [
    ['1 / 2', 'чия ставка'],
    ['↑ ↓ або клік на ноту', 'кількість нот'],
    ['Space', 'стоп, грати ноти'],
    ['Esc', 'крок назад'],
  ],
  guessing: JUDGE_HINTS,
  stealing: JUDGE_HINTS,
  revealed: [['Space', 'далі']],
}

const NOTES = Array.from({ length: BID_START }, (_, i) => i + 1)

function noteWord(n: number) {
  if (n === 1) return 'ноту'
  return n < 5 ? 'ноти' : 'нот'
}

export default function BidRound({ songs, players, scores, onScore, onDone, onBack }: Props) {
  const [songIndex, setSongIndex] = useState(0)
  const [stage, setStage] = useState<Stage>('opening')
  const [bid, setBid] = useState(BID_START)
  const [holder, setHolder] = useState(0) // position in `players` of who holds the bid, once bidding began
  const [awarded, setAwarded] = useState<number | null>(null) // position that got the points

  const { clue, song } = songs[songIndex]
  const isLast = songIndex >= songs.length - 1
  const isGuessing = stage === 'guessing' || stage === 'stealing'

  // who is up, and how many notes they get
  const turn = stage === 'stealing' ? 1 - holder : holder
  const notes = stage === 'stealing' ? BID_START : bid

  function openBidding(pos: number) {
    setHolder(pos)
    setBid(BID_START)
    setStage('bidding')
  }

  // in the opening this picks who starts; after that it hands the bid over,
  // and the host sets the number they named by hand
  function pressPlayer(pos: number) {
    if (stage === 'opening') openBidding(pos)
    else if (stage === 'bidding') setHolder(pos)
  }

  function changeBid(delta: number) {
    setBid((b) => Math.min(BID_START, Math.max(1, b + delta)))
  }

  // a miss gives the opponent one try; if they miss too, nobody scores
  function judge(correct: boolean) {
    if (!isGuessing) return
    if (!correct) {
      playWrong()
      setStage(stage === 'guessing' ? 'stealing' : 'revealed')
      return
    }
    playDing()
    onScore(players[turn].index, BID_POINTS)
    setAwarded(turn)
    setStage('revealed')
  }

  function stepBack() {
    if (stage === 'bidding') setStage('opening')
    else if (stage === 'guessing') setStage('bidding')
    else if (stage === 'stealing') setStage('guessing')
  }

  function next() {
    if (isLast) {
      onDone()
      return
    }
    setSongIndex((i) => i + 1)
    setBid(BID_START)
    setAwarded(null)
    setStage('opening')
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.repeat) return
    const isForward = e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight'
    if (isForward || e.code === 'Backspace' || e.code === 'ArrowUp' || e.code === 'ArrowDown') e.preventDefault()

    if (stage === 'revealed') {
      if (isForward) next()
    } else if (e.code === 'Escape') {
      stepBack()
    } else if (isGuessing) {
      if (e.code === 'Enter') judge(true)
      else if (e.code === 'Backspace') judge(false)
    } else if (e.key === '1') {
      pressPlayer(0)
    } else if (e.key === '2') {
      pressPlayer(1)
    } else if (stage === 'bidding') {
      if (e.code === 'ArrowDown') changeBid(-1)
      else if (e.code === 'ArrowUp') changeBid(1)
      else if (e.code === 'Space') setStage('guessing')
    } else if (e.code === 'ArrowLeft' && songIndex === 0) {
      onBack()
    }
  })

  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKey(e)
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  function plateState(pos: number) {
    if (stage === 'opening') return 'idle'
    if (stage === 'revealed') return awarded === pos ? 'active' : 'idle'
    if (turn === pos) return 'active'
    return stage === 'stealing' ? 'locked' : 'idle'
  }

  return (
    <div className="screen round-screen">
      <div className="round-header">
        <span className="pill gold-pill">10 нот</span>
        <span className="round-header-theme">
          Мелодія {songIndex + 1} / {songs.length}
        </span>
      </div>

      <div className="round-body">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${songIndex}-${stage === 'revealed' ? 'answer' : 'clue'}`}
            className="bid-stage"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
          >
            {stage === 'revealed' ? (
              <div className="song-answer">
                <span className="song-answer-name">{song.name}</span>
                <span className="song-answer-artist">{song.artist}</span>
                <span className="song-answer-result">
                  {awarded === null ? 'Ніхто не вгадав' : `+${BID_POINTS} · ${players[awarded].name}`}
                </span>
              </div>
            ) : (
              <>
                <div className="clue-card neon-block">{clue}</div>
                <div className="note-row">
                  {NOTES.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`note-dot${n <= notes ? ' lit' : ''}`}
                      disabled={stage !== 'bidding'}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setBid(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <div className="bid-caption">
                  {stage === 'opening' ? (
                    'Хто починає торги?'
                  ) : (
                    <>
                      {stage === 'stealing' && 'Мимо! '}
                      {players[turn].name} {stage === 'bidding' ? 'вгадає' : 'вгадує'} за <b>{notes}</b>{' '}
                      {noteWord(notes)}
                    </>
                  )}
                </div>
                {/* keeps its place when hidden, so the clue doesn't jump as the stages change */}
                <button
                  type="button"
                  className={`pill gold-pill bid-stop${stage === 'bidding' ? '' : ' hidden'}`}
                  disabled={stage !== 'bidding'}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setStage('guessing')}
                >
                  Стоп! Граємо ноти
                </button>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="scoreboard">
        {players.map((p, pos) => (
          <PlayerPlate
            key={p.index}
            name={p.name}
            score={scores[p.index]}
            hotkey={String(pos + 1)}
            state={plateState(pos)}
            onClick={stage === 'opening' || stage === 'bidding' ? () => pressPlayer(pos) : undefined}
          />
        ))}
      </div>

      <KeyHints
        hints={stage === 'opening' && songIndex === 0 ? [...HINTS.opening, ['←', 'назад']] : HINTS[stage]}
      />
    </div>
  )
}
