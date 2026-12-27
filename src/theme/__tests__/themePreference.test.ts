import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  THEME_PREFERENCE_STORAGE_KEY,
  getThemePreference,
  loadThemePreference,
  nextThemePreference,
  parseStoredThemePreference,
  resetThemePreferenceStoreForTests,
  saveThemePreference,
} from "@/theme/themePreference";
import { resolveColorScheme } from "@/theme/useTheme";

describe("nextThemePreference", () => {
  it("cycles system → light → dark → system", () => {
    expect(nextThemePreference("system")).toBe("light");
    expect(nextThemePreference("light")).toBe("dark");
    expect(nextThemePreference("dark")).toBe("system");
  });
});

describe("parseStoredThemePreference", () => {
  it.each(["system", "light", "dark"] as const)("reads back %s", (pref) => {
    expect(parseStoredThemePreference(JSON.stringify(pref))).toBe(pref);
  });

  it.each([
    ["nothing stored", null],
    ["corrupt JSON", "{not json"],
    ["an unknown value", '"sepia"'],
    ["a number", "1"],
  ])("falls back to system for %s", (_label, raw) => {
    expect(parseStoredThemePreference(raw)).toBe("system");
  });
});

describe("resolveColorScheme", () => {
  it("follows the device when set to system", () => {
    expect(resolveColorScheme("system", "dark")).toBe("dark");
    expect(resolveColorScheme("system", "light")).toBe("light");
  });

  it("treats an unknown device scheme as light", () => {
    expect(resolveColorScheme("system", null)).toBe("light");
    expect(resolveColorScheme("system", undefined)).toBe("light");
  });

  it("lets an explicit choice override the device", () => {
    expect(resolveColorScheme("light", "dark")).toBe("light");
    expect(resolveColorScheme("dark", "light")).toBe("dark");
  });
});

describe("theme preference store", () => {
  beforeEach(async () => {
    resetThemePreferenceStoreForTests();
    await AsyncStorage.clear();
  });

  it("starts on system when nothing is stored", async () => {
    await loadThemePreference();
    expect(getThemePreference()).toBe("system");
  });

  it("survives a restart: a chosen theme is read back", async () => {
    await loadThemePreference();
    saveThemePreference("dark");
    expect(await AsyncStorage.getItem(THEME_PREFERENCE_STORAGE_KEY)).toBe(
      '"dark"',
    );

    resetThemePreferenceStoreForTests();
    expect(getThemePreference()).toBe("system");
    await loadThemePreference();
    expect(getThemePreference()).toBe("dark");
  });
});
