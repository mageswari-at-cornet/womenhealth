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

interface RecommendedTest {
  name: string;
  purpose: string;
  reason: string;
  priority: "Essential" | "Recommended" | "Optional";
  category: string;
}

const ALL_TESTS: {
  name: string;
  purpose: string;
  category: string;
  triggers: {
    symptoms?: string[];
    cycleTypes?: string[];
    painMin?: number;
    familyHistory?: string[];
    insulin?: string;
    ultrasound?: string;
    physical?: string[];
    always?: boolean;
  };
  priority: "Essential" | "Recommended" | "Optional";
  reasonTemplate: string;
}[] = [
  {
    name: "Free Testosterone",
    purpose: "Detects androgen excess common in PCOS",
    category: "Hormonal",
    triggers: { physical: ["acne", "hirsutism", "hair"], symptoms: ["acne", "facial_hair", "hair_thin"] },
    priority: "Essential",
    reasonTemplate: "Androgen-related symptoms detected",
  },
  {
    name: "Total Testosterone",
    purpose: "Overall androgen level assessment",
    category: "Hormonal",
    triggers: { physical: ["acne", "hirsutism"], symptoms: ["facial_hair", "acne"] },
    priority: "Essential",
    reasonTemplate: "Signs of hyperandrogenism present",
  },
  {
    name: "LH",
    purpose: "Elevated LH:FSH ratio suggests PCOS",
    category: "Hormonal",
    triggers: { cycleTypes: ["Irregular", "Long"], always: false },
    priority: "Essential",
    reasonTemplate: "Irregular cycles require LH evaluation",
  },
  {
    name: "FSH",
    purpose: "Assesses ovarian reserve and function",
    category: "Hormonal",
    triggers: { cycleTypes: ["Irregular", "Long", "Short"], always: false },
    priority: "Essential",
    reasonTemplate: "Cycle irregularity warrants FSH testing",
  },
  {
    name: "Estradiol (E2)",
    purpose: "Primary ovarian estrogen assessment",
    category: "Hormonal",
    triggers: { cycleTypes: ["Irregular", "Long"], symptoms: ["mood"] },
    priority: "Essential",
    reasonTemplate: "Hormonal balance assessment needed",
  },
  {
    name: "Fasting Insulin",
    purpose: "Detects hyperinsulinemia",
    category: "Hormonal",
    triggers: { physical: ["weight"], symptoms: ["weight"], insulin: "Yes", familyHistory: ["diabetes"] },
    priority: "Essential",
    reasonTemplate: "Insulin resistance risk factors present",
  },
  {
    name: "HbA1c",
    purpose: "Measures average blood sugar over 3 months",
    category: "Hormonal",
    triggers: { physical: ["weight"], insulin: "Yes", familyHistory: ["diabetes"] },
    priority: "Essential",
    reasonTemplate: "Metabolic risk assessment required",
  },
  {
    name: "SHBG",
    purpose: "Low levels associated with insulin resistance",
    category: "Hormonal",
    triggers: { physical: ["weight", "acne", "hirsutism"], symptoms: ["weight"] },
    priority: "Recommended",
    reasonTemplate: "Helps evaluate androgen and insulin status",
  },
  {
    name: "DHEA",
    purpose: "Measures adrenal androgen production",
    category: "Hormonal",
    triggers: { physical: ["acne", "hirsutism"] },
    priority: "Recommended",
    reasonTemplate: "Adrenal androgen assessment indicated",
  },
  {
    name: "Progesterone",
    purpose: "Confirms ovulation and luteal phase",
    category: "Hormonal",
    triggers: { cycleTypes: ["Irregular", "Long", "Short"] },
    priority: "Essential",
    reasonTemplate: "Ovulation confirmation needed for cycle pattern",
  },
  {
    name: "Estrone (E1)",
    purpose: "Evaluates peripheral estrogen production",
    category: "Hormonal",
    triggers: { physical: ["weight"], symptoms: ["weight"] },
    priority: "Optional",
    reasonTemplate: "Weight-related estrogen assessment",
  },
  {
    name: "AMH",
    purpose: "Assesses ovarian reserve and follicle count",
    category: "Fertility",
    triggers: { cycleTypes: ["Irregular", "Long"], familyHistory: ["pcos", "infertility"] },
    priority: "Essential",
    reasonTemplate: "Ovarian reserve evaluation recommended",
  },
  {
    name: "Inhibin B",
    purpose: "Evaluates granulosa cell function",
    category: "Fertility",
    triggers: { familyHistory: ["infertility", "pcos"] },
    priority: "Recommended",
    reasonTemplate: "Fertility history warrants deeper assessment",
  },
  {
    name: "TSH",
    purpose: "Primary thyroid screening",
    category: "Thyroid",
    triggers: { symptoms: ["fatigue", "weight", "mood", "hair_thin"], physical: ["fatigue", "weight", "hair", "mood_swings"] },
    priority: "Essential",
    reasonTemplate: "Symptoms overlap with thyroid dysfunction",
  },
  {
    name: "Free T3",
    purpose: "Active thyroid hormone levels",
    category: "Thyroid",
    triggers: { symptoms: ["fatigue", "weight"], familyHistory: ["thyroid"] },
    priority: "Recommended",
    reasonTemplate: "Thyroid-related symptoms detected",
  },
  {
    name: "Free T4",
    purpose: "Thyroid hormone output",
    category: "Thyroid",
    triggers: { symptoms: ["fatigue", "weight"], familyHistory: ["thyroid"] },
    priority: "Recommended",
    reasonTemplate: "Comprehensive thyroid panel warranted",
  },
  {
    name: "TPO Antibodies",
    purpose: "Detects autoimmune thyroid conditions",
    category: "Thyroid",
    triggers: { familyHistory: ["thyroid", "autoimmune"] },
    priority: "Recommended",
    reasonTemplate: "Family history of autoimmune/thyroid conditions",
  },
  {
    name: "Prolactin",
    purpose: "Rules out hyperprolactinemia",
    category: "Rule Out",
    triggers: { cycleTypes: ["Irregular", "Long"], symptoms: ["irregular"] },
    priority: "Recommended",
    reasonTemplate: "Irregular cycles require prolactin screening",
  },
  {
    name: "Cortisol AM",
    purpose: "Evaluates adrenal function",
    category: "Rule Out",
    triggers: { symptoms: ["fatigue", "anxiety"], physical: ["fatigue"] },
    priority: "Optional",
    reasonTemplate: "Fatigue and stress symptoms present",
  },
  {
    name: "Vitamin D",
    purpose: "Deficiency linked to PCOS severity",
    category: "Monitoring",
    triggers: { symptoms: ["fatigue"], physical: ["fatigue"] },
    priority: "Recommended",
    reasonTemplate: "Vitamin D deficiency common in PCOS patients",
  },
  {
    name: "hs-CRP",
    purpose: "Systemic inflammation marker",
    category: "Monitoring",
    triggers: { painMin: 5, symptoms: ["bloating"] },
    priority: "Recommended",
    reasonTemplate: "Inflammation assessment for pain/GI symptoms",
  },
  {
    name: "ESR",
    purpose: "Non-specific inflammation indicator",
    category: "Monitoring",
    triggers: { painMin: 6 },
    priority: "Optional",
    reasonTemplate: "Significant pain level warrants inflammation check",
  },
  {
    name: "Lipid Panel",
    purpose: "Cardiovascular risk assessment",
    category: "Metabolic",
    triggers: { physical: ["weight"], insulin: "Yes", familyHistory: ["diabetes"] },
    priority: "Recommended",
    reasonTemplate: "Metabolic risk screening indicated",
  },
  {
    name: "CBC",
    purpose: "Complete blood count",
    category: "General",
    triggers: { always: true },
    priority: "Essential",
    reasonTemplate: "Baseline health screening",
  },
  {
    name: "CMP",
    purpose: "Comprehensive metabolic panel",
    category: "General",
    triggers: { always: true },
    priority: "Essential",
    reasonTemplate: "Baseline metabolic assessment",
  },
  {
    name: "Pelvic / Transvaginal US",
    purpose: "Ovarian morphology & cyst assessment",
    category: "Imaging",
    triggers: { cycleTypes: ["Irregular", "Long"], painMin: 4, familyHistory: ["pcos", "endometriosis"] },
    priority: "Essential",
    reasonTemplate: "Ovarian morphology evaluation recommended",
  },
];

