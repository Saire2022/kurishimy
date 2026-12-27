import { useState, useEffect, useCallback, useRef } from "react";
import {
  setAudioModeAsync,
  useAudioPlayer as useExpoAudioPlayer,
  useAudioPlayerStatus,
  type AudioPlayer,
} from "expo-audio";
import { es } from "@/i18n/es";
import { loadLockScreenArtworkUrl } from "@/features/playback/lockScreenArtwork";

/** What the lock screen and Now Playing card show for this audio. */
export interface NowPlayingInfo {
  title: string;
  artist: string;
  album: string;
}

interface UseAudioPlayerResult {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isLoading: boolean;
  /** True for the status update in which playback reached the end. */
  didJustFinish: boolean;
  error: string | null;
  playPause: () => Promise<void>;
  stop: () => Promise<void>;
  seek: (timeMs: number) => Promise<void>;
}

// 100ms status updates: kichwa words are ~300-600ms long, so the
// default 500ms interval skips right past their highlight window.
const STATUS_UPDATE_INTERVAL_MS = 100;

/** expo-audio reports seconds; the lesson UI works in milliseconds throughout. */
const MS_PER_SECOND = 1000;

/**
 * @param initialPositionMs Where to start, in ms. Read once, when the audio
 *   first loads; `isLoading` stays true until the player has jumped there.
 * @param playbackRate Speed multiplier (1 = normal). May change at any time,
 *   playing or paused. Positions and durations stay in media time, so the
 *   sentence timings need no adjusting for it.
 * @param nowPlaying Shown on the lock screen once playback first starts.
 *   Without it the player never takes over the lock screen.
 */
export function useAudioPlayer(
  audioSource: number,
  initialPositionMs = 0,
  playbackRate = 1,
  nowPlaying?: NowPlayingInfo,
): UseAudioPlayerResult {
  const player = useExpoAudioPlayer(audioSource, {
    updateInterval: STATUS_UPDATE_INTERVAL_MS,
  });
  const status = useAudioPlayerStatus(player);

  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [hasResumed, setHasResumed] = useState(initialPositionMs <= 0);
  const resumeTargetRef = useRef(initialPositionMs);
  const resumeStartedRef = useRef(false);

  useEffect(() => {
    let mounted = true;

    setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      shouldRouteThroughEarpiece: false,
      // Narration should not play under other audio, and only this mode
      // makes expo-audio pause for a phone call and resume after it; with
      // "duckOthers" iOS lowers our volume and never restarts playback.
      interruptionMode: "doNotMix",
    }).catch((err) => {
      // The native message is English and technical; log it, show Spanish.
      console.error("Error configuring audio:", err);
      if (mounted) setError(es.lesson.audioError);
    });

    return () => {
      mounted = false;
    };
  }, []);

  // Runs again for each new player, so a chapter switch keeps the speed, and
  // each time playback starts: iOS restarts at 1× when it resumes after a
  // phone call, behind the app's back.
  useEffect(() => {
    if (!status.isLoaded) return;
    try {
      // Keep voices at their natural pitch instead of chipmunking. "medium"
      // is iOS's time-domain algorithm, the one meant for speech; "low" would
      // be varispeed, which shifts pitch with the rate.
      player.shouldCorrectPitch = true;
      player.setPlaybackRate(playbackRate, "medium");
    } catch (err) {
      console.error("Error setting playback rate:", err);
    }
  }, [player, status.isLoaded, status.playing, playbackRate]);

  const [artworkUrl, setArtworkUrl] = useState<string>();
  useEffect(() => {
    let mounted = true;
    loadLockScreenArtworkUrl().then((url) => {
      if (mounted) setArtworkUrl(url);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Take over the lock screen on first play rather than on load, so opening
  // a chapter doesn't post a media notification for audio nobody started.
  // Activate once per player: iOS registers its remote-command handlers on
  // every activation. Releasing the player clears the lock screen natively.
  const lockScreenPlayerRef = useRef<AudioPlayer | null>(null);
  const lockScreenMetadataRef = useRef("");
  const title = nowPlaying?.title;
  const artist = nowPlaying?.artist;
  const album = nowPlaying?.album;
  useEffect(() => {
    if (title === undefined || !status.isLoaded) return;
    const isActive = lockScreenPlayerRef.current === player;
    if (!isActive && !status.playing) return;

    const metadata = { title, artist, albumTitle: album, artworkUrl };
    const key = JSON.stringify(metadata);
    if (isActive && key === lockScreenMetadataRef.current) return;
    lockScreenMetadataRef.current = key;
    try {
      if (isActive) {
        player.updateLockScreenMetadata(metadata);
      } else {
        lockScreenPlayerRef.current = player;
        // Previous/next would ideally move by sentence, but expo-audio handles
        // lock-screen buttons natively without calling back into JS, so the
        // nearest it offers is a fixed 10-second skip either way.
        player.setActiveForLockScreen(true, metadata, {
          showSeekBackward: true,
          showSeekForward: true,
        });
      }
    } catch (err) {
      console.error("Error updating lock screen:", err);
    }
  }, [
    player,
    status.isLoaded,
    status.playing,
    title,
    artist,
    album,
    artworkUrl,
  ]);

  // The player is keyed on the source, so a new chapter starts from zero.
  useEffect(() => {
    setCurrentTime(0);
  }, [audioSource]);

  useEffect(() => {
    if (status.isLoaded) {
      setCurrentTime(status.currentTime * MS_PER_SECOND);
    }
  }, [status.isLoaded, status.currentTime]);

  // Declared after the status effect above so that, on the render where the
  // audio becomes loaded, the resume position wins over the player's 0.
  useEffect(() => {
    if (!status.isLoaded || hasResumed || resumeStartedRef.current) return;
    resumeStartedRef.current = true;
    const target = resumeTargetRef.current;
    setCurrentTime(target);
    player
      .seekTo(target / MS_PER_SECOND)
      .catch((err) => console.error("Error resuming:", err))
      .finally(() => setHasResumed(true));
  }, [player, status.isLoaded, hasResumed]);

  const playPause = useCallback(async () => {
    if (!status.isLoaded) return;

    try {
      if (status.playing) {
        player.pause();
      } else {
        player.play();
      }
    } catch (err) {
      console.error("Error in play/pause:", err);
    }
  }, [player, status.isLoaded, status.playing]);

  const stop = useCallback(async () => {
    if (!status.isLoaded) return;

    try {
      player.pause();
      setCurrentTime(0);
      await player.seekTo(0);
    } catch (err) {
      console.error("Error stopping:", err);
    }
  }, [player, status.isLoaded]);

  const seek = useCallback(
    async (timeMs: number) => {
      if (!status.isLoaded) return;

      try {
        // A seek while paused emits no status update, so move the highlight
        // now rather than waiting for playback to resume.
        setCurrentTime(timeMs);
        await player.seekTo(timeMs / MS_PER_SECOND);
      } catch (err) {
        console.error("Error seeking:", err);
      }
    },
    [player, status.isLoaded],
  );

  return {
    isPlaying: status.playing,
    currentTime,
    duration: status.duration * MS_PER_SECOND,
    isLoading: !status.isLoaded || !hasResumed,
    didJustFinish: status.didJustFinish,
    error,
    playPause,
    stop,
    seek,
  };
}
