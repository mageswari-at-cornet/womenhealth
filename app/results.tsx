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
import Svg, { Circle, G, Text as SvgText } from "react-native-svg";
import { useTheme } from "@/contexts/ThemeContext";

interface RiskArea {
  label: string;
  score: number;
  color: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  factors: string[];
}

interface TestRecommendation {
  name: string;
  reason: string;
  mandatory: boolean;
}

function analyzeQuestionnaire(data: any): { pcos: RiskArea; endo: RiskArea; tests: TestRecommendation[] } {
  let pcosScore = 0;
  let endoScore = 0;
  const pcosFactors: string[] = [];
  const endoFactors: string[] = [];
  const tests: TestRecommendation[] = [];

  const cycleType = data.cycleType || "";
  if (cycleType === "Irregular" || cycleType === "Long") {
    pcosScore += 20;
    pcosFactors.push("Irregular or long menstrual cycles");
  }
  if (cycleType === "Short") {
    endoScore += 10;
    endoFactors.push("Short menstrual cycles");
  }

  const painLevel = data.painLevel || 0;
  if (painLevel >= 7) {
    endoScore += 25;
    endoFactors.push("Severe menstrual pain (level " + painLevel + "/10)");
  } else if (painLevel >= 4) {
    endoScore += 15;
    endoFactors.push("Moderate menstrual pain");
  }

  const physical = data.physicalSymptoms || [];
  if (physical.includes("acne") || physical.includes("hirsutism")) {
    pcosScore += 20;
    pcosFactors.push("Acne or excess hair growth (androgen signs)");
  }
  if (physical.includes("hair")) {
    pcosScore += 10;
    pcosFactors.push("Hair thinning or loss");
  }
  if (physical.includes("weight")) {
    pcosScore += 15;
    pcosFactors.push("Weight gain or difficulty losing weight");
  }

  const painLocations = data.painLocations || [];
  if (painLocations.includes("pelvic") || painLocations.includes("lower_back")) {
    endoScore += 15;
    endoFactors.push("Pelvic or lower back pain");
  }

  const digestive = data.digestiveIssues || [];
  if (digestive.length > 0) {
    endoScore += 10;
    endoFactors.push("Digestive symptoms (bloating, nausea)");
  }

  const family = data.familyConditions || [];
  if (family.includes("pcos")) {
    pcosScore += 15;
    pcosFactors.push("Family history of PCOS");
  }
  if (family.includes("endometriosis")) {
    endoScore += 15;
    endoFactors.push("Family history of Endometriosis");
  }
  if (family.includes("diabetes")) {
    pcosScore += 10;
    pcosFactors.push("Family history of diabetes (insulin resistance risk)");
  }

  const insulin = data.insulinResistance || "";
  if (insulin === "Yes") {
    pcosScore += 15;
    pcosFactors.push("Known insulin resistance");
  }

  pcosScore = Math.min(pcosScore, 95);
  endoScore = Math.min(endoScore, 95);

  tests.push({ name: "CBC", reason: "Baseline health screening", mandatory: true });
  tests.push({ name: "CMP", reason: "Baseline metabolic assessment", mandatory: true });
  tests.push({ name: "TSH", reason: "Thyroid function screening", mandatory: true });

  if (pcosScore >= 20) {
    tests.push({ name: "Free Testosterone", reason: "PCOS androgen assessment", mandatory: true });
    tests.push({ name: "Total Testosterone", reason: "Overall androgen levels", mandatory: true });
    tests.push({ name: "LH / FSH", reason: "Hormonal ratio evaluation", mandatory: true });
    tests.push({ name: "Fasting Insulin", reason: "Insulin resistance screening", mandatory: pcosScore >= 40 });
    tests.push({ name: "HbA1c", reason: "Blood sugar assessment", mandatory: pcosScore >= 40 });
    tests.push({ name: "AMH", reason: "Ovarian reserve evaluation", mandatory: false });
    tests.push({ name: "SHBG", reason: "Androgen and insulin status", mandatory: false });
  }

  if (endoScore >= 20) {
    tests.push({ name: "Estradiol (E2)", reason: "Estrogen level assessment", mandatory: true });
    tests.push({ name: "hs-CRP", reason: "Inflammation marker", mandatory: endoScore >= 40 });
    tests.push({ name: "Pelvic Ultrasound", reason: "Ovarian and pelvic imaging", mandatory: true });
    tests.push({ name: "CA-125", reason: "Endometriosis marker", mandatory: false });
  }

  if (pcosScore < 20 && endoScore < 20) {
    tests.push({ name: "Estradiol (E2)", reason: "Hormonal balance check", mandatory: false });
    tests.push({ name: "Progesterone", reason: "Ovulation confirmation", mandatory: false });
  }

  return {
    pcos: {
      label: "PCOS",
      score: pcosScore,
      color: "#7B52FF",
      icon: "female",
      factors: pcosFactors.length > 0 ? pcosFactors : ["No significant PCOS indicators found"],
    },
    endo: {
      label: "Endometriosis",
      score: endoScore,
      color: "#F472B6",
      icon: "healing",
      factors: endoFactors.length > 0 ? endoFactors : ["No significant Endometriosis indicators found"],
    },
    tests,
  };
}

