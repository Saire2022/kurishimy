import { createPreferenceStore } from "@/lib/createPreferenceStore";

/** "system" follows the device setting; the others override it. */
export type ThemePreference = "system" | "light" | "dark";

/** The order the theme button cycles through. */
export const THEME_PREFERENCES: readonly ThemePreference[] = [
  "system",
  "light",
  "dark",
];

export const DEFAULT_THEME_PREFERENCE: ThemePreference = "system";

export function nextThemePreference(pref: ThemePreference): ThemePreference {
  const index = THEME_PREFERENCES.indexOf(pref);
  return THEME_PREFERENCES[(index + 1) % THEME_PREFERENCES.length];
}

export function parseStoredThemePreference(
  raw: string | null,
): ThemePreference {
  if (raw === null) return DEFAULT_THEME_PREFERENCE;
  try {
    const value: unknown = JSON.parse(raw);
    return THEME_PREFERENCES.includes(value as ThemePreference)
      ? (value as ThemePreference)
      : DEFAULT_THEME_PREFERENCE;
  } catch {
    return DEFAULT_THEME_PREFERENCE;
  }
}

/** Versioned so a future change of shape can migrate instead of misread. */
export const THEME_PREFERENCE_STORAGE_KEY = "kurishimy:themePreference:v1";

const store = createPreferenceStore({
  key: THEME_PREFERENCE_STORAGE_KEY,
  defaultValue: DEFAULT_THEME_PREFERENCE,
  parse: parseStoredThemePreference,
  label: "theme",
});

export const loadThemePreference = store.load;
export const getThemePreference = store.get;
export const saveThemePreference = store.save;
/** The chosen theme override; re-renders when it changes. */
export const useThemePreference = store.use;
export const resetThemePreferenceStoreForTests = store.resetForTests;
