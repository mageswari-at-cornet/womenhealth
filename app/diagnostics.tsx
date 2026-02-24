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
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Circle, G, Text as SvgText } from "react-native-svg";
import { useTheme } from "@/contexts/ThemeContext";

interface Finding {
  test: string;
  value: string;
  status: string;
  implication: string;
  category: string;
}

interface DiagnosticArea {
  title: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
  likelihood: string;
  score: number;
  findings: Finding[];
  summary: string;
}

const TEST_IMPLICATIONS: Record<string, { abnormal: string; critical: string; area: string }> = {
  "Free Testosterone": { abnormal: "Mildly elevated androgens - common in PCOS", critical: "Significantly elevated androgens - strong PCOS indicator", area: "pcos" },
  "Total Testosterone": { abnormal: "Elevated total androgen levels", critical: "Markedly high androgens suggest hyperandrogenism", area: "pcos" },
  "Estrone (E1)": { abnormal: "Altered estrogen metabolism", critical: "Significantly abnormal estrogen levels", area: "endometriosis" },
  "Estradiol (E2)": { abnormal: "Estrogen imbalance detected", critical: "Marked estrogen abnormality - may affect cycle", area: "endometriosis" },
  "FSH": { abnormal: "FSH levels outside normal range", critical: "FSH significantly abnormal - ovarian function concern", area: "fertility" },
  "HbA1c": { abnormal: "Pre-diabetic range - insulin resistance possible", critical: "Elevated HbA1c - diabetes risk / metabolic issue", area: "metabolic" },
  "SHBG": { abnormal: "Low SHBG suggests insulin resistance", critical: "Very low SHBG - strong insulin resistance indicator", area: "pcos" },
  "DHEA": { abnormal: "Adrenal androgen mildly elevated", critical: "Significantly elevated adrenal androgens", area: "pcos" },
  "Progesterone": { abnormal: "Suboptimal progesterone - possible anovulation", critical: "Very low progesterone - anovulatory cycles likely", area: "fertility" },
  "LH": { abnormal: "Elevated LH may indicate LH:FSH imbalance", critical: "High LH strongly suggests PCOS", area: "pcos" },
  "Fasting Insulin": { abnormal: "Elevated insulin - insulin resistance present", critical: "Marked hyperinsulinemia", area: "metabolic" },
  "AMH": { abnormal: "AMH outside typical range for age", critical: "Very high AMH - polycystic ovarian morphology likely", area: "fertility" },
  "Inhibin B": { abnormal: "Altered granulosa cell function", critical: "Significantly abnormal ovarian marker", area: "fertility" },
  "TSH": { abnormal: "Thyroid dysfunction detected", critical: "Significant thyroid disorder present", area: "thyroid" },
  "Free T3": { abnormal: "Active thyroid hormone imbalance", critical: "Marked thyroid hormone abnormality", area: "thyroid" },
  "Free T4": { abnormal: "Thyroid output suboptimal", critical: "Significant thyroid output issue", area: "thyroid" },
  "Reverse T3": { abnormal: "Possible thyroid conversion issue", critical: "Thyroid conversion significantly impaired", area: "thyroid" },
  "TPO Antibodies": { abnormal: "Mild autoimmune thyroid activity", critical: "Strong autoimmune thyroid disease indicator", area: "thyroid" },
  "Thyroglobulin Ab": { abnormal: "Autoimmune thyroid markers present", critical: "High autoimmune thyroid antibodies", area: "thyroid" },
  "Prolactin": { abnormal: "Mildly elevated prolactin", critical: "Hyperprolactinemia - may cause cycle irregularity", area: "fertility" },
  "Cortisol AM": { abnormal: "Cortisol outside optimal range", critical: "Adrenal dysfunction indicated", area: "metabolic" },
  "Apo B": { abnormal: "Elevated cardiovascular risk marker", critical: "High atherogenic particle count", area: "metabolic" },
  "Lp(a)": { abnormal: "Genetic cardiovascular risk detected", critical: "Significantly elevated genetic CV risk", area: "metabolic" },
  "ESR": { abnormal: "Mild systemic inflammation", critical: "Significant inflammation present", area: "endometriosis" },
  "Vitamin D": { abnormal: "Vitamin D insufficiency", critical: "Severe vitamin D deficiency", area: "metabolic" },
  "hs-CRP": { abnormal: "Elevated inflammatory markers", critical: "High systemic inflammation", area: "endometriosis" },
};

