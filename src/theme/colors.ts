/**
 * Light and dark palettes with the same keys. Components never import a
 * palette directly: they read the active one from `useTheme()`.
 *
 * Every text/background pair is checked against WCAG AA in
 * __tests__/colors.test.ts, so a new colour that fails contrast fails CI.
 */
export interface Palette {
  /** Brand orange as a fill: buttons, progress bars, icons on a tint. */
  primary: string;
  /** Pale tint of the brand colour, behind icons and pill buttons. */
  primaryLight: string;
  /** Brand orange as text. Darker than `primary` in light, so it can be read. */
  accentText: string;
  /** Icons and text drawn on a `primary` fill. */
  onPrimary: string;
  /** Read portion of the sentence being spoken. */
  activeWord: string;
  /** Behind the active sentence while paused, as a bookmark. */
  activeWordBg: string;
  /** Sentences already spoken. Dimmer than `textPrimary` but still AA. */
  completedWord: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  /** Screen background. */
  background: string;
  /** Reading panel background. */
  surface: string;
  /** Raised cards (chapter list, playback controls). */
  card: string;
  stop: string;
  success: string;
  sliderTrack: string;
  divider: string;
  shadow: string;
}

export const lightColors: Palette = {
  primary: "#FF8A00",
  primaryLight: "#FFF1E0",
  accentText: "#B45309",
  // Dark brand brown: white on #FF8A00 is only 2.4:1.
  onPrimary: "#4A2C1A",
  activeWord: "#B45309",
  activeWordBg: "#FFF1E0",
  completedWord: "#767676",
  textPrimary: "#3A3A3A",
  textSecondary: "#666666",
  textMuted: "#6B6B6B",
  background: "#FFFFFF",
  surface: "#FFFFFF",
  card: "#FFFFFF",
  stop: "#D32F2F",
  success: "#1F7A45",
  sliderTrack: "#EEEEEE",
  divider: "#E0E0E0",
  shadow: "#000000",
};

// Warm near-black rather than neutral grey, so the dark scheme stays close to
// the brand's brown (brandDeep) instead of looking like a generic dark mode.
export const darkColors: Palette = {
  primary: "#FF9A2E",
  primaryLight: "#3A2614",
  accentText: "#FFA94D",
  onPrimary: "#16110D",
  activeWord: "#FFA94D",
  activeWordBg: "#3A2614",
  completedWord: "#8F857C",
  textPrimary: "#ECE5DD",
  textSecondary: "#C8BEB4",
  textMuted: "#A69A8F",
  background: "#16110D",
  surface: "#16110D",
  card: "#221A14",
  stop: "#FF6B6B",
  success: "#4CC27F",
  sliderTrack: "#3A302A",
  divider: "#3A302A",
  shadow: "#000000",
};

export type ColorScheme = "light" | "dark";

export function paletteFor(scheme: ColorScheme): Palette {
  return scheme === "dark" ? darkColors : lightColors;
}

/**
 * Launcher/splash backdrop the gold mark sits on. Not part of the palettes:
 * it is fixed native artwork, mirrored in app.json and tools/icons.
 */
export const brandDeep = "#4A2C1A";
