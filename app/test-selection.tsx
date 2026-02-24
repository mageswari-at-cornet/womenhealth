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

interface TestItem {
  name: string;
  reason: string;
  mandatory: boolean;
  checked: boolean;
}

interface CategorizedTest {
  name: string;
  purpose: string;
  checked: boolean;
}

interface Category {
  title: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  colorKey: string;
  tests: { name: string; purpose: string }[];
}

const ALL_CATEGORIES: Category[] = [
  {
    title: "Hormonal Test",
    icon: "biotech",
    colorKey: "primaryLight",
    tests: [
      { name: "Free Testosterone", purpose: "Detects androgen excess common in PCOS" },
      { name: "Total Testosterone", purpose: "Overall androgen level assessment" },
      { name: "Estrone (E1)", purpose: "Evaluates peripheral estrogen production" },
      { name: "Estradiol (E2)", purpose: "Primary ovarian estrogen assessment" },
      { name: "FSH", purpose: "Assesses ovarian reserve and function" },
      { name: "HbA1c", purpose: "Measures average blood sugar over 3 months" },
      { name: "SHBG", purpose: "Low levels associated with insulin resistance" },
      { name: "DHEA", purpose: "Measures adrenal androgen production" },
      { name: "Progesterone", purpose: "Confirms ovulation and luteal phase" },
      { name: "LH", purpose: "Elevated LH:FSH ratio suggests PCOS" },
      { name: "Fasting Insulin", purpose: "Detects hyperinsulinemia" },
    ],
  },
  {
    title: "Fertility Test",
    icon: "favorite",
    colorKey: "pink",
    tests: [
      { name: "AMH", purpose: "Assesses ovarian reserve and follicle count" },
      { name: "Inhibin B", purpose: "Evaluates granulosa cell function" },
    ],
  },
  {
    title: "Rule Out Test",
    icon: "search",
    colorKey: "warning",
    tests: [
      { name: "TSH", purpose: "Primary thyroid screening" },
      { name: "Free T3", purpose: "Active thyroid hormone levels" },
      { name: "Free T4", purpose: "Thyroid hormone output" },
      { name: "Reverse T3", purpose: "Identifies thyroid conversion issues" },
      { name: "TPO Antibodies", purpose: "Detects autoimmune thyroid conditions" },
      { name: "Thyroglobulin Ab", purpose: "Screens for Hashimoto's / Graves'" },
      { name: "Prolactin", purpose: "Rules out hyperprolactinemia" },
      { name: "Cortisol AM", purpose: "Evaluates adrenal function" },
    ],
  },
  {
    title: "Health Monitoring Test",
    icon: "monitor-heart",
    colorKey: "success",
    tests: [
      { name: "CBC", purpose: "Complete blood count" },
      { name: "CMP", purpose: "Comprehensive metabolic panel" },
    ],
  },
  {
    title: "Other Tests",
    icon: "science",
    colorKey: "info",
    tests: [
      { name: "Lipid Panel", purpose: "Cardiovascular risk assessment" },
      { name: "Apo B", purpose: "Atherogenic lipoprotein particles" },
      { name: "Lp(a)", purpose: "Genetic cardiovascular risk marker" },
      { name: "ESR", purpose: "Non-specific inflammation indicator" },
      { name: "Vitamin D", purpose: "Deficiency linked to PCOS severity" },
      { name: "hs-CRP", purpose: "Systemic inflammation marker" },
    ],
  },
  {
    title: "Ultrasound & MRI",
    icon: "image-search",
    colorKey: "info",
    tests: [
      { name: "Pelvic / Transvaginal US", purpose: "Ovarian morphology & cyst assessment" },
      { name: "MRI (Abdomen)", purpose: "Detailed imaging if indicated" },
    ],
  },
];

const getCategoryColor = (colorKey: string, C: any): string => {
  switch (colorKey) {
    case "primaryLight": return C.primaryLight;
    case "pink": return "#F472B6";
    case "warning": return C.warning;
    case "success": return C.success;
    case "info": return C.info;
    default: return C.textSecondary;
  }
};

