import type { Song } from "../types";

const base = import.meta.env.BASE_URL;

// a song whose two recordings sit in public/audio: `${file}-minus.mp3`, the
// instrumental the players guess from, and `${file}-plus.mp3`, the full track
export function track(file: string, name: string, artist: string): Song {
  return { name, artist, minus: `${base}audio/${file}-minus.mp3`, plus: `${base}audio/${file}-plus.mp3` };
}
