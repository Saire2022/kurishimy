import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import LessonPlayer from "@/features/lesson/components/LessonPlayer";
import { useViewMode } from "@/features/lesson/hooks/useViewMode";
import { loadChapter } from "@/content/chapters/registry";
import type { Palette } from "@/theme/colors";
import { useTheme, useThemedStyles } from "@/theme/useTheme";
import { useProgress } from "@/features/progress/progressStore";
import { es } from "@/i18n/es";

export default function LessonScreen() {
  const { chapterId } = useLocalSearchParams<{ chapterId: string }>();
  const resolvedChapterId = chapterId ?? "1";
  // Keep the same wordTimings array references across re-renders (e.g. when
  // toggling view mode), otherwise LanguageTextWord treats it as new content
  // and resets its scroll position/measurements every time.
  const chapter = useMemo(
    () => loadChapter(resolvedChapterId),
    [resolvedChapterId],
  );
  const { viewMode, cycleViewMode, nextModeLabel } = useViewMode();
  const progress = useProgress();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const screenOptions = {
    title: es.lesson.chapterLabel(
      chapter ? chapter.meta.chapterNumber : resolvedChapterId,
    ),
    headerShadowVisible: false,
    headerTintColor: colors.accentText,
    headerStyle: { backgroundColor: colors.background },
    headerTitleStyle: { color: colors.textPrimary },
    headerRight: () => (
      <TouchableOpacity onPress={cycleViewMode} style={styles.switchButton}>
        <Ionicons name="swap-horizontal" size={16} color={colors.accentText} />
        <Text style={styles.switchButtonText}>{nextModeLabel}</Text>
      </TouchableOpacity>
    ),
  };

  if (!chapter) {
    return (
      <>
        <Stack.Screen options={screenOptions} />
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>
            {es.lesson.chapterNotFound(resolvedChapterId)}
          </Text>
        </View>
      </>
    );
  }

  // The player decides where to start when it mounts, so it has to wait for
  // the saved position — otherwise a cold start straight into a chapter
  // would begin at 0:00 and then overwrite the bookmark.
  if (!progress.loaded) {
    return (
      <>
        <Stack.Screen options={screenOptions} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={screenOptions} />
      <LessonPlayer
        key={chapter.meta.id}
        chapter={chapter}
        viewMode={viewMode}
        savedProgress={progress.byChapter[chapter.meta.id]}
      />
    </>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 24,
      backgroundColor: colors.background,
    },
    errorText: {
      fontSize: 16,
      color: colors.textMuted,
      textAlign: "center",
    },
    switchButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.primaryLight,
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 16,
    },
    switchButtonText: {
      color: colors.accentText,
      fontWeight: "600",
      fontSize: 13,
      marginLeft: 5,
    },
  });
