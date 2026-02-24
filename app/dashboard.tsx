import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { MaterialIcons, Feather } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/contexts/ThemeContext";

const MAPPING_STEPS = [
  { icon: "favorite-border" as const, label: "Symptoms", desc: "Mapping 12 indicators..." },
  { icon: "science" as const, label: "Lab Results", desc: "Synchronizing history..." },
  { icon: "image-search" as const, label: "Radiology", desc: "Waiting..." },
  { icon: "assignment-turned-in" as const, label: "Diagnosis", desc: "Awaiting clinical logic..." },
];

const JOURNEY_STAGES = [
  { label: "Questionnaire", complete: true },
  { label: "Symptoms", complete: false },
  { label: "Lab Results", complete: false },
  { label: "Diagnosis", complete: false },
];

const getCards = (C: any) => [
  {
    icon: "fact-check" as const,
    title: "Symptoms Review",
    status: "Review & Confirm",
    color: C.success,
    route: "/symptoms" as const,
  },
  {
    icon: "biotech" as const,
    title: "Lab Results Portal",
    status: "Enter Results",
    color: C.warning,
    route: "/lab-results" as const,
  },
  {
    icon: "psychology" as const,
    title: "Diagnostic Analysis",
    status: "View Analysis",
    color: C.primaryLight,
    route: "/diagnostics" as const,
  },
  {
    icon: "videocam" as const,
    title: "Tele-consultation",
    status: "Schedule Now",
    color: C.info,
    route: "/appointment" as const,
  },
];

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const styles = createStyles(C);
  const CARDS = getCards(C);
  const scrollRef = useRef<ScrollView>(null);

  const [mappingDone, setMappingDone] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });

    const timers: NodeJS.Timeout[] = [];
    MAPPING_STEPS.forEach((_, i) => {
      timers.push(
        setTimeout(() => {
          setActiveStep(i + 1);
          Haptics.selectionAsync();
        }, (i + 1) * 1000)
      );
    });
    timers.push(
      setTimeout(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setMappingDone(true);
      }, (MAPPING_STEPS.length + 1) * 1000)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Patient Journey</Text>
        <Pressable onPress={toggleTheme} style={{ padding: 8 }}>
          <Feather name={mode === "dark" ? "sun" : "moon"} size={22} color={C.text} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scrollArea}
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {!mappingDone && (
          <Animated.View entering={FadeIn.duration(400)}>
            <View style={styles.mappingSection}>
              <View style={styles.mappingHeader}>
                <View style={styles.mappingIconCircle}>
                  <MaterialIcons name="psychology" size={28} color={C.primaryLight} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.mappingTitle}>Mapping your profile...</Text>
                  <Text style={styles.mappingSubtitle}>Organizing your responses into your health record</Text>
                </View>
              </View>

              <View style={styles.mappingSteps}>
                {MAPPING_STEPS.map((step, i) => {
                  const isComplete = activeStep > i;
                  const isActive = activeStep === i;
                  return (
                    <Animated.View
                      key={step.label}
                      entering={FadeInDown.delay(i * 150).duration(300)}
                      style={[styles.mappingStepRow, isComplete && styles.mappingStepComplete, isActive && styles.mappingStepActive]}
                    >
                      <View style={[styles.mappingStepIcon, isComplete && styles.mappingStepIconDone]}>
                        {isComplete ? (
                          <MaterialIcons name="check-circle" size={20} color={C.success} />
                        ) : isActive ? (
                          <ActivityIndicator size="small" color={C.primaryLight} />
                        ) : (
                          <MaterialIcons name={step.icon} size={20} color={C.textTertiary} />
                        )}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.mappingStepLabel, isComplete && { color: C.success }]}>{step.label}</Text>
                        <Text style={styles.mappingStepDesc}>{isComplete ? "Complete" : step.desc}</Text>
                      </View>
                    </Animated.View>
                  );
                })}
              </View>
            </View>
          </Animated.View>
        )}

        {mappingDone && (
          <Animated.View entering={FadeInDown.duration(400)}>
            <View style={styles.completeBanner}>
              <MaterialIcons name="check-circle" size={24} color={C.success} />
              <View style={{ flex: 1 }}>
                <Text style={styles.completeTitle}>Profile Mapping Complete</Text>
                <Text style={styles.completeDesc}>Your health record has been organized successfully</Text>
              </View>
            </View>
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(mappingDone ? 100 : 0).duration(400)}>
          <View style={styles.journeyHeader}>
            <Text style={styles.journeyLabel}>Progress Overview</Text>
          </View>

          <View style={styles.stagesRow}>
            {JOURNEY_STAGES.map((stage, i) => (
              <View key={stage.label} style={styles.stageItem}>
                <View style={[styles.stageCircle, stage.complete && styles.stageCircleComplete]}>
                  {stage.complete ? (
                    <MaterialIcons name="check" size={14} color="#fff" />
                  ) : (
                    <Text style={styles.stageNum}>{i + 1}</Text>
                  )}
                </View>
                <Text style={[styles.stageLabel, stage.complete && styles.stageLabelActive]} numberOfLines={2}>
                  {stage.label}
                </Text>
                {i < JOURNEY_STAGES.length - 1 && (
                  <View style={[styles.stageLine, stage.complete && styles.stageLineComplete]} />
                )}
              </View>
            ))}
          </View>
        </Animated.View>

        <View style={styles.cardsSection}>
          {CARDS.map((card, i) => (
            <Animated.View key={card.title} entering={FadeInDown.delay((mappingDone ? 200 : 0) + i * 80).duration(400)}>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push(card.route);
                }}
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.cardTop}>
                  <View style={[styles.cardIconBox, { backgroundColor: `${card.color}15` }]}>
                    <MaterialIcons name={card.icon} size={24} color={card.color} />
                  </View>
                  <MaterialIcons name="chevron-right" size={22} color={C.textTertiary} />
                </View>
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={[styles.cardStatus, { color: card.color }]}>{card.status}</Text>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 12 }]}>
        <View style={styles.footerButtons}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.footerBack, pressed && { opacity: 0.7 }]}
          >
            <Feather name="arrow-left" size={18} color={C.textSecondary} />
            <Text style={styles.footerBackText}>Back</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/symptoms");
            }}
            style={({ pressed }) => [styles.footerNext, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
          >
            <Text style={styles.footerNextText}>Start Review</Text>
            <MaterialIcons name="arrow-forward" size={20} color="#fff" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const createStyles = (C: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontFamily: "Manrope_700Bold",
    fontSize: 18,
    color: C.text,
    textAlign: "center",
  },
  scrollArea: { flex: 1, paddingHorizontal: 20 },

  mappingSection: {
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.primaryBorder,
  },
  mappingHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  mappingIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.primaryDim,
    alignItems: "center",
    justifyContent: "center",
  },
  mappingTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 16,
    color: C.text,
  },
  mappingSubtitle: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textSecondary,
    marginTop: 2,
  },
  mappingSteps: { gap: 6 },
  mappingStepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.surfaceHighlight,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  mappingStepComplete: {
    borderColor: "rgba(34, 197, 94, 0.2)",
    backgroundColor: "rgba(34, 197, 94, 0.05)",
  },
  mappingStepActive: {
    borderColor: C.primaryBorder,
    backgroundColor: C.primaryDim,
  },
  mappingStepIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  mappingStepIconDone: { backgroundColor: C.successDim },
  mappingStepLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 14,
    color: C.text,
  },
  mappingStepDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 11,
    color: C.textTertiary,
    marginTop: 1,
  },

  completeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: C.successDim,
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: `${C.success}30`,
  },
  completeTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 15,
    color: C.success,
  },
  completeDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textSecondary,
    marginTop: 2,
  },

  journeyHeader: {
    marginBottom: 16,
  },
  journeyLabel: {
    fontFamily: "Manrope_700Bold",
    fontSize: 18,
    color: C.text,
  },
  stagesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 24,
  },
  stageItem: {
    alignItems: "center",
    flex: 1,
    position: "relative",
  },
  stageCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: C.surfaceHighlight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  stageCircleComplete: { backgroundColor: C.success },
  stageNum: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 12,
    color: C.textTertiary,
  },
  stageLabel: {
    fontFamily: "Manrope_400Regular",
    fontSize: 10,
    color: C.textTertiary,
    textAlign: "center",
    lineHeight: 14,
  },
  stageLabelActive: { color: C.text },
  stageLine: {
    position: "absolute",
    top: 15,
    left: "60%",
    right: "-40%",
    height: 2,
    backgroundColor: C.surfaceHighlight,
  },
  stageLineComplete: { backgroundColor: C.success },

  cardsSection: { gap: 10 },
  card: {
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  cardIconBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 16,
    color: C.text,
    marginBottom: 4,
  },
  cardStatus: {
    fontFamily: "Manrope_500Medium",
    fontSize: 13,
  },

  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: C.background,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  footerButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  footerBack: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  footerBackText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
    color: C.textSecondary,
  },
  footerNext: {
    flex: 1,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  footerNextText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
