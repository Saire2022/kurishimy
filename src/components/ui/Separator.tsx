import { View, StyleSheet } from "react-native";
import type { Palette } from "@/theme/colors";
import { useThemedStyles } from "@/theme/useTheme";

export default function Separator() {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <View style={styles.handle} />
    </View>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      alignItems: "center",
      justifyContent: "center",
      alignSelf: "stretch",
      paddingVertical: 8,
    },
    handle: {
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.divider,
    },
  });