function buildDiagnostics(results: Record<string, string>, statuses: Record<string, string>, C: any): DiagnosticArea[] {
  const areaFindings: Record<string, Finding[]> = {
    pcos: [],
    endometriosis: [],
    fertility: [],
    thyroid: [],
    metabolic: [],
  };

  Object.entries(statuses).forEach(([test, status]) => {
    if (status === "normal" || status === "pending") return;
    const impl = TEST_IMPLICATIONS[test];
    if (!impl) return;
    const value = results[test] || "";
    areaFindings[impl.area].push({
      test,
      value,
      status,
      implication: status === "critical" ? impl.critical : impl.abnormal,
      category: impl.area,
    });
  });

  const calcScore = (findings: Finding[]) => {
    if (findings.length === 0) return 0;
    let score = 0;
    findings.forEach((f) => {
      score += f.status === "critical" ? 25 : 15;
    });
    return Math.min(score, 95);
  };

  const getLikelihood = (score: number) => {
    if (score === 0) return "Low";
    if (score <= 30) return "Mild";
    if (score <= 60) return "Moderate";
    return "High";
  };

  const AREA_CONFIG: { title: string; icon: keyof typeof MaterialIcons.glyphMap; color: string; key: string; summaryPos: string; summaryNeg: string }[] = [
    { title: "PCOS", icon: "female", color: C.primaryLight, key: "pcos", summaryPos: "Hormonal markers suggest possible polycystic ovary syndrome.", summaryNeg: "No significant PCOS markers detected." },
    { title: "Endometriosis", icon: "healing", color: "#F472B6", key: "endometriosis", summaryPos: "Inflammatory and estrogen markers suggest possible endometriosis.", summaryNeg: "Endometriosis risk appears low based on lab values." },
    { title: "Fertility", icon: "favorite", color: C.warning, key: "fertility", summaryPos: "Some fertility markers are outside normal ranges.", summaryNeg: "Fertility markers appear within normal ranges." },
    { title: "Thyroid", icon: "shield", color: C.info, key: "thyroid", summaryPos: "Thyroid markers indicate possible dysfunction.", summaryNeg: "Thyroid function appears normal." },
    { title: "Metabolic", icon: "favorite", color: C.success, key: "metabolic", summaryPos: "Metabolic markers indicate areas of concern.", summaryNeg: "Metabolic health markers are within normal parameters." },
  ];

  const areas: DiagnosticArea[] = AREA_CONFIG.map((cfg) => {
    const findings = areaFindings[cfg.key];
    const score = calcScore(findings);
    return {
      title: cfg.title,
      icon: cfg.icon,
      color: cfg.color,
      likelihood: getLikelihood(score),
      score,
      findings,
      summary: findings.length > 0 ? cfg.summaryPos : cfg.summaryNeg,
    };
  });

  return areas;
}

const PIE_SIZE = 200;
const PIE_RADIUS = 70;
const PIE_STROKE = 20;
const PIE_CENTER = PIE_SIZE / 2;
const PIE_CIRCUMFERENCE = 2 * Math.PI * PIE_RADIUS;

