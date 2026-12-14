import { QRCodeSVG } from 'qrcode.react'
import { BUZZER_URL, buzzerJoinUrl } from '../buzzer'

interface Props {
  code: string
  connected: number
  total: number
  onClose: () => void
}

// full-screen QR code for the players to scan; a click anywhere, Enter, Space or Esc closes it
export default function RoomQr({ code, connected, total, onClose }: Props) {
  return (
    <button
      type="button"
      className="room-qr"
      aria-label="Закрити QR-код"
      autoFocus
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <span className="room-qr-card">
        <QRCodeSVG value={buzzerJoinUrl(code)} size={512} marginSize={2} className="room-qr-image" />
      </span>
      <span className="setup-room-code">{code}</span>
      <span className="setup-room-note">
        <b>{BUZZER_URL}</b> → «Вгадай мелодію» → цей код
      </span>
      <span className="setup-room-note">
        Підключено {connected} / {total}
      </span>
    </button>
  )
}
