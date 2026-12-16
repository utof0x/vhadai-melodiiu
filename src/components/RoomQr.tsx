import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { BUZZER_URL, buzzerJoinUrl } from '../buzzer'

interface Props {
  code: string
  connected: number
  total: number
}

// corner menu on the setup screen: its button shows and hides the QR code for the players' phones
export default function RoomQr({ code, connected, total }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <div className="room-qr">
      <button
        type="button"
        className={`room-qr-toggle neon-block${open ? ' on' : ''}`}
        aria-expanded={open}
        // keeps keyboard focus off the button, so Enter in a name field never toggles it
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((v) => !v)}
      >
        <QrGlyph />
        {open ? 'Сховати QR' : 'QR-код'}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="room-qr-panel neon-block"
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
          >
            <RoomQrCard code={code} connected={connected} total={total} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// the QR itself with the code and address under it; also shown in the game's QR panel
export function RoomQrCard({ code, connected, total }: Props) {
  return (
    <>
      <span className="room-qr-card">
        <QRCodeSVG value={buzzerJoinUrl(code)} size={512} marginSize={2} className="room-qr-image" />
      </span>
      <span className="room-qr-code">{code}</span>
      <span className="setup-room-note">
        <b>{BUZZER_URL}</b>
      </span>
      <span className="setup-room-note">
        Підключено {connected} / {total}
      </span>
    </>
  )
}

export function QrGlyph() {
  return (
    <svg className="room-qr-glyph" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 3h8v8H3zm2 2v4h4V5zm8-2h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zm8-2h2v2h-2zm2 2h2v2h-2zm2-2h2v2h-2zm2 2h2v2h-2zm-6 2h2v2h-2zm4 0h2v4h-2zm-2 2h2v2h-2zm4-2h2v2h-2z"
      />
    </svg>
  )
}