function FertilityPieChart({ diagnostics, C }: { diagnostics: DiagnosticArea[]; C: any }) {
  const styles = createStyles(C);
  const maxPossible = 95 * 5;
  const totalRisk = diagnostics.reduce((s, d) => s + d.score, 0);
  const fertilityScore = Math.max(0, Math.round(100 - (totalRisk / maxPossible) * 100));

  const slices = diagnostics.map((d) => ({
    label: d.title,
    value: Math.max(d.score, 5),
    color: d.color,
    actualScore: d.score,
  }));

  const totalSliceValue = slices.reduce((s, sl) => s + sl.value, 0);

  let cumulativePercent = 0;
  const sliceElements = slices.map((slice, i) => {
    const percent = slice.value / totalSliceValue;
    const dashLength = percent * PIE_CIRCUMFERENCE;
    const gapLength = PIE_CIRCUMFERENCE - dashLength;
    const offset = PIE_CIRCUMFERENCE * 0.25 - cumulativePercent * PIE_CIRCUMFERENCE;
    cumulativePercent += percent;

    return (
      <Circle
        key={i}
        cx={PIE_CENTER}
        cy={PIE_CENTER}
        r={PIE_RADIUS}
        stroke={slice.color}
        strokeWidth={PIE_STROKE}
        fill="none"
        strokeDasharray={`${dashLength} ${gapLength}`}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
    );
  });

  return (
    <View style={styles.pieContainer}>
      <Svg width={PIE_SIZE} height={PIE_SIZE}>
        <Circle
          cx={PIE_CENTER}
          cy={PIE_CENTER}
          r={PIE_RADIUS}
          stroke={C.surfaceHighlight}
          strokeWidth={PIE_STROKE}
          fill="none"
        />
        <G>{sliceElements}</G>
        <SvgText
          x={PIE_CENTER}
          y={PIE_CENTER - 10}
          textAnchor="middle"
          fill={C.text}
          fontSize={36}
          fontWeight="bold"
        >
          {fertilityScore}
        </SvgText>
        <SvgText
          x={PIE_CENTER}
          y={PIE_CENTER + 14}
          textAnchor="middle"
          fill={C.textSecondary}
          fontSize={12}
        >
          Fertility Score
        </SvgText>
      </Svg>

      <View style={styles.legendContainer}>
        {diagnostics.map((d, i) => (
          <View key={d.title} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: d.color }]} />
            <Text style={styles.legendLabel}>{d.title}</Text>
            <Text style={[styles.legendValue, { color: getLikelihoodColorStatic(d.likelihood, C) }]}>
              {d.likelihood}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function getLikelihoodColorStatic(likelihood: string, C: any) {
  switch (likelihood) {
    case "High": return C.error;
    case "Moderate": return C.warning;
    case "Mild": return C.primaryLight;
    default: return C.success;
  }
}

export default function DiagnosticsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const styles = createStyles(C);

  const scrollRef = useRef<ScrollView>(null);
  const [diagnostics, setDiagnostics] = useState<DiagnosticArea[]>([]);
  const [totalFindings, setTotalFindings] = useState(0);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    (async () => {
      const resultsRaw = await AsyncStorage.getItem("labResults");
      const statusesRaw = await AsyncStorage.getItem("labStatuses");
      const results = resultsRaw ? JSON.parse(resultsRaw) : {};
      const statuses = statusesRaw ? JSON.parse(statusesRaw) : {};
      const areas = buildDiagnostics(results, statuses, C);
      setDiagnostics(areas);
      setTotalFindings(areas.reduce((sum, a) => sum + a.findings.length, 0));
    })();
  }, [C]);

  const toggleExpand = (idx: number) => {
    Haptics.selectionAsync();
    setExpandedIdx(expandedIdx === idx ? null : idx);
  };

  const maxPossible = 95 * 5;
  const totalRisk = diagnostics.reduce((s, d) => s + d.score, 0);
  const fertilityScore = Math.max(0, Math.round(100 - (totalRisk / maxPossible) * 100));

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Fair";
    return "Needs Attention";
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return C.success;
    if (score >= 60) return C.info;
    if (score >= 40) return C.warning;
    return C.error;
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Diagnostic Analysis</Text>
        <Pressable onPress={toggleTheme} style={{ padding: 8 }}>
          <Feather name={mode === "dark" ? "sun" : "moon"} size={22} color={C.text} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: bottomPad + 110, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={styles.topBanner}>
            <View style={[styles.topBannerIcon, { backgroundColor: C.primaryDim }]}>
              <MaterialIcons name="analytics" size={28} color={C.primaryLight} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.topBannerTitle}>AI-Powered Diagnostic Report</Text>
              <Text style={styles.topBannerDesc}>
                Analysis based on {totalFindings} abnormal finding{totalFindings !== 1 ? "s" : ""} from your lab results
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
          <View style={styles.pieSection}>
            <Text style={styles.pieSectionTitle}>Fertility Health Score</Text>
            {diagnostics.length > 0 ? (
              <>
                <FertilityPieChart diagnostics={diagnostics} C={C} />
                <View style={styles.scoreStatusRow}>
                  <View style={[styles.scoreStatusDot, { backgroundColor: getScoreColor(fertilityScore) }]} />
                  <Text style={[styles.scoreStatusText, { color: getScoreColor(fertilityScore) }]}>
                    {getScoreLabel(fertilityScore)}
                  </Text>
                  <Text style={styles.scoreStatusDesc}>
                    {fertilityScore >= 80
                      ? "Your fertility markers are looking healthy."
                      : fertilityScore >= 60
                      ? "Mostly normal with a few areas to monitor."
                      : fertilityScore >= 40
                      ? "Some markers need attention. Consult your doctor."
                      : "Multiple areas of concern. Medical consultation recommended."}
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.emptyPie}>
                <MaterialIcons name="pie-chart" size={40} color={C.textTertiary} />
                <Text style={styles.emptyPieText}>Enter your lab values to generate your fertility score</Text>
              </View>
            )}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <Text style={styles.sectionLabel}>Detailed Assessment</Text>
        </Animated.View>

        {diagnostics.map((area, idx) => {
          const isExpanded = expandedIdx === idx;
          const likelihoodColor = getLikelihoodColorStatic(area.likelihood, C);
          return (
            <Animated.View key={area.title} entering={FadeInDown.delay(250 + idx * 60).duration(400)}>
              <Pressable onPress={() => toggleExpand(idx)} style={styles.areaCard}>
                <View style={styles.areaHeader}>
                  <View style={[styles.areaIconBox, { backgroundColor: `${area.color}15` }]}>
                    <MaterialIcons name={area.icon} size={24} color={area.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.areaTitle}>{area.title}</Text>
                    <Text style={styles.areaFindingsCount}>
                      {area.findings.length} finding{area.findings.length !== 1 ? "s" : ""}
                    </Text>
                  </View>
                  <View style={styles.areaScoreCol}>
                    <View style={[styles.likelihoodBadge, { backgroundColor: `${likelihoodColor}15`, borderColor: `${likelihoodColor}30` }]}>
                      <Text style={[styles.likelihoodText, { color: likelihoodColor }]}>{area.likelihood}</Text>
                    </View>
                    <Feather name={isExpanded ? "chevron-up" : "chevron-down"} size={18} color={C.textTertiary} />
                  </View>
                </View>

                <View style={styles.scoreBarBg}>
                  <View style={[styles.scoreBarFill, { width: `${area.score}%`, backgroundColor: likelihoodColor }]} />
                </View>

                <Text style={styles.areaSummary}>{area.summary}</Text>

                {isExpanded && area.findings.length > 0 && (
                  <Animated.View entering={FadeInUp.duration(300)} style={styles.findingsContainer}>
                    <Text style={styles.findingsSectionTitle}>Detailed Findings</Text>
                    {area.findings.map((f, fi) => (
                      <View key={f.test} style={[styles.findingRow, fi < area.findings.length - 1 && styles.findingRowBorder]}>
                        <View style={styles.findingHeader}>
                          <View style={[styles.findingStatusDot, { backgroundColor: f.status === "critical" ? C.error : C.warning }]} />
                          <Text style={styles.findingTestName}>{f.test}</Text>
                          {!!f.value && f.value !== "" && (
                            <Text style={styles.findingValue}>{f.value}</Text>
                          )}
                          <View style={[styles.findingStatusBadge, { backgroundColor: f.status === "critical" ? C.errorDim : C.warningDim }]}>
                            <Text style={[styles.findingStatusText, { color: f.status === "critical" ? C.error : C.warning }]}>
                              {f.status === "critical" ? "Critical" : "Abnormal"}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.findingImplication}>{f.implication}</Text>
                      </View>
                    ))}
                  </Animated.View>
                )}

                {isExpanded && area.findings.length === 0 && (
                  <Animated.View entering={FadeInUp.duration(300)} style={styles.noDetailFindings}>
                    <MaterialIcons name="check-circle-outline" size={20} color={C.success} />
                    <Text style={styles.noDetailText}>All related markers within normal range</Text>
                  </Animated.View>
                )}
              </Pressable>
            </Animated.View>
          );
        })}

        <Animated.View entering={FadeInDown.delay(700).duration(400)}>
          <View style={styles.recommendCard}>
            <MaterialIcons name="lightbulb" size={20} color={C.warning} />
            <View style={{ flex: 1 }}>
              <Text style={styles.recommendTitle}>Next Steps</Text>
              <Text style={styles.recommendText}>
                Share this diagnostic report with your healthcare provider for a comprehensive evaluation. Book a tele-consultation for personalized guidance.
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(750).duration(400)}>
          <View style={styles.disclaimer}>
            <MaterialIcons name="gavel" size={16} color={C.textTertiary} />
            <Text style={styles.disclaimerText}>
              This diagnostic analysis is for informational purposes only. It does not constitute medical advice. Always consult with a qualified healthcare professional.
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
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/appointment");
            }}
            style={({ pressed }) => [styles.footerNext, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
          >
            <MaterialIcons name="videocam" size={20} color="#fff" />
            <Text style={styles.footerNextText}>Book Consultation</Text>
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
  topBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.primaryBorder,
  },
  topBannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  topBannerTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 16,
    color: C.text,
    marginBottom: 4,
  },
  topBannerDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textSecondary,
    lineHeight: 18,
  },
  pieSection: {
    backgroundColor: C.surface,
    borderRadius: 14,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
  },
  pieSectionTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 17,
    color: C.text,
    marginBottom: 16,
    alignSelf: "flex-start",
  },
  pieContainer: {
    alignItems: "center",
    width: "100%",
  },
  legendContainer: {
    width: "100%",
    marginTop: 20,
    gap: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    flex: 1,
    fontFamily: "Manrope_500Medium",
    fontSize: 13,
    color: C.textSecondary,
  },
  legendValue: {
    fontFamily: "Manrope_700Bold",
    fontSize: 13,
  },
  scoreStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
    backgroundColor: C.surfaceHighlight,
    borderRadius: 10,
    padding: 14,
    width: "100%",
    flexWrap: "wrap",
  },
  scoreStatusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  scoreStatusText: {
    fontFamily: "Manrope_700Bold",
    fontSize: 14,
  },
  scoreStatusDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textSecondary,
    width: "100%",
    marginTop: 4,
    lineHeight: 17,
  },
  emptyPie: {
    alignItems: "center",
    paddingVertical: 30,
    gap: 12,
  },
  emptyPieText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textTertiary,
    textAlign: "center",
  },
  sectionLabel: {
    fontFamily: "Manrope_700Bold",
    fontSize: 16,
    color: C.text,
    marginBottom: 14,
  },
  areaCard: {
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  areaHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  areaIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  areaTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 15,
    color: C.text,
  },
  areaFindingsCount: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    marginTop: 2,
  },
  areaScoreCol: {
    alignItems: "flex-end",
    gap: 6,
  },
  likelihoodBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  likelihoodText: {
    fontFamily: "Manrope_700Bold",
    fontSize: 12,
  },
  scoreBarBg: {
    height: 6,
    backgroundColor: C.surfaceHighlight,
    borderRadius: 3,
    marginBottom: 10,
    overflow: "hidden",
  },
  scoreBarFill: {
    height: 6,
    borderRadius: 3,
  },
  areaSummary: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textSecondary,
    lineHeight: 19,
  },
  findingsContainer: {
    marginTop: 14,
    backgroundColor: C.surfaceHighlight,
    borderRadius: 8,
    padding: 12,
  },
  findingsSectionTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 13,
    color: C.textSecondary,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  findingRow: {
    paddingVertical: 10,
  },
  findingRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  findingHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 4,
  },
  findingStatusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  findingTestName: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 13,
    color: C.text,
    flex: 1,
  },
  findingValue: {
    fontFamily: "Manrope_700Bold",
    fontSize: 13,
    color: C.primaryLight,
  },
  findingStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  findingStatusText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 11,
  },
  findingImplication: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    marginLeft: 15,
    lineHeight: 17,
  },
  noDetailFindings: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    backgroundColor: C.successDim,
    borderRadius: 8,
    padding: 12,
  },
  noDetailText: {
    fontFamily: "Manrope_500Medium",
    fontSize: 13,
    color: C.success,
  },
  recommendCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: C.warningDim,
    borderRadius: 10,
    padding: 16,
    marginTop: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: `${C.warning}30`,
  },
  recommendTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 14,
    color: C.text,
    marginBottom: 4,
  },
  recommendText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textSecondary,
    lineHeight: 19,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: C.surface,
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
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
