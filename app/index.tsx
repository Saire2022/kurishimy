import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Logo } from "@/components/ui/Logo";
import type { ChapterContent } from "@/types/lesson";
import { getChapterIds, loadChapter } from "@/content/chapters/registry";
import { formatTime } from "@/utils/formatTime";
import type { Palette } from "@/theme/colors";
import { useTheme, useThemedStyles } from "@/theme/useTheme";
import {
  nextThemePreference,
  saveThemePreference,
  type ThemePreference,
} from "@/theme/themePreference";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { progressFraction } from "@/features/progress/progress";
import { useProgress } from "@/features/progress/progressStore";
import { es } from "@/i18n/es";

/** Icon for each theme setting: what the app looks like now. */
const THEME_ICONS: Record<ThemePreference, keyof typeof Ionicons.glyphMap> = {
  system: "phone-portrait-outline",
  light: "sunny-outline",
  dark: "moon-outline",
};

export default function Index() {
  const router = useRouter();
  const { colors, preference } = useTheme();
  const styles = useThemedStyles(createStyles);

  const chapters = getChapterIds()
    .map((id) => loadChapter(id))
    .filter((c): c is ChapterContent => c !== null);

  const { byChapter } = useProgress();
  const openChapter = (chapterId: string) => {
    router.push({ pathname: "/lesson/[chapterId]", params: { chapterId } });
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          style={styles.themeButton}
          onPress={() => saveThemePreference(nextThemePreference(preference))}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={es.theme.label(es.theme.modes[preference])}
          accessibilityHint={es.theme.hint}
        >
          <Ionicons
            name={THEME_ICONS[preference]}
            size={18}
            color={colors.accentText}
          />
          <Text style={styles.themeButtonText}>
            {es.theme.modes[preference]}
          </Text>
        </TouchableOpacity>

        <View style={styles.hero}>
          <Logo width={150} height={150} />
          <Text style={styles.title}>{es.appName}</Text>
          <Text style={styles.tagline}>{es.home.tagline}</Text>
          <Text style={styles.description}>{es.home.description}</Text>
        </View>

        <Text style={styles.sectionTitle}>{es.home.chaptersTitle}</Text>

        {chapters.map((chapter) => {
          const saved = byChapter[chapter.meta.id];
          const fraction = progressFraction(saved, chapter.meta.durationMs);
          return (
            <TouchableOpacity
              key={chapter.meta.id}
              style={styles.chapterCard}
              onPress={() => openChapter(chapter.meta.id)}
              activeOpacity={0.85}
            >
              <View style={styles.chapterIcon}>
                <Ionicons name="headset" size={26} color={colors.accentText} />
              </View>
              <View style={styles.chapterInfo}>
                <Text style={styles.chapterNumber}>
                  {es.lesson.chapterLabel(chapter.meta.chapterNumber)}
                </Text>
                <Text style={styles.chapterTitle} numberOfLines={2}>
                  {chapter.meta.title}
                </Text>
                <View style={styles.chapterMeta}>
                  <Ionicons
                    name="time-outline"
                    size={14}
                    color={colors.textMuted}
                  />
                  <Text style={styles.chapterDuration}>
                    {saved && saved.positionMs > 0
                      ? `${formatTime(saved.positionMs)} / `
                      : ""}
                    {formatTime(chapter.meta.durationMs)}
                  </Text>
                  {saved?.completed && (
                    <View style={styles.completedBadge}>
                      <Ionicons
                        name="checkmark-circle"
                        size={15}
                        color={colors.success}
                      />
                      <Text style={styles.completedText}>
                        {es.home.completed}
                      </Text>
                    </View>
                  )}
                </View>
                {fraction > 0 && (
                  <View style={styles.chapterProgress}>
                    <ProgressBar fraction={fraction} />
                  </View>
                )}
              </View>
              <View style={styles.playBadge}>
                <Ionicons name="play" size={18} color={colors.onPrimary} />
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: 24,
      paddingBottom: 48,
    },
    themeButton: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-end",
      backgroundColor: colors.primaryLight,
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 16,
    },
    themeButtonText: {
      color: colors.accentText,
      fontWeight: "600",
      fontSize: 13,
      marginLeft: 6,
    },
    hero: {
      alignItems: "center",
      marginBottom: 32,
    },
    title: {
      fontSize: 34,
      fontWeight: "bold",
      color: colors.textPrimary,
      marginTop: 12,
    },
    tagline: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.accentText,
      marginTop: 6,
    },
    description: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.textMuted,
      textAlign: "center",
      marginTop: 12,
      paddingHorizontal: 8,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.textPrimary,
      marginBottom: 12,
    },
    chapterCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    chapterIcon: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
    },
    chapterInfo: {
      flex: 1,
      marginRight: 12,
    },
    chapterNumber: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.accentText,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    chapterTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.textPrimary,
      marginTop: 2,
    },
    chapterMeta: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 4,
    },
    chapterDuration: {
      fontSize: 13,
      color: colors.textMuted,
      marginLeft: 4,
    },
    completedBadge: {
      flexDirection: "row",
      alignItems: "center",
      marginLeft: 12,
    },
    completedText: {
      fontSize: 13,
      color: colors.success,
      marginLeft: 3,
    },
    chapterProgress: {
      marginTop: 8,
    },
    playBadge: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
  });
