import { useState, useCallback, useEffect, useMemo } from 'react'
import type { FinalResult, GameState, RoundId, RoundPlayer, SongSetId } from './types'
import { ALL_SLOTS, DEFAULT_PLAYER_NAMES, ROUND_PLAYERS } from './types'
import { buzzerRoom } from './buzzer'
import { SONG_SETS } from './data/songs'
import AnimatedBackground from './components/AnimatedBackground'
import PasswordScreen from './components/PasswordScreen'
import SetupScreen from './components/SetupScreen'
import GameQr from './components/GameQr'
import TitleScreen from './components/TitleScreen'
import QuizRound from './components/QuizRound'
import RaceRound from './components/RaceRound'
import BidRound from './components/BidRound'
import FinalRound from './components/FinalRound'
import StandingsScreen from './components/StandingsScreen'
import GameEndScreen from './components/GameEndScreen'
import './App.css'

const NO_SCORES = ALL_SLOTS.map(() => 0)

// how many players the round sends through to the next one
const PICK_COUNT: Record<RoundId, number> = {
  quiz: ROUND_PLAYERS.race,
  race: ROUND_PLAYERS.bid,
  bid: ROUND_PLAYERS.final,
  final: 0,
}
const NEXT_ROUND: Record<RoundId, RoundId> = { quiz: 'race', race: 'bid', bid: 'final', final: 'final' }

const SONG_SET_KEY = 'vhadai-song-set'

// the last pick is kept; with none, the real songs, so a forgotten switch never plays the test ones at the show
function loadSongSet(): SongSetId {
  try {
    return localStorage.getItem(SONG_SET_KEY) === 'test' ? 'test' : 'real'
  } catch {
    return 'real'
  }
}

function saveSongSet(songSet: SongSetId) {
  try {
    localStorage.setItem(SONG_SET_KEY, songSet)
  } catch {
    // private mode: the pick just won't survive a reload
  }
}

function initialState(): GameState {
  return {
    phase: 'splash', // just the logo, until the host moves on to setup
    round: 'quiz',
    playerNames: DEFAULT_PLAYER_NAMES, // replaced by what the setup screen collects
    active: ALL_SLOTS, // narrowed to the picked number of players when the game starts
    scores: NO_SCORES,
    roundStartScores: NO_SCORES,
    finalResult: null,
    songSet: loadSongSet(),
  }
}

// every round starts from its interstitial, with the scores it was entered with
function enterRound(prev: GameState, round: RoundId, active: number[], scores: number[]): GameState {
  return { ...prev, phase: 'round-start', round, active, scores, roundStartScores: scores, finalResult: null }
}

const UNLOCKED_KEY = 'vhadai-unlocked'

function loadUnlocked() {
  try {
    return sessionStorage.getItem(UNLOCKED_KEY) === '1'
  } catch {
    return false
  }
}

// the PIN screen stands in front of the whole game; once entered it holds for the tab,
// so a reload mid-game doesn't ask again
export default function App() {
  const [unlocked, setUnlocked] = useState(loadUnlocked)

  const unlock = useCallback(() => {
    try {
      sessionStorage.setItem(UNLOCKED_KEY, '1')
    } catch {
      // private mode: the PIN will be asked again after a reload
    }
    setUnlocked(true)
  }, [])

  if (unlocked) return <Game />
  return (
    <div className="app">
      <AnimatedBackground mode="idle" tone="purple" />
      <PasswordScreen onUnlock={unlock} />
    </div>
  )
}

