import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Platform,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { MaterialIcons, Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "@/contexts/ThemeContext";

interface TestDef {
  name: string;
  purpose: string;
  unit: string;
  refRange: string;
}

interface CategoryDef {
  id: number;
  category: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
  tests: TestDef[];
}

interface SectionDef {
  section: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  sectionColor: string;
  categories: CategoryDef[];
}

const getSections = (C: any): SectionDef[] => [
  {
    section: "Blood Test",
    icon: "water-drop",
    sectionColor: C.error,
    categories: [
      {
        id: 1,
        category: "Hormonal Test",
        icon: "biotech",
        color: C.primaryLight,
        tests: [
          { name: "Free Testosterone", purpose: "Detects androgen excess common in PCOS", unit: "pg/mL", refRange: "0.2 - 5.0" },
          { name: "Total Testosterone", purpose: "Overall androgen level assessment", unit: "ng/dL", refRange: "15 - 70" },
          { name: "Estrone (E1)", purpose: "Evaluates peripheral estrogen production", unit: "pg/mL", refRange: "17 - 200" },
          { name: "Estradiol (E2)", purpose: "Primary ovarian estrogen assessment", unit: "pg/mL", refRange: "15 - 350" },
          { name: "FSH", purpose: "Assesses ovarian reserve and function", unit: "mIU/mL", refRange: "3.5 - 12.5" },
          { name: "HbA1c", purpose: "Measures average blood sugar over 3 months", unit: "%", refRange: "4.0 - 5.6" },
          { name: "SHBG", purpose: "Low levels associated with insulin resistance", unit: "nmol/L", refRange: "18 - 144" },
          { name: "DHEA", purpose: "Measures adrenal androgen production", unit: "µg/dL", refRange: "35 - 430" },
          { name: "Progesterone", purpose: "Confirms ovulation and luteal phase", unit: "ng/mL", refRange: "1.0 - 28.0" },
          { name: "LH", purpose: "Elevated LH:FSH ratio suggests PCOS", unit: "mIU/mL", refRange: "2.0 - 15.0" },
          { name: "Fasting Insulin", purpose: "Detects hyperinsulinemia", unit: "µIU/mL", refRange: "2.6 - 24.9" },
        ],
      },
      {
        id: 2,
        category: "Fertility Test",
        icon: "favorite",
        color: "#F472B6",
        tests: [
          { name: "AMH", purpose: "Assesses ovarian reserve and follicle count", unit: "ng/mL", refRange: "1.0 - 3.5" },
          { name: "Inhibin B", purpose: "Evaluates granulosa cell function", unit: "pg/mL", refRange: "20 - 150" },
        ],
      },
      {
        id: 3,
        category: "Rule Out Test",
        icon: "search",
        color: C.warning,
        tests: [
          { name: "TSH", purpose: "Primary thyroid screening", unit: "mIU/L", refRange: "0.4 - 4.0" },
          { name: "Free T3", purpose: "Active thyroid hormone levels", unit: "pg/mL", refRange: "2.0 - 4.4" },
          { name: "Free T4", purpose: "Thyroid hormone output", unit: "ng/dL", refRange: "0.8 - 1.8" },
          { name: "Reverse T3", purpose: "Identifies thyroid conversion issues", unit: "ng/dL", refRange: "9.2 - 24.1" },
          { name: "TPO Antibodies", purpose: "Detects autoimmune thyroid conditions", unit: "IU/mL", refRange: "< 34" },
          { name: "Thyroglobulin Ab", purpose: "Screens for Hashimoto's / Graves'", unit: "IU/mL", refRange: "< 40" },
          { name: "Prolactin", purpose: "Rules out hyperprolactinemia", unit: "ng/mL", refRange: "4.8 - 23.3" },
          { name: "Cortisol AM", purpose: "Evaluates adrenal function", unit: "µg/dL", refRange: "6.2 - 19.4" },
        ],
      },
      {
        id: 4,
        category: "Health Monitoring Test",
        icon: "favorite",
        color: C.success,
        tests: [
          { name: "CBC", purpose: "Complete blood count", unit: "", refRange: "See report" },
          { name: "CMP", purpose: "Comprehensive metabolic panel", unit: "", refRange: "See report" },
        ],
      },
      {
        id: 5,
        category: "Other Test",
        icon: "science",
        color: "#38BDF8",
        tests: [
          { name: "Lipid Panel", purpose: "Cardiovascular risk assessment", unit: "", refRange: "See report" },
          { name: "Apo B", purpose: "Atherogenic lipoprotein particles", unit: "mg/dL", refRange: "< 100" },
          { name: "Lp(a)", purpose: "Genetic cardiovascular risk marker", unit: "nmol/L", refRange: "< 75" },
          { name: "ESR", purpose: "Non-specific inflammation indicator", unit: "mm/hr", refRange: "0 - 20" },
          { name: "Vitamin D", purpose: "Deficiency linked to PCOS severity", unit: "ng/mL", refRange: "30 - 100" },
          { name: "hs-CRP", purpose: "Systemic inflammation marker", unit: "mg/L", refRange: "< 3.0" },
        ],
      },
    ],
  },
  {
    section: "Radiology",
    icon: "image-search",
    sectionColor: C.info,
    categories: [
      {
        id: 1,
        category: "Ultrasound",
        icon: "image-search",
        color: C.info,
        tests: [
          { name: "Pelvic / Transvaginal US", purpose: "Ovarian morphology & cyst assessment", unit: "", refRange: "See report" },
          { name: "MRI (Abdomen)", purpose: "Detailed imaging if indicated", unit: "", refRange: "See report" },
        ],
      },
    ],
  },
];

export default function LabResultsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const styles = createStyles(C);
  const SECTIONS = getSections(C);

  const scrollRef = useRef<ScrollView>(null);
  const [results, setResults] = useState<Record<string, string>>({});
  const [statuses, setStatuses] = useState<Record<string, string>>({});

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  let totalTests = 0;
  let totalCategories = 0;
  SECTIONS.forEach((s) => {
    totalCategories += s.categories.length;
    s.categories.forEach((c) => { totalTests += c.tests.length; });
  });

  const filledCount = Object.values(results).filter((v) => v.trim().length > 0).length;

  const updateResult = (testName: string, value: string) => {
    setResults((prev) => ({ ...prev, [testName]: value }));
  };

  const cycleStatus = (testName: string) => {
    Haptics.selectionAsync();
    setStatuses((prev) => {
      const current = prev[testName] || "pending";
      const next = current === "pending" ? "normal" : current === "normal" ? "abnormal" : current === "abnormal" ? "critical" : "pending";
      return { ...prev, [testName]: next };
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "normal": return C.success;
      case "abnormal": return C.warning;
      case "critical": return C.error;
      default: return C.textTertiary;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "normal": return "Normal";
      case "abnormal": return "Abnormal";
      case "critical": return "Critical";
      default: return "Pending";
    }
  };

  const handleSaveAndDiagnose = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await AsyncStorage.setItem("labResults", JSON.stringify(results));
    await AsyncStorage.setItem("labStatuses", JSON.stringify(statuses));
    router.push("/diagnostics");
  }, [results, statuses]);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Lab Results</Text>
        <Pressable onPress={toggleTheme} style={{ padding: 8 }}>
          <Feather name={mode === "dark" ? "sun" : "moon"} size={22} color={C.text} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: bottomPad + 110, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={styles.verifiedBanner}>
            <MaterialIcons name="verified" size={20} color={C.success} />
            <Text style={styles.verifiedTitle}>Enter Your Lab Results</Text>
          </View>
          <Text style={styles.bannerDesc}>
            Enter your test values below. Tap the status badge to mark each result as Normal, Abnormal, or Critical.
          </Text>
        </Animated.View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNum}>{filledCount}</Text>
            <Text style={styles.summaryLabel}>Entered</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNum}>{totalTests}</Text>
            <Text style={styles.summaryLabel}>Total Tests</Text>
          </View>
        </View>

        {SECTIONS.map((section, sIdx) => (
          <Animated.View key={section.section} entering={FadeInDown.delay(sIdx * 80).duration(400)}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconBox, { backgroundColor: `${section.sectionColor}15` }]}>
                <MaterialIcons name={section.icon} size={22} color={section.sectionColor} />
              </View>
              <Text style={styles.sectionTitle}>{section.section}</Text>
              <View style={styles.sectionLine} />
            </View>

            {section.categories.map((cat, catIdx) => (
              <Animated.View key={`${section.section}-${cat.category}`} entering={FadeInDown.delay((sIdx * 80) + (catIdx * 50)).duration(400)}>
                <View style={styles.categoryCard}>
                  <View style={styles.categoryHeader}>
                    <View style={[styles.categoryIconBox, { backgroundColor: `${cat.color}15` }]}>
                      <MaterialIcons name={cat.icon} size={22} color={cat.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={styles.categoryTitleRow}>
                        <View style={styles.categoryNumBadge}>
                          <Text style={styles.categoryNumText}>{cat.id}</Text>
                        </View>
                        <Text style={styles.categoryTitle}>{cat.category}</Text>
                      </View>
                      <Text style={styles.categoryCount}>{cat.tests.length} {cat.tests.length === 1 ? "test" : "tests"}</Text>
                    </View>
                  </View>

                  {cat.tests.map((test, testIdx) => {
                    const status = statuses[test.name] || "pending";
                    const statusColor = getStatusColor(status);
                    return (
                      <View
                        key={test.name}
                        style={[
                          styles.testItem,
                          testIdx < cat.tests.length - 1 && styles.testItemBorder,
                        ]}
                      >
                        <View style={styles.testTopRow}>
                          <View style={[styles.testDot, { backgroundColor: cat.color }]} />
                          <Text style={styles.testName}>{test.name}</Text>
                          <Pressable onPress={() => cycleStatus(test.name)} style={[styles.statusBadge, { backgroundColor: `${statusColor}15`, borderColor: `${statusColor}30` }]}>
                            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                            <Text style={[styles.statusText, { color: statusColor }]}>{getStatusLabel(status)}</Text>
                          </Pressable>
                        </View>
                        <Text style={styles.testPurpose}>{test.purpose}</Text>
                        <View style={styles.inputRow}>
                          <TextInput
                            style={styles.valueInput}
                            placeholder="Enter value"
                            placeholderTextColor={C.textTertiary}
                            value={results[test.name] || ""}
                            onChangeText={(v) => updateResult(test.name, v)}
                            keyboardType={test.unit ? "decimal-pad" : "default"}
                          />
                          {!!test.unit && <Text style={styles.unitText}>{test.unit}</Text>}
                          <View style={styles.refRangeBox}>
                            <Text style={styles.refLabel}>Ref:</Text>
                            <Text style={styles.refValue}>{test.refRange}</Text>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </Animated.View>
            ))}
          </Animated.View>
        ))}

        <Animated.View entering={FadeInDown.delay(600).duration(400)}>
          <View style={styles.disclaimer}>
            <MaterialIcons name="gavel" size={16} color={C.textTertiary} />
            <Text style={styles.disclaimerText}>
              Enter your lab values exactly as shown on your report. The diagnostic analysis is for informational purposes only and should not replace professional medical advice.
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
            onPress={handleSaveAndDiagnose}
            style={({ pressed }) => [styles.footerNext, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
          >
            <MaterialIcons name="analytics" size={20} color="#fff" />
            <Text style={styles.footerNextText}>View Diagnostics</Text>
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
  verifiedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  verifiedTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 18,
    color: C.text,
  },
  bannerDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 14,
    color: C.textSecondary,
    lineHeight: 21,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: C.surface,
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  summaryNum: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 28,
    color: C.primaryLight,
  },
  summaryLabel: {
    fontFamily: "Manrope_500Medium",
    fontSize: 13,
    color: C.textTertiary,
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
    marginTop: 8,
  },
  sectionIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 18,
    color: C.text,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.border,
    marginLeft: 8,
  },
  categoryCard: {
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  categoryIconBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  categoryNumBadge: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: C.surfaceHighlight,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryNumText: {
    fontFamily: "Manrope_700Bold",
    fontSize: 12,
    color: C.textSecondary,
  },
  categoryTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 15,
    color: C.text,
  },
  categoryCount: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    marginTop: 2,
  },
  testItem: {
    paddingVertical: 12,
  },
  testItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  testTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  testDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  testName: {
    flex: 1,
    fontFamily: "Manrope_600SemiBold",
    fontSize: 14,
    color: C.text,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 11,
  },
  testPurpose: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    marginBottom: 8,
    marginLeft: 16,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginLeft: 16,
  },
  valueInput: {
    flex: 1,
    backgroundColor: C.surfaceHighlight,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: "Manrope_600SemiBold",
    fontSize: 14,
    color: C.text,
    borderWidth: 1,
    borderColor: C.border,
  },
  unitText: {
    fontFamily: "Manrope_500Medium",
    fontSize: 12,
    color: C.textSecondary,
    minWidth: 45,
  },
  refRangeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: C.surfaceHighlight,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  refLabel: {
    fontFamily: "Manrope_400Regular",
    fontSize: 10,
    color: C.textTertiary,
  },
  refValue: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 11,
    color: C.textSecondary,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: C.surfaceElevated,
    borderRadius: 8,
    padding: 14,
    marginTop: 4,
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
