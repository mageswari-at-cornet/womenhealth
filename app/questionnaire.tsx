import React, { useState, useCallback } from "react";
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
import Animated, { FadeIn, SlideInRight, SlideOutLeft } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Colors from "@/constants/colors";

const C = Colors.dark;

const AGE_OPTIONS = ["< 10", "11", "12", "13", "14", "15+"];
const CYCLE_OPTIONS = [
  { label: "Regular", desc: "Cycles occur every 21-35 days" },
  { label: "Short", desc: "Cycles occur in less than 21 days" },
  { label: "Long", desc: "Cycles occur in more than 35 days" },
  { label: "Irregular", desc: "Variations of 7+ days between cycles" },
];
const PERIOD_LENGTH = [
  { label: "Short", sub: "(1-2 days)" },
  { label: "Average", sub: "(3-5 days)" },
  { label: "Long", sub: "(6-8 days)" },
];
const FLOW_LEVELS = ["Very Light", "Light", "Moderate", "Heavy", "Very Heavy"];
const PAIN_LOCATIONS = [
  "Lower Abdomen",
  "Lower Back",
  "Pelvic Area",
  "Legs/Thighs",
  "Other locations",
];
const PHYSICAL_SYMPTOMS = [
  { id: "acne", label: "Persistent Acne", desc: "Cystic or hormonal breakouts", icon: "face" as const },
  { id: "hirsutism", label: "Hirsutism", desc: "Excessive facial or body hair", icon: "content-cut" as const },
  { id: "weight", label: "Weight Changes", desc: "Unexplained weight gain", icon: "monitoring" as const },
  { id: "hair", label: "Hair Thinning", desc: "Noticeable scalp hair loss", icon: "person-off" as const },
];
const WEIGHT_OPTIONS = [
  { label: "Consistent weight gain recently", icon: "trending-up" as const },
  { label: "Relatively stable weight", icon: "remove" as const },
  { label: "Frequent fluctuations", icon: "unfold-more" as const },
];
const FAMILY_CONDITIONS = ["PCOS", "Type 2 Diabetes", "Thyroid Disorders", "Endometriosis", "Infertility"];

