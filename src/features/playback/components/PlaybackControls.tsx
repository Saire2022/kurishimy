import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { formatTime } from "@/utils/formatTime";
import type { Palette } from "@/theme/colors";
import { useTheme, useThemedStyles } from "@/theme/useTheme";
import { es } from "@/i18n/es";
import {
  formatPlaybackRate,
  type PlaybackRate,
} from "@/features/playback/playbackRate";

interface PlaybackControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSeek: (timeMs: number) => void;
  currentTime: number;
  duration: number;
  playbackRate: PlaybackRate;
  /** Moves to the next speed in the cycle. */
  onCyclePlaybackRate: () => void;
}

export default function PlaybackControls({
  isPlaying,
  onPlayPause,
  onPrevious,
  onNext,
  onSeek,
  currentTime,
  duration,
  playbackRate,
  onCyclePlaybackRate,
}: PlaybackControlsProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <View style={styles.sliderRow}>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={duration || 1}
          value={currentTime}
          onSlidingComplete={onSeek}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.sliderTrack}
          thumbTintColor={colors.primary}
        />
        <Text style={styles.timeText}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </Text>
      </View>

      <View style={styles.controlsRow}>
        <TouchableOpacity onPress={onPrevious} style={styles.skipButton}>
          <Ionicons
            name="play-skip-back"
            size={26}
            color={colors.textPrimary}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={onPlayPause} style={styles.playButton}>
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={30}
            color={colors.onPrimary}
            style={isPlaying ? undefined : styles.playIcon}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={onNext} style={styles.skipButton}>
          <Ionicons
            name="play-skip-forward"
            size={26}
            color={colors.textPrimary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onCyclePlaybackRate}
          style={[
            styles.rateButton,
            playbackRate !== 1 && styles.rateButtonActive,
          ]}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={es.playback.speedLabel(
            formatPlaybackRate(playbackRate),
          )}
          accessibilityHint={es.playback.speedHint}
        >
          <Text
            style={[
              styles.rateText,
              playbackRate !== 1 && styles.rateTextActive,
            ]}
          >
            {formatPlaybackRate(playbackRate)}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.card,
      borderRadius: 20,
      paddingVertical: 12,
      paddingHorizontal: 16,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 10,
      elevation: 6,
    },
    sliderRow: {
      flexDirection: "row",
      alignItems: "center",
    },
    slider: {
      flex: 1,
      height: 32,
    },
    timeText: {
      fontSize: 13,
      color: colors.textMuted,
      marginLeft: 8,
      fontVariant: ["tabular-nums"],
    },
    controlsRow: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: 4,
    },
    skipButton: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      marginHorizontal: 20,
    },
    playButton: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    playIcon: {
      marginLeft: 3,
    },
    // Pinned to the right edge so the transport buttons stay centred. The
    // fixed width fits "0.75×" and keeps the pill from resizing between speeds.
    rateButton: {
      position: "absolute",
      right: 0,
      width: 58,
      height: 34,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: colors.divider,
      alignItems: "center",
      justifyContent: "center",
    },
    rateButtonActive: {
      borderColor: colors.primary,
      backgroundColor: colors.primaryLight,
    },
    rateText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.textSecondary,
      fontVariant: ["tabular-nums"],
    },
    rateTextActive: {
      color: colors.accentText,
    },
  });
