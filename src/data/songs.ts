import type { SongSet, SongSetId } from "../types";
import { TEST_SONGS } from "./test";
import { REAL_SONGS } from "./real";

export const QUIZ_POINTS = 1;
export const QUIZ_SCORERS = 3; // only this many of the fastest right answers score
export const RACE_POINTS = 10;
export const BID_POINTS = 20;
export const BID_START = 10;
export const FINAL_SECONDS = 40;

// picked on the setup screen
export const SONG_SETS: Record<SongSetId, SongSet> = { test: TEST_SONGS, real: REAL_SONGS };
