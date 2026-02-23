import React from "react";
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
import Animated, {
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

const C = Colors.dark;

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleBegin = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/questionnaire");
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <LinearGradient
        colors={["rgba(91,43,238,0.2)", "transparent"]}
        style={styles.gradientTop}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <View style={styles.content}>
        <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.brandRow}>
          <View style={styles.logoContainer}>
            <MaterialIcons name="eco" size={28} color={C.primaryLight} />
          </View>
          <Text style={styles.brandName}>Fertia</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(600)} style={styles.heroSection}>
          <View style={styles.iconCircle}>
            <MaterialIcons name="female" size={48} color={C.primaryLight} />
          </View>
          <View style={styles.decorDot} />
          <MaterialIcons
            name="clinical-notes"
            size={22}
            color={C.primaryLight}
            style={styles.decorIcon}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(600).duration(600)}>
          <Text style={styles.title}>
            Start Your{"\n"}Fertility Journey
          </Text>
          <Text style={styles.subtitle}>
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
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
        >
          <Text style={styles.beginText}>Begin Questionnaire</Text>
          <MaterialIcons name="arrow-forward" size={20} color="#fff" />
        </Pressable>

        <View style={styles.secureRow}>
          <Feather name="lock" size={14} color={C.textTertiary} />
          <Text style={styles.secureText}>Clinical Grade & Secure</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  gradientTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 300,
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
    backgroundColor: C.primaryDim,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontFamily: "Manrope_700Bold",
    fontSize: 22,
    color: C.text,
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
    backgroundColor: C.primaryDim,
    borderWidth: 1,
    borderColor: C.primaryBorder,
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
    backgroundColor: C.primaryLight,
    opacity: 0.4,
  },
  decorIcon: {
    position: "absolute",
    bottom: 4,
    left: "28%",
    opacity: 0.5,
  },
  title: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 34,
    color: C.text,
    lineHeight: 42,
    marginBottom: 16,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "Manrope_400Regular",
    fontSize: 15,
    color: C.textSecondary,
    lineHeight: 23,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  bottomSection: {
    paddingHorizontal: 24,
    gap: 16,
  },
  beginButton: {
    backgroundColor: C.primary,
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
    color: C.textTertiary,
  },
});
