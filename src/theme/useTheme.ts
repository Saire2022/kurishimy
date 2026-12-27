import { useMemo } from "react";
import { useColorScheme } from "react-native";
import { paletteFor, type ColorScheme, type Palette } from "./colors";
import { useThemePreference, type ThemePreference } from "./themePreference";

export function resolveColorScheme(
  preference: ThemePreference,
  system: ColorScheme | null | undefined,
): ColorScheme {
  if (preference !== "system") return preference;
  return system === "dark" ? "dark" : "light";
}

interface Theme {
  colors: Palette;
  /** The scheme in effect after the user's override. */
  scheme: ColorScheme;
  preference: ThemePreference;
}

/** The active palette: the device scheme unless the user overrode it. */
export function useTheme(): Theme {
  const system = useColorScheme();
  const preference = useThemePreference();
  const scheme = resolveColorScheme(preference, system);
  return { colors: paletteFor(scheme), scheme, preference };
}

/**
 * Styles built from the active palette. Define the factory at module level;
 * it runs again only when the scheme changes, since each palette is a single
 * constant object.
 */
export function useThemedStyles<T>(factory: (colors: Palette) => T): T {
  const { colors } = useTheme();
  return useMemo(() => factory(colors), [factory, colors]);
}
