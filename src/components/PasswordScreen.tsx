import { useEffect, useState } from 'react'
import Logo from './Logo'

// Only stops someone who just opens the link: the PIN, like the songs, is readable in the
// page's code and in the public repo.
const PASSWORD = '12346'

interface Props {
  onUnlock: () => void
}

// typed blind on the keyboard; a wrong PIN shakes the dots and clears them
export default function PasswordScreen({ onUnlock }: Props) {
  const [input, setInput] = useState('')
  const [shake, setShake] = useState(false)

  useEffect(() => {
    let shakeTimer: ReturnType<typeof setTimeout> | undefined
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Backspace') {
        setInput((prev) => prev.slice(0, -1))
        return
      }
      if (!/^\d$/.test(e.key)) return
      setInput((prev) => {
        const next = prev + e.key
        if (next === PASSWORD) {
          onUnlock()
          return ''
        }
        if (next.length >= PASSWORD.length) {
          setShake(true)
          clearTimeout(shakeTimer)
          shakeTimer = setTimeout(() => setShake(false), 500)
          return ''
        }
        return next
      })
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(shakeTimer)
    }
  }, [onUnlock])

  return (
    <div className="screen password-screen">
      <Logo size="small" />
      <div className={`password-box${shake ? ' password-shake' : ''}`}>
        {Array.from({ length: PASSWORD.length }, (_, i) => (
          <span key={i} className={`password-dot${i < input.length ? ' filled' : ''}`} />
        ))}
      </div>
    </div>
  )
}
