import { useEffect, useEffectEvent, useState } from 'react'
import { motion } from 'framer-motion'
import type { BidSong, RoundId, RoundPlayer } from '../types'
import { ROUND_TITLES } from '../types'
import { hotkeyPos, hotkeyRange } from '../keys'
import KeyHints from './KeyHints'
import TieBreak from './TieBreak'

interface Props {
  round: RoundId // the round that just ended
  players: RoundPlayer[]
  scores: number[]
  pickCount: number // how many players go through
  tiebreak: BidSong | null // offered on a tie; null where ties are left to the host
  onConfirm: (playerIndices: number[]) => void
  onBack: () => void
}

export default function StandingsScreen({
  round,
  players,
  scores,
  pickCount,
  tiebreak,
  onConfirm,
  onBack,
}: Props) {
  const ranked = [...players].sort((a, b) => scores[b.index] - scores[a.index])
  // the top scorers are preselected; the host can re-pick by hand, which is
  // also how a tie on the cut line gets settled
  const [picked, setPicked] = useState<number[]>(() => ranked.slice(0, pickCount).map((p) => p.index))

  const isTie = ranked.length > pickCount && scores[ranked[pickCount - 1].index] === scores[ranked[pickCount].index]
  const isValid = picked.length === pickCount

  // on a tie on the cut line, those level with the last place through play for the open places
  const cutScore = ranked.length > pickCount ? scores[ranked[pickCount - 1].index] : null
  const clearlyThrough = ranked.filter((p) => cutScore !== null && scores[p.index] > cutScore)
  const tied = ranked.filter((p) => cutScore !== null && scores[p.index] === cutScore)
  const [playing, setPlaying] = useState<BidSong | null>(null)
  // undefined: not played yet; null: played, nobody guessed it
  const [tieWinner, setTieWinner] = useState<number | null | undefined>(undefined)
  const canTieBreak = isTie && tiebreak !== null && tieWinner === undefined
  const tieSettled = tieWinner != null && picked.includes(tieWinner)

  function finishTieBreak(winnerIndex: number | null) {
    setPlaying(null)
    setTieWinner(winnerIndex)
    if (winnerIndex === null) return
    // the winner takes an open place; if more than one was open, the host picks the rest
    setPicked([...clearlyThrough.map((p) => p.index), winnerIndex])
  }

  function toggle(playerIndex: number) {
    setPicked((prev) => (prev.includes(playerIndex) ? prev.filter((i) => i !== playerIndex) : [...prev, playerIndex]))
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.repeat || playing) return
    if (e.code === 'KeyT' && canTieBreak) {
      setPlaying(tiebreak)
      return
    }
    const digit = hotkeyPos(e.key)
    if (digit !== null && ranked[digit]) {
      toggle(ranked[digit].index)
    } else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') {
      e.preventDefault()
      if (isValid) onConfirm(picked)
    } else if (e.code === 'ArrowLeft') {
      onBack()
    }
  })

  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKey(e)
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  if (playing) {
    return (
      <TieBreak
        tiebreak={playing}
        players={tied}
        scores={scores}
        onDone={finishTieBreak}
        onCancel={() => setPlaying(null)}
      />
    )
  }

  return (
    <div className="screen round-screen">
      <div className="round-header">
        <span className="pill gold-pill">{ROUND_TITLES[round].name}</span>
        <span className="round-header-theme">Підсумки раунду</span>
      </div>

      <div className="round-body">
        <div
          className={`standings${ranked.length > 5 ? ' crowded' : ''}`}
          style={{ '--rows': Math.ceil(ranked.length / 2) } as React.CSSProperties}
        >
          {ranked.map((p, pos) => (
            <motion.button
              key={p.index}
              type="button"
              className={`standings-row neon-block${picked.includes(p.index) ? ' picked' : ''}`}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: pos * 0.12, duration: 0.35 }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => toggle(p.index)}
            >
              <span className="standings-rank">{pos + 1}</span>
              <span className="standings-name">{p.name}</span>
              <span className="standings-score">{scores[p.index]}</span>
            </motion.button>
          ))}
        </div>
        <div className={`standings-note${isValid && (!isTie || tieSettled) ? '' : ' warn'}`}>
          {!isValid
            ? `Оберіть ${pickCount === 1 ? 'одного гравця' : `${pickCount} гравців`}, щоб продовжити`
            : isTie && tieSettled
              ? `Тай-брейк виграв ${players.find((p) => p.index === tieWinner)?.name}`
              : isTie && canTieBreak
                ? 'Нічия — T: тай-брейк, або оберіть вручну'
                : isTie
                  ? 'Нічия — перевірте, хто проходить далі'
                  : pickCount === 1
                    ? 'У фінал проходить переможець'
                    : `Далі проходять ${pickCount === 2 ? 'двоє' : 'троє'} найкращих`}
        </div>
      </div>

      <KeyHints
        hints={[
          ...(canTieBreak ? [['T', 'тай-брейк'] as [string, string]] : []),
          [hotkeyRange(ranked.length), 'змінити вибір'],
          ['Space', 'далі'],
          ['←', 'переграти раунд'],
        ]}
      />
    </div>
  )
}
