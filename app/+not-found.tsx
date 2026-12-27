import { Link, Stack } from "expo-router";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { es } from "@/i18n/es";
import type { Palette } from "@/theme/colors";
import { useThemedStyles } from "@/theme/useTheme";

export default function NotFoundScreen() {
  const styles = useThemedStyles(createStyles);
  return (
    <>
      <Stack.Screen options={{ title: es.notFound.screenTitle }} />
      <View style={styles.container}>
        <Text style={styles.message}>{es.notFound.message}</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>{es.notFound.goHome}</Text>
        </Link>
      </View>
    </>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
      backgroundColor: colors.background,
    },
    message: {
      fontSize: 16,
      color: colors.textPrimary,
    },
    link: {
      marginTop: 15,
      paddingVertical: 15,
    },
    linkText: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.accentText,
    },
  });
