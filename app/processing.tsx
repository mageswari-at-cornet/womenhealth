import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/contexts/ThemeContext";

const STEPS = [
  { icon: "favorite-border" as const, label: "Symptoms", desc: "Mapping 12 indicators..." },
  { icon: "science" as const, label: "Lab Results", desc: "Synchronizing history..." },
  { icon: "image-search" as const, label: "Radiology", desc: "Waiting..." },
  { icon: "assignment-turned-in" as const, label: "Diagnosis", desc: "Awaiting clinical logic..." },
];

export default function ProcessingScreen() {
  const { colors: C } = useTheme();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];
    STEPS.forEach((_, i) => {
      timers.push(
        setTimeout(() => {
          setActiveStep(i + 1);
          Haptics.selectionAsync();
        }, (i + 1) * 1200)
      );
    });

    timers.push(
      setTimeout(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace("/dashboard");
      }, (STEPS.length + 1) * 1200)
    );

    return () => timers.forEach(clearTimeout);
  }, []);

  const styles = createStyles(C);

  return (
    <View style={[styles.container, { paddingTop: topPad + 60 }]}>
      <Animated.View entering={FadeIn.duration(500)} style={styles.header}>
        <View style={styles.iconCircle}>
          <MaterialIcons name="psychology" size={36} color={C.primaryLight} />
        </View>
        <Text style={styles.title}>Mapping your profile...</Text>
        <Text style={styles.subtitle}>
          Our clinical engine is organizing your responses into your fertility health record.
        </Text>
      </Animated.View>

      <View style={styles.stepsContainer}>
        {STEPS.map((step, i) => {
          const isComplete = activeStep > i;
          const isActive = activeStep === i;

          return (
            <Animated.View
              key={step.label}
              entering={FadeInDown.delay(i * 200).duration(400)}
              style={[
                styles.stepRow,
                isComplete && styles.stepRowComplete,
                isActive && styles.stepRowActive,
              ]}
            >
              <View style={[styles.stepIcon, isComplete && styles.stepIconComplete]}>
                {isComplete ? (
                  <MaterialIcons name="check-circle" size={22} color={C.success} />
                ) : isActive ? (
                  <ActivityIndicator size="small" color={C.primaryLight} />
                ) : (
                  <MaterialIcons name={step.icon} size={22} color={C.textTertiary} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.stepLabel, isComplete && styles.stepLabelComplete]}>
                  {step.label}
                </Text>
                <Text style={styles.stepDesc}>
                  {isComplete ? "Complete" : step.desc}
                </Text>
              </View>
            </Animated.View>
          );
        })}
      </View>

      <Text style={styles.footerText}>This usually takes less than 10 seconds</Text>
    </View>
  );
}

const createStyles = (C: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 48,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.primaryDim,
    borderWidth: 1,
    borderColor: C.primaryBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  title: {
    fontFamily: "Manrope_700Bold",
    fontSize: 22,
    color: C.text,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: "Manrope_400Regular",
    fontSize: 14,
    color: C.textSecondary,
    textAlign: "center",
    lineHeight: 21,
  },
  stepsContainer: {
    gap: 10,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: C.surface,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  stepRowComplete: {
    borderColor: "rgba(34, 197, 94, 0.2)",
    backgroundColor: "rgba(34, 197, 94, 0.05)",
  },
  stepRowActive: {
    borderColor: C.primaryBorder,
    backgroundColor: C.primaryDim,
  },
  stepIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.surfaceHighlight,
    alignItems: "center",
    justifyContent: "center",
  },
  stepIconComplete: {
    backgroundColor: C.successDim,
  },
  stepLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  stepLabelComplete: {
    color: C.success,
  },
  stepDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    marginTop: 2,
  },
  footerText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textTertiary,
    textAlign: "center",
    marginTop: 32,
  },
});
