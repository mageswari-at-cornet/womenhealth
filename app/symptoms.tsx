import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Platform,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { MaterialIcons, Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Colors from "@/constants/colors";

const C = Colors.dark;

interface SymptomToggle {
  id: string;
  label: string;
  desc: string;
  enabled: boolean;
  severity?: number;
  linked: boolean;
}

const DEFAULT_SYMPTOMS: SymptomToggle[] = [
  { id: "irregular", label: "Irregular Periods", desc: "Cycles longer than 35 days", enabled: true, linked: true },
  { id: "painful", label: "Painful Periods", desc: "Severity of cramps during cycle", enabled: true, severity: 7, linked: true },
  { id: "acne", label: "Acne", desc: "Persistent or adult-onset acne", enabled: true, linked: true },
  { id: "facial_hair", label: "Facial Hair Growth", desc: "Excessive growth (Hirsutism)", enabled: true, linked: true },
  { id: "weight", label: "Weight Gain", desc: "Unexplained or difficult to manage", enabled: true, linked: true },
  { id: "hair_thin", label: "Hair Thinning", desc: "Scalp hair loss or thinning", enabled: true, linked: true },
  { id: "anxiety", label: "Anxiety & Stress", desc: "General levels of emotional strain", enabled: false, severity: 5, linked: true },
  { id: "mood", label: "Mood Swings", desc: "Sudden changes in emotional state", enabled: false, linked: true },
  { id: "pigment", label: "Skin Pigmentation", desc: "Darkening of skin patches", enabled: false, linked: true },
];

export default function SymptomsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [symptoms, setSymptoms] = useState<SymptomToggle[]>(DEFAULT_SYMPTOMS);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem("questionnaire");
      if (raw) {
        const data = JSON.parse(raw);
        const ps = data.physicalSymptoms || [];
        setSymptoms((prev) =>
          prev.map((s) => {
            if (s.id === "irregular" && data.cycleType === "Irregular") return { ...s, enabled: true };
            if (s.id === "painful") return { ...s, severity: data.painLevel || 7, enabled: data.painLevel > 3 };
            if (s.id === "acne") return { ...s, enabled: ps.includes("acne") };
            if (s.id === "facial_hair") return { ...s, enabled: ps.includes("hirsutism") };
            if (s.id === "weight") return { ...s, enabled: ps.includes("weight") };
            if (s.id === "hair_thin") return { ...s, enabled: ps.includes("hair") };
            if (s.id === "mood") return { ...s, enabled: ps.includes("mood_swings") };
            if (s.id === "pigment") return { ...s, enabled: ps.includes("skin_darkening") };
            return s;
          })
        );
      }
    })();
  }, []);

  const toggleSymptom = (id: string) => {
    Haptics.selectionAsync();
    setSymptoms((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const enabledCount = symptoms.filter((s) => s.enabled).length;
  const pcosScore = Math.min(95, Math.round(40 + enabledCount * 6.5));
  const endoScore = Math.max(5, Math.round(35 - enabledCount * 3));

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Symptoms Review</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: bottomPad + 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.infoBanner}>
          <MaterialIcons name="info" size={18} color={C.info} />
          <Text style={styles.infoText}>
            Data below has been pre-populated from your questionnaire. Please review and adjust any values that have changed.
          </Text>
        </View>

        {symptoms.map((sym, i) => (
          <Animated.View key={sym.id} entering={FadeInDown.delay(i * 50).duration(300)}>
            <View style={styles.symptomRow}>
              <View style={{ flex: 1 }}>
                <View style={styles.symptomHeader}>
                  <Text style={styles.symptomLabel}>{sym.label}</Text>
                  {sym.linked && (
                    <View style={styles.linkedBadge}>
                      <MaterialIcons name="link" size={12} color={C.primaryLight} />
                      <Text style={styles.linkedText}>Mapped from Questionnaire</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.symptomDesc}>{sym.desc}</Text>
                {sym.severity !== undefined && sym.enabled && (
                  <View style={styles.severityRow}>
                    <Text style={styles.severityValue}>{sym.severity}/10</Text>
                    <View style={styles.severityBar}>
                      <View style={[styles.severityFill, { width: `${sym.severity * 10}%` }]} />
                    </View>
                  </View>
                )}
              </View>
              <Switch
                value={sym.enabled}
                onValueChange={() => toggleSymptom(sym.id)}
                trackColor={{ false: C.surfaceHighlight, true: C.primaryDim }}
                thumbColor={sym.enabled ? C.primaryLight : C.textTertiary}
              />
            </View>
          </Animated.View>
        ))}

        <View style={styles.likelihoodSection}>
          <Text style={styles.likelihoodTitle}>Preliminary Condition Likelihood</Text>

          <View style={styles.likelihoodCard}>
            <View style={styles.likelihoodRow}>
              <Text style={styles.likelihoodLabel}>PCOS Indicators</Text>
              <Text style={[styles.likelihoodValue, { color: pcosScore > 60 ? C.error : C.warning }]}>
                {pcosScore > 60 ? "High" : "Moderate"} ({pcosScore}%)
              </Text>
            </View>
            <View style={styles.likelihoodBar}>
              <View style={[styles.likelihoodFill, { width: `${pcosScore}%`, backgroundColor: pcosScore > 60 ? C.error : C.warning }]} />
            </View>
          </View>

          <View style={styles.likelihoodCard}>
            <View style={styles.likelihoodRow}>
              <Text style={styles.likelihoodLabel}>Endometriosis Indicators</Text>
              <Text style={[styles.likelihoodValue, { color: C.success }]}>
                Low ({endoScore}%)
              </Text>
            </View>
            <View style={styles.likelihoodBar}>
              <View style={[styles.likelihoodFill, { width: `${endoScore}%`, backgroundColor: C.success }]} />
            </View>
          </View>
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
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/lab-results");
            }}
            style={({ pressed }) => [styles.footerNext, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
          >
            <Text style={styles.footerNextText}>Lab Results</Text>
            <MaterialIcons name="arrow-forward" size={20} color="#fff" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: C.infoDim,
    borderRadius: 8,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(59, 130, 246, 0.2)",
  },
  infoText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textSecondary,
    flex: 1,
    lineHeight: 19,
  },
  symptomRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.border,
    gap: 12,
  },
  symptomHeader: {
    gap: 6,
    marginBottom: 2,
  },
  symptomLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  linkedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  linkedText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 11,
    color: C.primaryLight,
  },
  symptomDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    marginTop: 2,
  },
  severityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 8,
  },
  severityValue: {
    fontFamily: "Manrope_700Bold",
    fontSize: 14,
    color: C.warning,
  },
  severityBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.surfaceHighlight,
  },
  severityFill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: C.warning,
  },
  likelihoodSection: {
    marginTop: 24,
    gap: 12,
  },
  likelihoodTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 16,
    color: C.text,
    marginBottom: 4,
  },
  likelihoodCard: {
    backgroundColor: C.surface,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  likelihoodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  likelihoodLabel: {
    fontFamily: "Manrope_500Medium",
    fontSize: 14,
    color: C.text,
  },
  likelihoodValue: {
    fontFamily: "Manrope_700Bold",
    fontSize: 14,
  },
  likelihoodBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: C.surfaceHighlight,
  },
  likelihoodFill: {
    height: 6,
    borderRadius: 3,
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