function getRecommendedTests(data: any): RecommendedTest[] {
  const symptoms = data.checkedSymptoms || [];
  const physical: string[] = data.physicalSymptoms || [];
  const cycleType: string = data.cycleType || "";
  const painLevel: number = data.painLevel || 0;
  const family: string[] = data.familyConditions || [];
  const insulin: string = data.insulinResistance || "";
  const ultrasound: string = data.hadUltrasound || "";

  const results: RecommendedTest[] = [];
  const added = new Set<string>();

  for (const test of ALL_TESTS) {
    const t = test.triggers;
    let match = false;
    let reason = test.reasonTemplate;

    if (t.always) match = true;

    if (t.symptoms) {
      for (const s of t.symptoms) {
        if (symptoms.includes(s)) { match = true; break; }
      }
    }

    if (t.physical) {
      for (const p of t.physical) {
        if (physical.includes(p)) { match = true; break; }
      }
    }

    if (t.cycleTypes && t.cycleTypes.includes(cycleType)) match = true;

    if (t.painMin !== undefined && painLevel >= t.painMin) match = true;

    if (t.familyHistory) {
      for (const f of t.familyHistory) {
        if (family.includes(f)) { match = true; break; }
      }
    }

    if (t.insulin && insulin === t.insulin) match = true;

    if (match && !added.has(test.name)) {
      added.add(test.name);
      results.push({
        name: test.name,
        purpose: test.purpose,
        reason,
        priority: test.priority,
        category: test.category,
      });
    }
  }

  return results;
}

