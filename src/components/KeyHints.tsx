import { toggleGameQr } from '../gameQr'

interface Props {
  hints: [key: string, label: string][]
}

// host cheat-sheet along the bottom edge; H toggles it (see .hints-hidden in index.css)
export default function KeyHints({ hints }: Props) {
  return (
    <div className="key-hints">
      {hints.map(([key, label]) => (
        <span key={key} className="key-hint">
          <kbd>{key}</kbd>
          {label}
        </span>
      ))}
      <button
        type="button"
        className="key-hint key-hint-button"
        // keeps keyboard focus off the button, so Space/Enter never press it
        onMouseDown={(e) => e.preventDefault()}
        onClick={toggleGameQr}
      >
        <kbd>Q</kbd>
        QR для телефонів
      </button>
      <span className="key-hint">
        <kbd>H</kbd>
        сховати
      </span>
    </div>
  )
}
