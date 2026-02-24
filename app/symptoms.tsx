import React, { useState, useEffect, useRef } from "react";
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
import { MaterialIcons, Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "@/contexts/ThemeContext";

interface SymptomItem {
  id: string;
  label: string;
  desc: string;
  checked: boolean;
  severity?: number;
}

const DEFAULT_SYMPTOMS: SymptomItem[] = [
  { id: "irregular", label: "Irregular Periods", desc: "Cycles longer than 35 days or unpredictable", checked: false },
  { id: "painful", label: "Painful Periods", desc: "Moderate to severe cramps during cycle", checked: false, severity: 0 },
  { id: "acne", label: "Acne", desc: "Persistent or adult-onset acne", checked: false },
  { id: "facial_hair", label: "Facial Hair Growth", desc: "Excessive growth (Hirsutism)", checked: false },
  { id: "weight", label: "Unexplained Weight Gain", desc: "Difficulty losing or managing weight", checked: false },
  { id: "hair_thin", label: "Hair Thinning", desc: "Scalp hair loss or thinning", checked: false },
  { id: "fatigue", label: "Chronic Fatigue", desc: "Persistent tiredness unrelated to sleep", checked: false },
  { id: "skin_darkening", label: "Skin Darkening", desc: "Dark patches on neck, groin, or underarms", checked: false },
  { id: "mood", label: "Mood Swings", desc: "Sudden changes in emotional state", checked: false },
  { id: "headaches", label: "Headaches / Migraines", desc: "Recurring headaches around menstruation", checked: false },
  { id: "bloating", label: "Bloating / Digestive Issues", desc: "Abdominal bloating or GI discomfort", checked: false },
  { id: "anxiety", label: "Anxiety & Stress", desc: "General levels of emotional strain", checked: false },
];

export default function SymptomsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const styles = createStyles(C);
  const scrollRef = useRef<ScrollView>(null);

  const [symptoms, setSymptoms] = useState<SymptomItem[]>(DEFAULT_SYMPTOMS);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });

    (async () => {
      const raw = await AsyncStorage.getItem("questionnaire");
      if (raw) {
        const data = JSON.parse(raw);
        const ps: string[] = data.physicalSymptoms || [];
        const painLocs: string[] = data.painLocations || [];
        const digestive: string[] = data.digestiveIssues || [];

        setSymptoms((prev) =>
          prev.map((s) => {
            if (s.id === "irregular" && data.cycleType === "Irregular") return { ...s, checked: true };
            if (s.id === "irregular" && data.cycleType === "Long") return { ...s, checked: true };
            if (s.id === "painful" && data.painLevel > 3) return { ...s, checked: true, severity: data.painLevel };
            if (s.id === "acne" && ps.includes("acne")) return { ...s, checked: true };
            if (s.id === "facial_hair" && ps.includes("hirsutism")) return { ...s, checked: true };
            if (s.id === "weight" && ps.includes("weight")) return { ...s, checked: true };
            if (s.id === "hair_thin" && ps.includes("hair")) return { ...s, checked: true };
            if (s.id === "fatigue" && ps.includes("fatigue")) return { ...s, checked: true };
            if (s.id === "skin_darkening" && ps.includes("skin_darkening")) return { ...s, checked: true };
            if (s.id === "mood" && ps.includes("mood_swings")) return { ...s, checked: true };
            if (s.id === "headaches" && ps.includes("headaches")) return { ...s, checked: true };
            if (s.id === "bloating" && digestive.length > 0) return { ...s, checked: true };
            if (s.id === "anxiety" && painLocs.length > 2) return { ...s, checked: true };
            return s;
          })
        );
      }
    })();
  }, []);

  const checkedCount = symptoms.filter((s) => s.checked).length;
  const pcosScore = Math.min(95, Math.round(40 + checkedCount * 5));
  const endoScore = Math.max(5, Math.round(35 - checkedCount * 2.5));

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Symptoms Review</Text>
        <Pressable onPress={toggleTheme} style={{ padding: 8 }}>
          <Feather name={mode === "dark" ? "sun" : "moon"} size={22} color={C.text} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: bottomPad + 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.infoBanner}>
          <MaterialIcons name="info" size={18} color={C.info} />
          <Text style={styles.infoText}>
            Symptoms below have been automatically checked based on your questionnaire answers. Review and confirm.
          </Text>
        </View>

        <View style={styles.countRow}>
          <Text style={styles.countText}>{checkedCount} of {symptoms.length} symptoms identified</Text>
        </View>

        {symptoms.map((sym, i) => (
          <Animated.View key={sym.id} entering={FadeInDown.delay(i * 40).duration(300)}>
            <View style={[styles.symptomRow, sym.checked && styles.symptomRowActive]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.symptomLabel}>{sym.label}</Text>
                <Text style={styles.symptomDesc}>{sym.desc}</Text>
                {sym.severity !== undefined && sym.severity > 0 && sym.checked && (
                  <View style={styles.severityRow}>
                    <Text style={styles.severityLabel}>Severity</Text>
                    <Text style={styles.severityValue}>{sym.severity}/10</Text>
                    <View style={styles.severityBar}>
                      <View style={[styles.severityFill, { width: `${sym.severity * 10}%` }]} />
                    </View>
                  </View>
                )}
              </View>
              <View style={[styles.checkbox, sym.checked && styles.checkboxChecked]}>
                {sym.checked && (
                  <MaterialIcons name="check" size={16} color="#fff" />
                )}
              </View>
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
            onPress={async () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              const checked = symptoms.filter((s) => s.checked).map((s) => s.id);
              await AsyncStorage.setItem("checkedSymptoms", JSON.stringify(checked));
              router.push("/recommended-tests");
            }}
            style={({ pressed }) => [styles.footerNext, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
          >
            <Text style={styles.footerNextText}>Recommended Tests</Text>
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
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: C.infoDim,
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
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
  countRow: {
    marginBottom: 12,
  },
  countText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 14,
    color: C.textSecondary,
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
  symptomRowActive: {
    borderColor: C.primaryBorder,
    backgroundColor: C.primaryDim,
  },
  symptomLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
    color: C.text,
    marginBottom: 2,
  },
  symptomDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
  },
  severityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  severityLabel: {
    fontFamily: "Manrope_400Regular",
    fontSize: 11,
    color: C.textTertiary,
  },
  severityValue: {
    fontFamily: "Manrope_700Bold",
    fontSize: 13,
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
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: C.textTertiary,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: C.primary,
    borderColor: C.primary,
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