const CHART_SIZE = 160;
const CHART_RADIUS = 58;
const CHART_STROKE = 16;
const CHART_CENTER = CHART_SIZE / 2;
const CHART_CIRC = 2 * Math.PI * CHART_RADIUS;

function RiskGauge({ score, color, label, C }: { score: number; color: string; label: string; C: any }) {
  const dashLen = (score / 100) * CHART_CIRC;
  const gapLen = CHART_CIRC - dashLen;
  const offset = CHART_CIRC * 0.25;

  const getRiskLabel = (s: number) => {
    if (s === 0) return "Low";
    if (s <= 30) return "Mild";
    if (s <= 60) return "Moderate";
    return "High";
  };

  return (
    <View style={{ alignItems: "center" }}>
      <Svg width={CHART_SIZE} height={CHART_SIZE}>
        <Circle cx={CHART_CENTER} cy={CHART_CENTER} r={CHART_RADIUS} stroke={C.surfaceHighlight} strokeWidth={CHART_STROKE} fill="none" />
        <Circle cx={CHART_CENTER} cy={CHART_CENTER} r={CHART_RADIUS} stroke={color} strokeWidth={CHART_STROKE} fill="none" strokeDasharray={`${dashLen} ${gapLen}`} strokeDashoffset={offset} strokeLinecap="round" />
        <SvgText x={CHART_CENTER} y={CHART_CENTER - 6} textAnchor="middle" fill={C.text} fontSize={28} fontWeight="bold">{score}%</SvgText>
        <SvgText x={CHART_CENTER} y={CHART_CENTER + 14} textAnchor="middle" fill={C.textSecondary} fontSize={11}>{getRiskLabel(score)}</SvgText>
      </Svg>
      <Text style={{ fontFamily: "Manrope_700Bold", fontSize: 14, color: C.text, marginTop: 6 }}>{label}</Text>
    </View>
  );
}