const PRIORITY_ORDER = { Essential: 0, Recommended: 1, Optional: 2 };
const CATEGORY_ICONS: Record<string, keyof typeof MaterialIcons.glyphMap> = {
  Hormonal: "biotech",
  Fertility: "favorite",
  Thyroid: "healing",
  "Rule Out": "search",
  Monitoring: "favorite",
  Metabolic: "science",
  General: "local-hospital",
  Imaging: "image-search",
};

export default function RecommendedTestsScreen() {
  const { colors: C, mode, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const scrollRef = useRef<ScrollView>(null);

  const [tests, setTests] = useState<RecommendedTest[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const PRIORITY_COLORS = {
    Essential: C.error,
    Recommended: C.warning,
    Optional: C.info,
  };

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });

    (async () => {
      const qRaw = await AsyncStorage.getItem("questionnaire");
      const qData = qRaw ? JSON.parse(qRaw) : {};

      const sRaw = await AsyncStorage.getItem("checkedSymptoms");
      const checkedSymptoms = sRaw ? JSON.parse(sRaw) : [];

      const combined = { ...qData, checkedSymptoms };
      const recommended = getRecommendedTests(combined);
      recommended.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
      setTests(recommended);
    })();
  }, []);

  const categories = [...new Set(tests.map((t) => t.category))];
  const essentialCount = tests.filter((t) => t.priority === "Essential").length;
  const recommendedCount = tests.filter((t) => t.priority === "Recommended").length;
  const optionalCount = tests.filter((t) => t.priority === "Optional").length;

  const toggleCategory = (cat: string) => {
    Haptics.selectionAsync();
    setExpanded((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const styles = createStyles(C);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Recommended Tests</Text>
        <Pressable onPress={toggleTheme} style={{ padding: 8 }}>
          <Feather name={mode === "dark" ? "sun" : "moon"} size={22} color={C.text} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: bottomPad + 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={styles.infoBanner}>
            <MaterialIcons name="assignment" size={22} color={C.primaryLight} />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>Personalized Test Panel</Text>
              <Text style={styles.infoText}>
                Based on your symptoms and questionnaire, we recommend the following tests for a comprehensive evaluation.
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryCard}>
              <Text style={[styles.summaryCount, { color: C.error }]}>{essentialCount}</Text>
              <Text style={styles.summaryLabel}>Essential</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={[styles.summaryCount, { color: C.warning }]}>{recommendedCount}</Text>
              <Text style={styles.summaryLabel}>Recommended</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={[styles.summaryCount, { color: C.info }]}>{optionalCount}</Text>
              <Text style={styles.summaryLabel}>Optional</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={[styles.summaryCount, { color: C.text }]}>{tests.length}</Text>
              <Text style={styles.summaryLabel}>Total</Text>
            </View>
          </View>
        </Animated.View>

        {categories.map((cat, catIdx) => {
          const catTests = tests.filter((t) => t.category === cat);
          const isOpen = expanded[cat] !== false;
          return (
            <Animated.View key={cat} entering={FadeInDown.delay(160 + catIdx * 60).duration(400)}>
              <Pressable onPress={() => toggleCategory(cat)} style={styles.categoryHeader}>
                <View style={styles.categoryLeft}>
                  <MaterialIcons
                    name={CATEGORY_ICONS[cat] || "science"}
                    size={20}
                    color={C.primaryLight}
                  />
                  <Text style={styles.categoryTitle}>{cat}</Text>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryBadgeText}>{catTests.length}</Text>
                  </View>
                </View>
                <MaterialIcons
                  name={isOpen ? "keyboard-arrow-up" : "keyboard-arrow-down"}
                  size={22}
                  color={C.textTertiary}
                />
              </Pressable>

              {isOpen && catTests.map((test, idx) => (
                <View key={test.name} style={styles.testCard}>
                  <View style={styles.testTop}>
                    <Text style={styles.testName}>{test.name}</Text>
                    <View style={[styles.priorityBadge, { backgroundColor: `${PRIORITY_COLORS[test.priority]}20` }]}>
                      <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLORS[test.priority] }]} />
                      <Text style={[styles.priorityText, { color: PRIORITY_COLORS[test.priority] }]}>
                        {test.priority}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.testPurpose}>{test.purpose}</Text>
                  <View style={styles.reasonRow}>
                    <MaterialIcons name="lightbulb-outline" size={14} color={C.warning} />
                    <Text style={styles.reasonText}>{test.reason}</Text>
                  </View>
                </View>
              ))}
            </Animated.View>
          );
        })}

        <Animated.View entering={FadeInDown.delay(500).duration(400)}>
          <View style={styles.disclaimerCard}>
            <MaterialIcons name="info-outline" size={18} color={C.textTertiary} />
            <Text style={styles.disclaimerText}>
              This is a personalized recommendation based on your responses. Your healthcare provider may adjust the test panel during consultation.
            </Text>
          </View>
        </Animated.View>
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
              router.push("/registration");
            }}
            style={({ pressed }) => [styles.footerNext, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
          >
            <Text style={styles.footerNextText}>Continue</Text>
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
    gap: 12,
    backgroundColor: C.primaryDim,
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.primaryBorder,
  },
  infoTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 16,
    color: C.text,
    marginBottom: 4,
  },
  infoText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textSecondary,
    lineHeight: 19,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: C.surface,
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  summaryCount: {
    fontFamily: "Manrope_700Bold",
    fontSize: 22,
  },
  summaryLabel: {
    fontFamily: "Manrope_400Regular",
    fontSize: 10,
    color: C.textTertiary,
    marginTop: 2,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.surface,
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  categoryLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  categoryTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 15,
    color: C.text,
  },
  categoryBadge: {
    backgroundColor: C.primaryDim,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  categoryBadgeText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 12,
    color: C.primaryLight,
  },
  testCard: {
    backgroundColor: C.surface,
    borderRadius: 8,
    padding: 14,
    marginBottom: 6,
    marginLeft: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  testTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  testName: {
    fontFamily: "Manrope_700Bold",
    fontSize: 14,
    color: C.text,
    flex: 1,
  },
  priorityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  priorityText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 11,
  },
  testPurpose: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textSecondary,
    marginBottom: 8,
  },
  reasonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(234, 179, 8, 0.08)",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  reasonText: {
    fontFamily: "Manrope_500Medium",
    fontSize: 11,
    color: C.warning,
    flex: 1,
  },
  disclaimerCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: C.surface,
    borderRadius: 8,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  disclaimerText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    flex: 1,
    lineHeight: 18,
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