export default function QuestionnaireScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [step, setStep] = useState(0);
  const [firstPeriodAge, setFirstPeriodAge] = useState("");
  const [cycleType, setCycleType] = useState("");
  const [periodLength, setPeriodLength] = useState("");
  const [flowLevel, setFlowLevel] = useState("Moderate");
  const [painLevel, setPainLevel] = useState(5);
  const [painLocations, setPainLocations] = useState<string[]>([]);
  const [digestiveIssues, setDigestiveIssues] = useState<string | null>(null);
  const [physicalSymptoms, setPhysicalSymptoms] = useState<string[]>([]);
  const [insulinResistance, setInsulinResistance] = useState<string | null>(null);
  const [hadUltrasound, setHadUltrasound] = useState<string | null>(null);
  const [weightHistory, setWeightHistory] = useState("");
  const [familyConditions, setFamilyConditions] = useState<string[]>([]);

  const togglePainLocation = (loc: string) => {
    Haptics.selectionAsync();
    setPainLocations((prev) =>
      prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc]
    );
  };

  const togglePhysicalSymptom = (id: string) => {
    Haptics.selectionAsync();
    setPhysicalSymptoms((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const toggleFamilyCondition = (cond: string) => {
    Haptics.selectionAsync();
    setFamilyConditions((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond]
    );
  };

  const nextStep = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < 2) {
      setStep(step + 1);
    } else {
      const data = {
        firstPeriodAge,
        cycleType,
        periodLength,
        flowLevel,
        painLevel,
        painLocations,
        digestiveIssues,
        physicalSymptoms,
        insulinResistance,
        hadUltrasound,
        weightHistory,
        familyConditions,
      };
      await AsyncStorage.setItem("questionnaire", JSON.stringify(data));
      router.push("/processing");
    }
  }, [step, firstPeriodAge, cycleType, periodLength, flowLevel, painLevel, painLocations, digestiveIssues, physicalSymptoms, insulinResistance, hadUltrasound, weightHistory, familyConditions]);

  const prevStep = () => {
    Haptics.selectionAsync();
    if (step > 0) setStep(step - 1);
    else router.back();
  };

  const renderStep0 = () => (
    <Animated.View key="step0" entering={FadeIn.duration(300)}>
      <Text style={styles.sectionTitle}>Tell us about your cycles</Text>
      <Text style={styles.sectionDesc}>
        This helps our medical team understand your hormonal health and fertility window.
      </Text>

      <Text style={styles.questionLabel}>At what age did you get your first period?</Text>
      <View style={styles.chipRow}>
        {AGE_OPTIONS.map((age) => (
          <Pressable
            key={age}
            onPress={() => { Haptics.selectionAsync(); setFirstPeriodAge(age); }}
            style={[styles.chip, firstPeriodAge === age && styles.chipSelected]}
          >
            <Text style={[styles.chipText, firstPeriodAge === age && styles.chipTextSelected]}>
              {age}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.questionLabel}>How would you describe your menstrual cycle overall?</Text>
      {CYCLE_OPTIONS.map((opt) => (
        <Pressable
          key={opt.label}
          onPress={() => { Haptics.selectionAsync(); setCycleType(opt.label); }}
          style={[styles.optionCard, cycleType === opt.label && styles.optionCardSelected]}
        >
          <View style={styles.optionCardContent}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.optionLabel, cycleType === opt.label && styles.optionLabelSelected]}>
                {opt.label}
              </Text>
              <Text style={styles.optionDesc}>{opt.desc}</Text>
            </View>
            {cycleType === opt.label && (
              <MaterialIcons name="check-circle" size={22} color={C.primary} />
            )}
          </View>
        </Pressable>
      ))}

      <Text style={styles.questionLabel}>How would you describe your period length?</Text>
      <View style={styles.chipRow}>
        {PERIOD_LENGTH.map((pl) => (
          <Pressable
            key={pl.label}
            onPress={() => { Haptics.selectionAsync(); setPeriodLength(pl.label); }}
            style={[styles.periodChip, periodLength === pl.label && styles.chipSelected]}
          >
            <Text style={[styles.chipText, periodLength === pl.label && styles.chipTextSelected]}>
              {pl.label}
            </Text>
            <Text style={[styles.chipSubtext, periodLength === pl.label && { color: "rgba(255,255,255,0.7)" }]}>
              {pl.sub}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.questionLabel}>How would you describe your menstrual flow?</Text>
      <View style={styles.flowContainer}>
        <Text style={styles.flowLabel}>{flowLevel.toUpperCase()}</Text>
        <View style={styles.flowRow}>
          {FLOW_LEVELS.map((fl) => (
            <Pressable
              key={fl}
              onPress={() => { Haptics.selectionAsync(); setFlowLevel(fl); }}
              style={[styles.flowDot, flowLevel === fl && styles.flowDotActive]}
            >
              <Text style={[styles.flowDotText, flowLevel === fl && styles.flowDotTextActive]}>
                {fl}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </Animated.View>
  );

  const renderStep1 = () => (
    <Animated.View key="step1" entering={FadeIn.duration(300)}>
      <Text style={styles.sectionTitle}>Pain & Symptoms</Text>
      <Text style={styles.sectionDesc}>
        Help us understand your symptom severity and patterns.
      </Text>

      <Text style={styles.questionLabel}>How severe is your period pain?</Text>
      <Text style={styles.helperText}>Move the slider to reflect your typical intensity.</Text>
      <View style={styles.sliderContainer}>
        <View style={styles.sliderLabels}>
          <Text style={styles.sliderLabelText}>No Pain</Text>
          <Text style={styles.sliderLabelText}>Moderate</Text>
          <Text style={styles.sliderLabelText}>Debilitating</Text>
        </View>
        <View style={styles.sliderTrack}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => (
            <Pressable
              key={v}
              onPress={() => { Haptics.selectionAsync(); setPainLevel(v); }}
              style={[
                styles.sliderDot,
                v <= painLevel && styles.sliderDotActive,
                v === painLevel && styles.sliderDotCurrent,
              ]}
            >
              <Text style={[styles.sliderNum, v === painLevel && styles.sliderNumActive]}>{v}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.painValueContainer}>
          <Text style={styles.painValue}>{painLevel}</Text>
          <Text style={styles.painValueLabel}>/10</Text>
        </View>
      </View>

      <Text style={styles.questionLabel}>Where do you experience pain?</Text>
      {PAIN_LOCATIONS.map((loc) => (
        <Pressable
          key={loc}
          onPress={() => togglePainLocation(loc)}
          style={styles.checkRow}
        >
          <MaterialIcons
            name={painLocations.includes(loc) ? "check-circle" : "radio-button-unchecked"}
            size={22}
            color={painLocations.includes(loc) ? C.primary : C.textTertiary}
          />
          <Text style={styles.checkLabel}>{loc}</Text>
        </Pressable>
      ))}

      <Text style={styles.questionLabel}>Digestive issues?</Text>
      <Text style={styles.helperText}>Bloating, diarrhea, or constipation during cycle.</Text>
      <View style={styles.yesNoRow}>
        {["Yes", "No"].map((v) => (
          <Pressable
            key={v}
            onPress={() => { Haptics.selectionAsync(); setDigestiveIssues(v); }}
            style={[styles.yesNoBtn, digestiveIssues === v && styles.yesNoBtnSelected]}
          >
            <Text style={[styles.yesNoText, digestiveIssues === v && styles.yesNoTextSelected]}>{v}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.questionLabel}>Physical Symptoms</Text>
      <Text style={styles.helperText}>Select all that apply to you over the last 6 months.</Text>
      {PHYSICAL_SYMPTOMS.map((sym) => (
        <Pressable
          key={sym.id}
          onPress={() => togglePhysicalSymptom(sym.id)}
          style={[styles.symptomCard, physicalSymptoms.includes(sym.id) && styles.symptomCardSelected]}
        >
          <View style={[styles.symptomIconBox, physicalSymptoms.includes(sym.id) && styles.symptomIconBoxSelected]}>
            <MaterialIcons name={sym.icon} size={22} color={physicalSymptoms.includes(sym.id) ? C.primaryLight : C.textSecondary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.symptomLabel}>{sym.label}</Text>
            <Text style={styles.symptomDesc}>{sym.desc}</Text>
          </View>
        </Pressable>
      ))}
    </Animated.View>
  );

  const renderStep2 = () => (
    <Animated.View key="step2" entering={FadeIn.duration(300)}>
      <View style={styles.finalStepBadge}>
        <Text style={styles.finalStepText}>Final Step</Text>
        <Text style={styles.finalStepSub}>Step 3 of 3</Text>
      </View>

      <Text style={styles.sectionTitle}>Clinical History</Text>

      <Text style={styles.questionLabel}>Have you ever been diagnosed with insulin resistance?</Text>
      <View style={styles.tripleRow}>
        {["Yes", "No", "Unsure"].map((v) => (
          <Pressable
            key={v}
            onPress={() => { Haptics.selectionAsync(); setInsulinResistance(v); }}
            style={[styles.tripleBtn, insulinResistance === v && styles.tripleBtnSelected]}
          >
            <Text style={[styles.tripleText, insulinResistance === v && styles.tripleTextSelected]}>{v}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.questionLabel}>Have you had a pelvic ultrasound in the last 12 months?</Text>
      <View style={styles.yesNoRow}>
        {["Yes", "No"].map((v) => (
          <Pressable
            key={v}
            onPress={() => { Haptics.selectionAsync(); setHadUltrasound(v); }}
            style={[styles.yesNoBtn, hadUltrasound === v && styles.yesNoBtnSelected]}
          >
            <Text style={[styles.yesNoText, hadUltrasound === v && styles.yesNoTextSelected]}>{v}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.questionLabel}>How would you describe your weight history?</Text>
      {WEIGHT_OPTIONS.map((opt) => (
        <Pressable
          key={opt.label}
          onPress={() => { Haptics.selectionAsync(); setWeightHistory(opt.label); }}
          style={[styles.optionCard, weightHistory === opt.label && styles.optionCardSelected]}
        >
          <View style={styles.optionCardContent}>
            <MaterialIcons name={opt.icon} size={22} color={weightHistory === opt.label ? C.primaryLight : C.textSecondary} />
            <Text style={[styles.optionLabel, weightHistory === opt.label && styles.optionLabelSelected, { marginLeft: 12 }]}>
              {opt.label}
            </Text>
          </View>
        </Pressable>
      ))}

      <Text style={styles.questionLabel}>Select any conditions present in your immediate family.</Text>
      <View style={styles.chipRow}>
        {FAMILY_CONDITIONS.map((cond) => (
          <Pressable
            key={cond}
            onPress={() => toggleFamilyCondition(cond)}
            style={[styles.chip, familyConditions.includes(cond) && styles.chipSelected]}
          >
            <Text style={[styles.chipText, familyConditions.includes(cond) && styles.chipTextSelected]}>{cond}</Text>
          </Pressable>
        ))}
      </View>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={prevStep} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={C.text} />
        </Pressable>
        <View style={styles.progressRow}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                i <= step && styles.progressDotActive,
              ]}
            />
          ))}
        </View>
        <Text style={styles.stepLabel}>Step {step + 1} of 3</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {step === 0 && renderStep0()}
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 12 }]}>
        <Pressable
          onPress={nextStep}
          style={({ pressed }) => [
            styles.nextBtn,
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
        >
          <Text style={styles.nextText}>{step === 2 ? "Review & Submit" : "Continue"}</Text>
          <MaterialIcons name="arrow-forward" size={20} color="#fff" />
        </Pressable>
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
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  progressRow: { flexDirection: "row", gap: 6, flex: 1 },
  progressDot: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: C.surfaceHighlight,
  },
  progressDotActive: { backgroundColor: C.primary },
  stepLabel: {
    fontFamily: "Manrope_500Medium",
    fontSize: 13,
    color: C.textTertiary,
  },
  scroll: { flex: 1, paddingHorizontal: 20 },
  sectionTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 24,
    color: C.text,
    marginBottom: 8,
    marginTop: 8,
  },
  sectionDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 14,
    color: C.textSecondary,
    lineHeight: 21,
    marginBottom: 28,
  },
  questionLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 16,
    color: C.text,
    marginBottom: 12,
    marginTop: 24,
  },
  helperText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textTertiary,
    marginBottom: 12,
    marginTop: -4,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  chipSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryBorder,
  },
  chipText: {
    fontFamily: "Manrope_500Medium",
    fontSize: 14,
    color: C.textSecondary,
  },
  chipTextSelected: { color: C.primaryLight },
  chipSubtext: {
    fontFamily: "Manrope_400Regular",
    fontSize: 11,
    color: C.textTertiary,
    marginTop: 2,
  },
  periodChip: {
    flex: 1,
    minWidth: 90,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
  },
  optionCard: {
    backgroundColor: C.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    marginBottom: 8,
  },
  optionCardSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryBorder,
  },
  optionCardContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  optionLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  optionLabelSelected: { color: C.primaryLight },
  optionDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    marginTop: 2,
  },
  flowContainer: {
    backgroundColor: C.surface,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  flowLabel: {
    fontFamily: "Manrope_700Bold",
    fontSize: 12,
    color: C.primaryLight,
    textAlign: "center",
    letterSpacing: 1,
    marginBottom: 12,
  },
  flowRow: { flexDirection: "row", justifyContent: "space-between" },
  flowDot: {
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 6,
    alignItems: "center",
  },
  flowDotActive: {
    backgroundColor: C.primaryDim,
  },
  flowDotText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 10,
    color: C.textTertiary,
  },
  flowDotTextActive: { color: C.primaryLight },
  sliderContainer: {
    backgroundColor: C.surface,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  sliderLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sliderLabelText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 11,
    color: C.textTertiary,
  },
  sliderTrack: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sliderDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: C.surfaceHighlight,
    alignItems: "center",
    justifyContent: "center",
  },
  sliderDotActive: { backgroundColor: C.primaryDim },
  sliderDotCurrent: {
    backgroundColor: C.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  sliderNum: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 10,
    color: C.textTertiary,
  },
  sliderNumActive: { color: "#fff", fontSize: 13 },
  painValueContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    marginTop: 12,
  },
  painValue: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 32,
    color: C.primary,
  },
  painValueLabel: {
    fontFamily: "Manrope_400Regular",
    fontSize: 16,
    color: C.textTertiary,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
  },
  checkLabel: {
    fontFamily: "Manrope_500Medium",
    fontSize: 15,
    color: C.text,
  },
  yesNoRow: {
    flexDirection: "row",
    gap: 10,
  },
  yesNoBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
  },
  yesNoBtnSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryBorder,
  },
  yesNoText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
    color: C.textSecondary,
  },
  yesNoTextSelected: { color: C.primaryLight },
  symptomCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    marginBottom: 8,
    gap: 14,
  },
  symptomCardSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryBorder,
  },
  symptomIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: C.surfaceHighlight,
    alignItems: "center",
    justifyContent: "center",
  },
  symptomIconBoxSelected: {
    backgroundColor: "rgba(91,43,238,0.25)",
  },
  symptomLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  symptomDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    marginTop: 2,
  },
  finalStepBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.primaryDim,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: C.primaryBorder,
  },
  finalStepText: {
    fontFamily: "Manrope_700Bold",
    fontSize: 14,
    color: C.primaryLight,
  },
  finalStepSub: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textSecondary,
  },
  tripleRow: { flexDirection: "row", gap: 8 },
  tripleBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
  },
  tripleBtnSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryBorder,
  },
  tripleText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 14,
    color: C.textSecondary,
  },
  tripleTextSelected: { color: C.primaryLight },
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
  nextBtn: {
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
