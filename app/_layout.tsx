import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo } from "react";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
  type Theme as NavigationTheme,
} from "@react-navigation/native";
import { es } from "@/i18n/es";
import { useTheme } from "@/theme/useTheme";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });
  const { colors, scheme } = useTheme();

  // Headers, screen backgrounds and transitions come from the navigation
  // theme, so they follow the app's palette rather than the library's.
  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = scheme === "dark" ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.accentText,
        background: colors.background,
        card: colors.background,
        text: colors.textPrimary,
        border: colors.divider,
        notification: colors.primary,
      },
    };
  }, [scheme, colors]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ headerShown: false, title: es.home.screenTitle }}
        />
        <Stack.Screen name="+not-found" />
      </Stack>
      {/* Follows the in-app override, which "auto" (device setting) would not. */}
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
    </ThemeProvider>
  );
}
