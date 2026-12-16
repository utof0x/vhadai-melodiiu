import dingSrc from './assets/ding.mp3'
import wrongSrc from './assets/wrong.mp3'

export function playDing() {
  new Audio(dingSrc).play().catch(() => {})
}

// volume 0–1; the final plays it softer, since a miss there happens often
export function playWrong(volume = 1) {
  const audio = new Audio(wrongSrc)
  audio.volume = volume
  audio.play().catch(() => {})
}
