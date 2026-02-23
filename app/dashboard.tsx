import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

const C = Colors.dark;

const JOURNEY_STAGES = [
  { label: "Questionnaire & Registration", complete: true },
  { label: "Lab Results", complete: false },
  { label: "Tele-consultation", complete: false },
  { label: "Diagnosis", complete: false },
];

const CARDS = [
  {
    icon: "clinical-notes" as const,
    title: "Symptoms",
    status: "Data Populated",
    completion: 100,
    color: C.success,
    route: "/symptoms" as const,
  },
  {
    icon: "biotech" as const,
    title: "Lab Results Portal",
    status: "Pending Review",
    completion: 65,
    color: C.warning,
    route: "/lab-results" as const,
  },
  {
    icon: "psychology" as const,
    title: "Diagnostic Results",
    status: "Locked",
    completion: 0,
    color: C.textTertiary,
    route: null,
  },
  {
    icon: "videocam" as const,
    title: "Tele-consultation",
    status: "Schedule Now",
    completion: 0,
    color: C.info,
    route: "/appointment" as const,
  },
];

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const activeStage = JOURNEY_STAGES.filter((s) => s.complete).length;

  return (
    <ScrollView
      style={[styles.container, { paddingTop: topPad + 12 }]}
      contentContainerStyle={{ paddingBottom: bottomPad + 24 }}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View entering={FadeInDown.duration(400)}>
        <View style={styles.journeyHeader}>
          <Text style={styles.journeyLabel}>Patient Journey</Text>
          <Text style={styles.journeyStage}>Stage {activeStage} of {JOURNEY_STAGES.length}</Text>
        </View>

        <View style={styles.stagesRow}>
          {JOURNEY_STAGES.map((stage, i) => (
            <View key={stage.label} style={styles.stageItem}>
              <View style={[styles.stageCircle, stage.complete && styles.stageCircleComplete]}>
                {stage.complete ? (
                  <MaterialIcons name="check" size={16} color="#fff" />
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
          <Animated.View key={card.title} entering={FadeInDown.delay(i * 100).duration(400)}>
            <Pressable
              onPress={() => {
                if (card.route) {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push(card.route);
                }
              }}
              disabled={!card.route}
              style={({ pressed }) => [
                styles.card,
                !card.route && styles.cardLocked,
                pressed && card.route ? { opacity: 0.85 } : {},
              ]}
            >
              <View style={styles.cardTop}>
                <View style={[styles.cardIconBox, { backgroundColor: `${card.color}15` }]}>
                  <MaterialIcons name={card.icon} size={24} color={card.color} />
                </View>
                {card.route && (
                  <MaterialIcons name="chevron-right" size={22} color={C.textTertiary} />
                )}
                {!card.route && (
                  <MaterialIcons name="lock" size={18} color={C.textTertiary} />
                )}
              </View>
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={[styles.cardStatus, { color: card.color }]}>{card.status}</Text>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${card.completion}%`, backgroundColor: card.color }]} />
              </View>
              <Text style={styles.completionText}>Completion {card.completion}%</Text>
            </Pressable>
          </Animated.View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background, paddingHorizontal: 20 },
  journeyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  journeyLabel: {
    fontFamily: "Manrope_700Bold",
    fontSize: 20,
    color: C.text,
  },
  journeyStage: {
    fontFamily: "Manrope_500Medium",
    fontSize: 13,
    color: C.textSecondary,
  },
  stagesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 28,
  },
  stageItem: {
    alignItems: "center",
    flex: 1,
    position: "relative",
  },
  stageCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.surfaceHighlight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  stageCircleComplete: {
    backgroundColor: C.success,
  },
  stageNum: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 13,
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
    top: 16,
    left: "60%",
    right: "-40%",
    height: 2,
    backgroundColor: C.surfaceHighlight,
  },
  stageLineComplete: { backgroundColor: C.success },
  cardsSection: { gap: 12 },
  card: {
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: C.border,
  },
  cardLocked: {
    opacity: 0.5,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  cardIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 17,
    color: C.text,
    marginBottom: 4,
  },
  cardStatus: {
    fontFamily: "Manrope_500Medium",
    fontSize: 13,
    marginBottom: 12,
  },
  progressBarBg: {
    height: 4,
    borderRadius: 2,
    backgroundColor: C.surfaceHighlight,
    marginBottom: 8,
  },
  progressBarFill: {
    height: 4,
    borderRadius: 2,
  },
  completionText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
  },
});