export default function TestSelectionScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const scrollRef = useRef<ScrollView>(null);

  const [tests, setTests] = useState<TestItem[]>([]);
  const [categoryTests, setCategoryTests] = useState<Record<string, boolean>>({});

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    (async () => {
      const raw = await AsyncStorage.getItem("recommendedTests");
      const recommended = raw ? JSON.parse(raw) : [];
      const items: TestItem[] = recommended.map((t: any) => ({
        name: t.name,
        reason: t.reason,
        mandatory: t.mandatory,
        checked: t.mandatory,
      }));
      setTests(items);

      const recommendedNames = new Set(recommended.map((t: any) => t.name));
      const initial: Record<string, boolean> = {};
      ALL_CATEGORIES.forEach((cat) => {
        cat.tests.forEach((t) => {
          initial[t.name] = recommendedNames.has(t.name);
        });
      });
      setCategoryTests(initial);
    })();
  }, []);

  const toggleTest = (idx: number) => {
    if (tests[idx].mandatory) return;
    Haptics.selectionAsync();
    setTests((prev) => prev.map((t, i) => i === idx ? { ...t, checked: !t.checked } : t));
  };

  const toggleCategoryTest = (testName: string) => {
    Haptics.selectionAsync();
    setCategoryTests((prev) => ({ ...prev, [testName]: !prev[testName] }));
  };

  const mandatoryTests = tests.filter((t) => t.mandatory);
  const optionalTests = tests.filter((t) => !t.mandatory);
  const selectedFromRecommended = tests.filter((t) => t.checked).length;
  const selectedFromCategories = Object.values(categoryTests).filter(Boolean).length;
  const totalSelected = selectedFromRecommended + selectedFromCategories;

  const handleConfirm = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const fromRecommended = tests.filter((t) => t.checked).map((t) => t.name);
    const fromCategories = Object.entries(categoryTests).filter(([, v]) => v).map(([k]) => k);
    const allSelected = [...new Set([...fromRecommended, ...fromCategories])];
    await AsyncStorage.setItem("selectedTests", JSON.stringify(allSelected));
    router.push("/appointment");
  };

  return (
    <View style={[{ flex: 1, backgroundColor: C.background }, { paddingTop: topPad }]}>
      <View style={s.header}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={[s.headerTitle, { color: C.text }]}>Test Selection</Text>
        <Pressable onPress={toggleTheme} style={[s.themeBtn, { backgroundColor: C.surface, borderColor: C.border }]}>
          <Feather name={mode === "dark" ? "sun" : "moon"} size={18} color={C.textSecondary} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: bottomPad + 110, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={[s.infoBanner, { backgroundColor: C.primaryDim, borderColor: C.primaryBorder }]}>
            <MaterialIcons name="science" size={22} color={C.primaryLight} />
            <View style={{ flex: 1 }}>
              <Text style={[s.infoTitle, { color: C.text }]}>Select Your Tests</Text>
              <Text style={[s.infoDesc, { color: C.textSecondary }]}>
                Mandatory tests are pre-selected. Browse all available tests below organized by category.
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <View style={s.summaryRow}>
            <View style={[s.summaryCard, { backgroundColor: C.surface, borderColor: C.border }]}>
              <Text style={[s.summaryCount, { color: C.error }]}>{mandatoryTests.length}</Text>
              <Text style={[s.summaryLabel, { color: C.textTertiary }]}>Mandatory</Text>
            </View>
            <View style={[s.summaryCard, { backgroundColor: C.surface, borderColor: C.border }]}>
              <Text style={[s.summaryCount, { color: C.warning }]}>{optionalTests.filter(t => t.checked).length}</Text>
              <Text style={[s.summaryLabel, { color: C.textTertiary }]}>Optional</Text>
            </View>
            <View style={[s.summaryCard, { backgroundColor: C.surface, borderColor: C.border }]}>
              <Text style={[s.summaryCount, { color: C.text }]}>{totalSelected}</Text>
              <Text style={[s.summaryLabel, { color: C.textTertiary }]}>Total</Text>
            </View>
          </View>
        </Animated.View>

        {mandatoryTests.length > 0 && (
          <Animated.View entering={FadeInDown.delay(150).duration(400)}>
            <View style={s.sectionHeader}>
              <View style={[s.sectionDot, { backgroundColor: C.error }]} />
              <Text style={[s.sectionTitle, { color: C.text }]}>Mandatory Tests</Text>
              <View style={[s.sectionBadge, { backgroundColor: C.errorDim }]}>
                <Text style={[s.sectionBadgeText, { color: C.error }]}>{mandatoryTests.length}</Text>
              </View>
            </View>
            {mandatoryTests.map((test) => (
              <View key={test.name} style={[s.testCard, { backgroundColor: C.surface, borderColor: C.border }]}>
                <View style={[s.checkbox, { backgroundColor: C.primary, borderColor: C.primary }]}>
                  <MaterialIcons name="check" size={16} color="#fff" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.testName, { color: C.text }]}>{test.name}</Text>
                  <Text style={[s.testReason, { color: C.textTertiary }]}>{test.reason}</Text>
                </View>
                <View style={[s.lockBadge, { backgroundColor: C.errorDim }]}>
                  <MaterialIcons name="lock" size={12} color={C.error} />
                  <Text style={[s.lockText, { color: C.error }]}>Required</Text>
                </View>
              </View>
            ))}
          </Animated.View>
        )}

        {optionalTests.length > 0 && (
          <Animated.View entering={FadeInDown.delay(250).duration(400)}>
            <View style={[s.sectionHeader, { marginTop: 16 }]}>
              <View style={[s.sectionDot, { backgroundColor: C.warning }]} />
              <Text style={[s.sectionTitle, { color: C.text }]}>Recommended Optional</Text>
              <View style={[s.sectionBadge, { backgroundColor: C.warningDim }]}>
                <Text style={[s.sectionBadgeText, { color: C.warning }]}>{optionalTests.length}</Text>
              </View>
            </View>
            {optionalTests.map((test) => {
              const realIdx = tests.indexOf(test);
              return (
                <Pressable key={test.name} onPress={() => toggleTest(realIdx)} style={[s.testCard, { backgroundColor: C.surface, borderColor: C.border }]}>
                  <View style={[
                    s.checkbox,
                    test.checked
                      ? { backgroundColor: C.primary, borderColor: C.primary }
                      : { backgroundColor: "transparent", borderColor: C.borderLight },
                  ]}>
                    {test.checked && <MaterialIcons name="check" size={16} color="#fff" />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.testName, { color: C.text }]}>{test.name}</Text>
                    <Text style={[s.testReason, { color: C.textTertiary }]}>{test.reason}</Text>
                  </View>
                </Pressable>
              );
            })}
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(350).duration(400)}>
          <View style={[s.allTestsDivider, { borderColor: C.border }]}>
            <View style={[s.dividerLine, { backgroundColor: C.border }]} />
            <Text style={[s.dividerText, { color: C.textSecondary }]}>All Available Tests</Text>
            <View style={[s.dividerLine, { backgroundColor: C.border }]} />
          </View>
        </Animated.View>

        {ALL_CATEGORIES.map((cat, catIdx) => {
          const catColor = getCategoryColor(cat.colorKey, C);
          const checkedInCat = cat.tests.filter((t) => categoryTests[t.name]).length;
          return (
            <Animated.View key={cat.title} entering={FadeInDown.delay(400 + catIdx * 80).duration(400)}>
              <View style={[s.sectionHeader, { marginTop: catIdx > 0 ? 16 : 0 }]}>
                <MaterialIcons name={cat.icon} size={18} color={catColor} />
                <Text style={[s.sectionTitle, { color: C.text }]}>{cat.title}</Text>
                <View style={[s.sectionBadge, { backgroundColor: `${catColor}20` }]}>
                  <Text style={[s.sectionBadgeText, { color: catColor }]}>{checkedInCat}/{cat.tests.length}</Text>
                </View>
              </View>
              {cat.tests.map((test) => {
                const isChecked = categoryTests[test.name] || false;
                return (
                  <Pressable
                    key={test.name}
                    onPress={() => toggleCategoryTest(test.name)}
                    style={[s.testCard, { backgroundColor: C.surface, borderColor: isChecked ? `${catColor}40` : C.border }]}
                  >
                    <View style={[
                      s.checkbox,
                      isChecked
                        ? { backgroundColor: catColor, borderColor: catColor }
                        : { backgroundColor: "transparent", borderColor: C.borderLight },
                    ]}>
                      {isChecked && <MaterialIcons name="check" size={16} color="#fff" />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[s.testName, { color: C.text }]}>{test.name}</Text>
                      <Text style={[s.testReason, { color: C.textTertiary }]}>{test.purpose}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </Animated.View>
          );
        })}

        <Animated.View entering={FadeInDown.delay(900).duration(400)}>
          <View style={[s.disclaimerCard, { backgroundColor: C.surface, borderColor: C.border }]}>
            <MaterialIcons name="info-outline" size={18} color={C.textTertiary} />
            <Text style={[s.disclaimerText, { color: C.textTertiary }]}>
              Your healthcare provider may recommend additional tests during consultation. Mandatory tests are required based on your assessment results.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[s.footer, { paddingBottom: bottomPad + 12, backgroundColor: C.background, borderTopColor: C.border }]}>
        <View style={s.footerButtons}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [s.footerBack, { borderColor: C.border }, pressed && { opacity: 0.7 }]}
          >
            <Feather name="arrow-left" size={18} color={C.textSecondary} />
            <Text style={[s.footerBackText, { color: C.textSecondary }]}>Back</Text>
          </Pressable>
          <Pressable
            onPress={handleConfirm}
            style={({ pressed }) => [
              s.footerNext,
              { backgroundColor: C.primary },
              pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
          >
            <MaterialIcons name="event-available" size={20} color="#fff" />
            <Text style={s.footerNextText}>Confirm & Book ({totalSelected})</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12 },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontFamily: "Manrope_700Bold", fontSize: 18, textAlign: "center" },
  themeBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 18, borderWidth: 1 },
  infoBanner: { flexDirection: "row", alignItems: "flex-start", gap: 12, borderRadius: 12, padding: 16, marginBottom: 20, borderWidth: 1 },
  infoTitle: { fontFamily: "Manrope_700Bold", fontSize: 16, marginBottom: 4 },
  infoDesc: { fontFamily: "Manrope_400Regular", fontSize: 13, lineHeight: 19 },
  summaryRow: { flexDirection: "row", gap: 8, marginBottom: 20 },
  summaryCard: { flex: 1, borderRadius: 10, padding: 14, alignItems: "center", borderWidth: 1 },
  summaryCount: { fontFamily: "Manrope_700Bold", fontSize: 22 },
  summaryLabel: { fontFamily: "Manrope_400Regular", fontSize: 10, marginTop: 2 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  sectionDot: { width: 8, height: 8, borderRadius: 4 },
  sectionTitle: { fontFamily: "Manrope_700Bold", fontSize: 15, flex: 1 },
  sectionBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  sectionBadgeText: { fontFamily: "Manrope_600SemiBold", fontSize: 12 },
  testCard: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 10, padding: 14, marginBottom: 8, borderWidth: 1 },
  checkbox: { width: 28, height: 28, borderRadius: 8, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  testName: { fontFamily: "Manrope_600SemiBold", fontSize: 14 },
  testReason: { fontFamily: "Manrope_400Regular", fontSize: 12, marginTop: 2 },
  lockBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  lockText: { fontFamily: "Manrope_600SemiBold", fontSize: 10 },
  allTestsDivider: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 24, marginBottom: 20 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontFamily: "Manrope_600SemiBold", fontSize: 13 },
  disclaimerCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, borderRadius: 8, padding: 14, marginTop: 16, borderWidth: 1 },
  disclaimerText: { fontFamily: "Manrope_400Regular", fontSize: 12, flex: 1, lineHeight: 18 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  footerButtons: { flexDirection: "row", alignItems: "center", gap: 12 },
  footerBack: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 16, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1.5 },
  footerBackText: { fontFamily: "Manrope_600SemiBold", fontSize: 15 },
  footerNext: { flex: 1, borderRadius: 12, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  footerNextText: { fontFamily: "Manrope_600SemiBold", fontSize: 16, color: "#fff" },
});