function Game() {
  const [state, setState] = useState<GameState>(() => initialState())
  const [showHints, setShowHints] = useState(true)

  const advance = useCallback(() => {
    setState((prev) => {
      if (prev.phase === 'splash') return { ...prev, phase: 'setup' }
      if (prev.phase === 'title') return enterRound(prev, 'quiz', prev.active, NO_SCORES)
      if (prev.phase === 'round-start') return { ...prev, phase: prev.round }
      // a new game opens on the logo again; the buzzer room still holds the names and the phones
      if (prev.phase === 'game-end') return initialState()
      return prev
    })
  }, [])

  // going back restarts the current round from the scores it began with;
  // earlier rounds can't be reopened
  const goBack = useCallback(() => {
    setState((prev) => {
      const { phase, round } = prev
      // the number of players can change again on the setup screen, so every slot is back in
      if (phase === 'title') return { ...prev, phase: 'setup', active: ALL_SLOTS }
      if (phase === 'round-start') return round === 'quiz' ? { ...prev, phase: 'title' } : prev
      if (
        phase === 'quiz' ||
        phase === 'race' ||
        phase === 'bid' ||
        phase === 'final' ||
        phase === 'standings' ||
        phase === 'game-end'
      ) {
        return enterRound(prev, round, prev.active, prev.roundStartScores)
      }
      return prev
    })
  }, [])

  const startGame = useCallback((playerNames: string[], round: RoundId, active: number[]) => {
    setState((prev) => {
      if (prev.phase !== 'setup') return prev
      if (round === 'quiz') return { ...prev, phase: 'title', playerNames, active }
      // recovery: start at a later round with whoever is still in; scores start level
      return enterRound({ ...prev, playerNames }, round, active, NO_SCORES)
    })
  }, [])

  const addScore = useCallback((playerIndex: number, delta: number) => {
    setState((prev) => ({ ...prev, scores: prev.scores.map((s, i) => (i === playerIndex ? s + delta : s)) }))
  }, [])

  const finishRound = useCallback(() => {
    setState((prev) => ({ ...prev, phase: 'standings' }))
  }, [])

  const confirmStandings = useCallback((picked: number[]) => {
    setState((prev) => {
      if (prev.phase !== 'standings') return prev
      // the warm-up's single points only decide who is cut; the race starts level
      const scores = prev.round === 'quiz' ? NO_SCORES : prev.scores
      return enterRound(prev, NEXT_ROUND[prev.round], picked, scores)
    })
  }, [])

  const pickSongSet = useCallback((songSet: SongSetId) => {
    saveSongSet(songSet)
    setState((prev) => (prev.phase === 'setup' ? { ...prev, songSet } : prev))
  }, [])

  const finishFinal = useCallback((finalResult: FinalResult) => {
    setState((prev) => ({ ...prev, phase: 'game-end', finalResult }))
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // the setup form handles its own keys (typing, Enter to submit)
      if (state.phase === 'setup') return
      if (e.code === 'KeyH') {
        setShowHints((v) => !v)
        return
      }
      // rounds and standings bind their own keys
      if (
        state.phase !== 'splash' &&
        state.phase !== 'title' &&
        state.phase !== 'round-start' &&
        state.phase !== 'game-end'
      )
        return
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') {
        e.preventDefault()
        advance()
      }
      if (e.code === 'ArrowLeft') goBack()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state.phase, advance, goBack])

  // open the phone-buzzer room once; it outlives individual games
  useEffect(() => {
    buzzerRoom.connect()
  }, [])

  // only before the game starts may a joining phone rename its slot
  useEffect(() => {
    buzzerRoom.setSetupOpen(state.phase === 'splash' || state.phase === 'setup')
  }, [state.phase])

  // knocked-out players' phones stay connected but go dead
  useEffect(() => {
    buzzerRoom.setActive(state.active)
  }, [state.active])

  const players: RoundPlayer[] = useMemo(
    () => state.active.map((index) => ({ index, name: state.playerNames[index] })),
    [state.active, state.playerNames],
  )
  const songs = SONG_SETS[state.songSet]
  const isPlaying = state.phase === 'quiz' || state.phase === 'race' || state.phase === 'bid' || state.phase === 'final'

  return (
    <div className={`app${showHints ? '' : ' hints-hidden'}${state.round === 'final' && isPlaying ? ' tone-gold' : ''}`}>
      {state.songSet === 'test' && <span className="test-badge">Тест</span>}
      <AnimatedBackground mode={isPlaying ? 'rain' : 'idle'} tone={state.phase === 'final' ? 'gold' : 'purple'} />
      {state.phase === 'splash' && <TitleScreen />}
      {state.phase === 'setup' && <SetupScreen songSet={state.songSet} onSongSet={pickSongSet} onStart={startGame} />}
      {state.phase === 'title' && <TitleScreen />}
      {state.phase === 'round-start' && <TitleScreen round={state.round} />}
      {state.phase === 'quiz' && (
        <QuizRound songs={songs.quiz} players={players} scores={state.scores} onScore={addScore} onDone={finishRound} onBack={goBack} />
      )}
      {state.phase === 'race' && (
        <RaceRound themes={songs.race} players={players} scores={state.scores} onScore={addScore} onDone={finishRound} onBack={goBack} />
      )}
      {state.phase === 'bid' && (
        <BidRound songs={songs.bid} players={players} scores={state.scores} onScore={addScore} onDone={finishRound} onBack={goBack} />
      )}
      {state.phase === 'final' && <FinalRound songs={songs.final} playerIndex={players[0].index} onDone={finishFinal} onBack={goBack} />}
      {state.phase !== 'splash' && state.phase !== 'setup' && <GameQr players={players} />}
      {state.phase === 'standings' && (
        <StandingsScreen
          round={state.round}
          players={players}
          scores={state.scores}
          pickCount={PICK_COUNT[state.round]}
          // only the tie for the final gets a song; earlier ties the host settles by hand
          tiebreak={state.round === 'bid' ? songs.tiebreak : null}
          onConfirm={confirmStandings}
          onBack={goBack}
        />
      )}
      {state.phase === 'game-end' && state.finalResult && (
        <GameEndScreen playerName={players[0].name} result={state.finalResult} />
      )}
    </div>
  )
}
