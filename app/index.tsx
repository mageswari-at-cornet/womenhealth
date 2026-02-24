import React, { useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { MaterialIcons, Feather } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user]);

  if (loading || !user) return <View style={{ flex: 1, backgroundColor: C.background }} />;

  const handleBegin = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/questionnaire");
  };

  return (
    <View style={[{ flex: 1, backgroundColor: C.background }, { paddingTop: topPad }]}>
      <LinearGradient
        colors={["rgba(91,43,238,0.2)", "transparent"]}
        style={styles.gradientTop}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <View style={styles.topBar}>
        <View style={{ width: 40 }} />
        <View style={{ flex: 1 }} />
        <Pressable onPress={toggleTheme} style={[styles.themeBtn, { backgroundColor: C.surface, borderColor: C.border }]}>
          <Feather name={mode === "dark" ? "sun" : "moon"} size={20} color={C.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.content}>
        <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.brandRow}>
          <View style={[styles.logoContainer, { backgroundColor: C.primaryDim }]}>
            <MaterialIcons name="eco" size={28} color={C.primaryLight} />
          </View>
          <Text style={[styles.brandName, { color: C.text }]}>Fertia</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(600)} style={styles.heroSection}>
          <View style={[styles.iconCircle, { backgroundColor: C.primaryDim, borderColor: C.primaryBorder }]}>
            <MaterialIcons name="female" size={48} color={C.primaryLight} />
          </View>
          <View style={[styles.decorDot, { backgroundColor: C.primaryLight }]} />
          <MaterialIcons name="description" size={22} color={C.primaryLight} style={styles.decorIcon} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(600).duration(600)}>
          <Text style={[styles.greeting, { color: C.textSecondary }]}>Hello, {user.name}</Text>
          <Text style={[styles.title, { color: C.text }]}>
            Start Your{"\n"}Fertility Journey
          </Text>
          <Text style={[styles.subtitle, { color: C.textSecondary }]}>
            Our clinical assessment helps identify potential symptoms of PCOS and
            Endometriosis to provide you with personalized insights.
          </Text>
        </Animated.View>
      </View>

      <Animated.View
        entering={FadeInUp.delay(800).duration(600)}
        style={[styles.bottomSection, { paddingBottom: bottomPad + 20 }]}
      >
        <Pressable
          onPress={handleBegin}
          style={({ pressed }) => [
            styles.beginButton,
            { backgroundColor: C.primary },
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
        >
          <Text style={styles.beginText}>Begin Questionnaire</Text>
          <MaterialIcons name="arrow-forward" size={20} color="#fff" />
        </Pressable>

        <View style={styles.secureRow}>
          <Feather name="lock" size={14} color={C.textTertiary} />
          <Text style={[styles.secureText, { color: C.textTertiary }]}>Clinical Grade & Secure</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  gradientTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 300,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  themeBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    borderWidth: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 48,
  },
  logoContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontFamily: "Manrope_700Bold",
    fontSize: 22,
  },
  heroSection: {
    alignItems: "center",
    marginBottom: 40,
    position: "relative",
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  decorDot: {
    position: "absolute",
    top: 8,
    right: "30%",
    width: 10,
    height: 10,
    borderRadius: 5,
    opacity: 0.4,
  },
  decorIcon: {
    position: "absolute",
    bottom: 4,
    left: "28%",
    opacity: 0.5,
  },
  greeting: {
    fontFamily: "Manrope_500Medium",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 8,
  },
  title: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 34,
    lineHeight: 42,
    marginBottom: 16,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "Manrope_400Regular",
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  bottomSection: {
    paddingHorizontal: 24,
    gap: 16,
  },
  beginButton: {
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  beginText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
  secureRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  secureText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
  },
});