export default function ResultsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const scrollRef = useRef<ScrollView>(null);

  const [pcos, setPcos] = useState<RiskArea | null>(null);
  const [endo, setEndo] = useState<RiskArea | null>(null);
  const [tests, setTests] = useState<TestRecommendation[]>([]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    (async () => {
      const raw = await AsyncStorage.getItem("questionnaire");
      const data = raw ? JSON.parse(raw) : {};
      const result = analyzeQuestionnaire(data);
      setPcos(result.pcos);
      setEndo(result.endo);
      setTests(result.tests);
      await AsyncStorage.setItem("recommendedTests", JSON.stringify(result.tests));
    })();
  }, []);

  const mandatoryCount = tests.filter((t) => t.mandatory).length;

  return (
    <View style={[{ flex: 1, backgroundColor: C.background }, { paddingTop: topPad }]}>
      <View style={[styles.header, {}]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: C.text }]}>Assessment Results</Text>
        <Pressable onPress={toggleTheme} style={[styles.themeBtn, { backgroundColor: C.surface, borderColor: C.border }]}>
          <Feather name={mode === "dark" ? "sun" : "moon"} size={18} color={C.textSecondary} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: bottomPad + 110, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={[styles.banner, { backgroundColor: C.surface, borderColor: C.primaryBorder }]}>
            <MaterialIcons name="assessment" size={22} color={C.primaryLight} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.bannerTitle, { color: C.text }]}>Questionnaire Analysis</Text>
              <Text style={[styles.bannerDesc, { color: C.textSecondary }]}>
                Based on your responses, here is your risk assessment for PCOS and Endometriosis.
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
          <View style={[styles.chartsCard, { backgroundColor: C.surface, borderColor: C.border }]}>
            <Text style={[styles.chartLabel, { color: C.text }]}>Risk Assessment</Text>
            <View style={styles.chartsRow}>
              {pcos && <RiskGauge score={pcos.score} color={pcos.color} label="PCOS" C={C} />}
              {endo && <RiskGauge score={endo.score} color={endo.color} label="Endometriosis" C={C} />}
            </View>
          </View>
        </Animated.View>

        {[pcos, endo].filter(Boolean).map((area, i) => area && (
          <Animated.View key={area.label} entering={FadeInDown.delay(200 + i * 80).duration(400)}>
            <View style={[styles.factorsCard, { backgroundColor: C.surface, borderColor: C.border }]}>
              <View style={styles.factorsHeader}>
                <View style={[styles.factorsIcon, { backgroundColor: `${area.color}15` }]}>
                  <MaterialIcons name={area.icon} size={22} color={area.color} />
                </View>
                <Text style={[styles.factorsTitle, { color: C.text }]}>{area.label} Indicators</Text>
              </View>
              {area.factors.map((f, fi) => (
                <View key={fi} style={styles.factorRow}>
                  <View style={[styles.factorDot, { backgroundColor: area.score > 0 ? area.color : C.success }]} />
                  <Text style={[styles.factorText, { color: C.textSecondary }]}>{f}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        ))}

        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <View style={[styles.testsCard, { backgroundColor: C.surface, borderColor: C.border }]}>
            <View style={styles.testsHeader}>
              <MaterialIcons name="science" size={22} color={C.warning} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.testsTitle, { color: C.text }]}>Recommended Tests</Text>
                <Text style={[styles.testsDesc, { color: C.textSecondary }]}>
                  {mandatoryCount} mandatory + {tests.length - mandatoryCount} optional tests identified
                </Text>
              </View>
            </View>
            {tests.slice(0, 6).map((t, i) => (
              <View key={t.name} style={[styles.testItem, { borderBottomColor: C.border }]}>
                <View style={[styles.testDot, { backgroundColor: t.mandatory ? C.error : C.warning }]} />
                <Text style={[styles.testName, { color: C.text }]}>{t.name}</Text>
                <Text style={[styles.testBadge, { color: t.mandatory ? C.error : C.warning, backgroundColor: t.mandatory ? C.errorDim : C.warningDim }]}>
                  {t.mandatory ? "Required" : "Optional"}
                </Text>
              </View>
            ))}
            {tests.length > 6 && (
              <Text style={[styles.moreTests, { color: C.textTertiary }]}>+ {tests.length - 6} more tests</Text>
            )}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(500).duration(400)}>
          <View style={[styles.readyCard, { backgroundColor: C.primaryDim, borderColor: C.primaryBorder }]}>
            <View style={[styles.readyIcon, { backgroundColor: C.primary }]}>
              <MaterialIcons name="assignment-turned-in" size={28} color="#fff" />
            </View>
            <Text style={[styles.readyTitle, { color: C.text }]}>Ready for Testing</Text>
            <Text style={[styles.readyDesc, { color: C.textSecondary }]}>
              Complete your registration to proceed to test selection and book your lab appointments.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 12, backgroundColor: C.background, borderTopColor: C.border }]}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/registration");
          }}
          style={({ pressed }) => [
            styles.footerNext,
            { backgroundColor: C.primary },
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
        >
          <MaterialIcons name="assignment-turned-in" size={20} color="#fff" />
          <Text style={styles.footerNextText}>Register & Continue</Text>
          <MaterialIcons name="arrow-forward" size={20} color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12 },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontFamily: "Manrope_700Bold", fontSize: 18, textAlign: "center" },
  themeBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 18, borderWidth: 1 },
  banner: { flexDirection: "row", alignItems: "flex-start", gap: 12, borderRadius: 12, padding: 16, marginBottom: 20, borderWidth: 1 },
  bannerTitle: { fontFamily: "Manrope_700Bold", fontSize: 16, marginBottom: 4 },
  bannerDesc: { fontFamily: "Manrope_400Regular", fontSize: 13, lineHeight: 19 },
  chartsCard: { borderRadius: 14, padding: 20, marginBottom: 16, borderWidth: 1, alignItems: "center" },
  chartLabel: { fontFamily: "Manrope_700Bold", fontSize: 16, marginBottom: 16, alignSelf: "flex-start" },
  chartsRow: { flexDirection: "row", justifyContent: "space-around", width: "100%", gap: 16 },
  factorsCard: { borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1 },
  factorsHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  factorsIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  factorsTitle: { fontFamily: "Manrope_700Bold", fontSize: 15 },
  factorRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 8 },
  factorDot: { width: 7, height: 7, borderRadius: 4, marginTop: 5 },
  factorText: { fontFamily: "Manrope_400Regular", fontSize: 13, flex: 1, lineHeight: 19 },
  testsCard: { borderRadius: 12, padding: 16, marginBottom: 16, borderWidth: 1 },
  testsHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  testsTitle: { fontFamily: "Manrope_700Bold", fontSize: 15 },
  testsDesc: { fontFamily: "Manrope_400Regular", fontSize: 12, marginTop: 2 },
  testItem: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8, borderBottomWidth: 1 },
  testDot: { width: 6, height: 6, borderRadius: 3 },
  testName: { flex: 1, fontFamily: "Manrope_500Medium", fontSize: 13 },
  testBadge: { fontFamily: "Manrope_600SemiBold", fontSize: 10, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: "hidden" },
  moreTests: { fontFamily: "Manrope_400Regular", fontSize: 12, marginTop: 8, textAlign: "center" },
  readyCard: { borderRadius: 14, padding: 24, marginTop: 4, borderWidth: 1, alignItems: "center" },
  readyIcon: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  readyTitle: { fontFamily: "Manrope_700Bold", fontSize: 18, marginBottom: 8 },
  readyDesc: { fontFamily: "Manrope_400Regular", fontSize: 13, textAlign: "center", lineHeight: 20 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  footerNext: { borderRadius: 12, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  footerNextText: { fontFamily: "Manrope_600SemiBold", fontSize: 16, color: "#fff" },
});
