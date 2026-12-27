import { createPreferenceStore } from "@/lib/createPreferenceStore";
import { DEFAULT_PLAYBACK_RATE, parseStoredPlaybackRate } from "./playbackRate";

/** Versioned so a future change of shape can migrate instead of misread. */
export const PLAYBACK_RATE_STORAGE_KEY = "kurishimy:playbackRate:v1";

// One speed for the whole app, not one per chapter: a learner who slows the
// narration down wants every chapter slow.
const store = createPreferenceStore({
  key: PLAYBACK_RATE_STORAGE_KEY,
  defaultValue: DEFAULT_PLAYBACK_RATE,
  parse: parseStoredPlaybackRate,
  label: "playback speed",
});

export const loadPlaybackRate = store.load;
export const getPlaybackRate = store.get;
export const savePlaybackRate = store.save;
/** The chosen playback speed; re-renders when it changes. */
export const usePlaybackRate = store.use;
export const resetPlaybackRateStoreForTests = store.resetForTests;
