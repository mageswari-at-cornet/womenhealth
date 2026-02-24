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
import { MaterialIcons, Feather, Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "@/contexts/ThemeContext";

const AGE_OPTIONS = ["Under 18", "18-24", "25-34", "35-44", "45+"];
const FERTILITY_OPTIONS = [
  { label: "Never been pregnant", sub: "" },
  { label: "Currently trying to conceive", sub: "" },
  { label: "Diagnosed with fertility issues", sub: "e.g. PCOS, Endometriosis" },
  { label: "Previously pregnant", sub: "" },
];

const FIRST_PERIOD_AGE = ["< 10", "11", "12", "13", "14", "15+"];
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
  { id: "acne", label: "Acne", desc: "Persistent or adult-onset acne breakouts", icon: "face" as const },
  { id: "hirsutism", label: "Excessive Hair Growth", desc: "Unwanted facial or body hair (Hirsutism)", icon: "spa" as const },
  { id: "weight", label: "Unexplained Weight Gain", desc: "Difficulty losing or managing weight", icon: "fitness-center" as const },
  { id: "hair", label: "Hair Thinning", desc: "Scalp hair loss or noticeable thinning", icon: "content-cut" as const },
  { id: "fatigue", label: "Chronic Fatigue", desc: "Persistent tiredness unrelated to sleep", icon: "bedtime" as const },
  { id: "skin_darkening", label: "Skin Darkening", desc: "Dark patches on neck, groin, or underarms", icon: "palette" as const },
  { id: "mood_swings", label: "Mood Swings", desc: "Sudden emotional changes or irritability", icon: "mood" as const },
  { id: "headaches", label: "Headaches / Migraines", desc: "Recurring headaches around menstruation", icon: "psychology" as const },
  { id: "none", label: "None of these", desc: "I don't experience any of the above", icon: "check-circle" as const },
];

const FAMILY_CONDITIONS = [
  { id: "pcos", label: "PCOS", desc: "Polycystic Ovary Syndrome" },
  { id: "endometriosis", label: "Endometriosis", desc: "Endometrial tissue outside uterus" },
  { id: "thyroid", label: "Thyroid Disorders", desc: "Hypothyroidism or Hyperthyroidism" },
  { id: "diabetes", label: "Type 2 Diabetes", desc: "Insulin resistance / diabetes" },
  { id: "infertility", label: "Infertility", desc: "Difficulty conceiving" },
  { id: "autoimmune", label: "Autoimmune Disorders", desc: "Lupus, RA, or similar conditions" },
  { id: "none", label: "None / Unknown", desc: "No known family history" },
];

const WEIGHT_OPTIONS = [
  { label: "Consistent weight gain recently", icon: "trending-up" as const },
  { label: "Relatively stable weight", icon: "remove" as const },
  { label: "Frequent fluctuations", icon: "unfold-more" as const },
];

const STEP_TITLES = [
  "Basic Information",
  "Cycle Information",
  "Pain & Symptoms",
  "Physical Symptoms",
  "Family & History",
  "Clinical History",
];

const totalSteps = 6;

export default function QuestionnaireScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const styles = createStyles(C);

  const [step, setStep] = useState(0);

  const [age, setAge] = useState("");
  const [relationship, setRelationship] = useState("");
  const [fertilityStatus, setFertilityStatus] = useState("");

  const [firstPeriodAge, setFirstPeriodAge] = useState("");
  const [cycleType, setCycleType] = useState("");
  const [periodLength, setPeriodLength] = useState("");
  const [flowLevel, setFlowLevel] = useState("Moderate");

  const [painLevel, setPainLevel] = useState(5);
  const [painLocations, setPainLocations] = useState<string[]>([]);
  const [digestiveIssues, setDigestiveIssues] = useState<string | null>(null);

  const [physicalSymptoms, setPhysicalSymptoms] = useState<string[]>([]);

  const [familyConditions, setFamilyConditions] = useState<string[]>([]);

  const [insulinResistance, setInsulinResistance] = useState<string | null>(null);
  const [hadUltrasound, setHadUltrasound] = useState<string | null>(null);
  const [weightHistory, setWeightHistory] = useState("");

  const togglePainLocation = (loc: string) => {
    Haptics.selectionAsync();
    setPainLocations((prev) =>
      prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc]
    );
  };

  const togglePhysicalSymptom = (id: string) => {
    Haptics.selectionAsync();
    if (id === "none") {
      setPhysicalSymptoms((prev) => prev.includes("none") ? [] : ["none"]);
      return;
    }
    setPhysicalSymptoms((prev) => {
      const filtered = prev.filter((s) => s !== "none");
      return filtered.includes(id) ? filtered.filter((s) => s !== id) : [...filtered, id];
    });
  };

  const toggleFamilyCondition = (id: string) => {
    Haptics.selectionAsync();
    if (id === "none") {
      setFamilyConditions((prev) => prev.includes("none") ? [] : ["none"]);
      return;
    }
    setFamilyConditions((prev) => {
      const filtered = prev.filter((s) => s !== "none");
      return filtered.includes(id) ? filtered.filter((s) => s !== id) : [...filtered, id];
    });
  };

  const isStepValid = (() => {
    switch (step) {
      case 0:
        return age !== "" && relationship !== "" && fertilityStatus !== "";
      case 1:
        return firstPeriodAge !== "" && cycleType !== "" && periodLength !== "";
      case 2:
        return painLocations.length > 0 && digestiveIssues !== null;
      case 3:
        return physicalSymptoms.length > 0;
      case 4:
        return familyConditions.length > 0;
      case 5:
        return insulinResistance !== null && hadUltrasound !== null && weightHistory !== "";
      default:
        return false;
    }
  })();

  const nextStep = useCallback(async () => {
    if (!isStepValid) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      const data = {
        age,
        relationship,
        fertilityStatus,
        firstPeriodAge,
        cycleType,
        periodLength,
        flowLevel,
        painLevel,
        painLocations,
        digestiveIssues,
        physicalSymptoms,
        familyConditions,
        insulinResistance,
        hadUltrasound,
        weightHistory,
      };
      await AsyncStorage.setItem("questionnaire", JSON.stringify(data));
      router.push("/results");
    }
  }, [step, age, relationship, fertilityStatus, firstPeriodAge, cycleType, periodLength, flowLevel, painLevel, painLocations, digestiveIssues, physicalSymptoms, familyConditions, insulinResistance, hadUltrasound, weightHistory]);

  const prevStep = () => {
    Haptics.selectionAsync();
    if (step > 0) setStep(step - 1);
    else router.back();
  };

  const progressPercent = Math.round(((step + 1) / totalSteps) * 100);

  const renderStep0 = () => (
    <Animated.View key="step0" entering={FadeIn.duration(300)}>
      <Text style={styles.questionTitle}>What is your age?</Text>
      <View style={styles.chipRow}>
        {AGE_OPTIONS.map((a) => (
          <Pressable
            key={a}
            onPress={() => { Haptics.selectionAsync(); setAge(a); }}
            style={[styles.chip, age === a && styles.chipSelected]}
          >
            <Text style={[styles.chipText, age === a && styles.chipTextSelected]}>{a}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.questionTitle}>What is your current relationship status?</Text>
      <View style={styles.relationRow}>
        <Pressable
          onPress={() => { Haptics.selectionAsync(); setRelationship("Single"); }}
          style={[styles.relationCard, relationship === "Single" && styles.relationCardSelected]}
        >
          <View style={[styles.relationIconBox, relationship === "Single" && styles.relationIconBoxSelected]}>
            <Ionicons name="person" size={28} color={relationship === "Single" ? C.primaryLight : C.textSecondary} />
          </View>
          <Text style={[styles.relationLabel, relationship === "Single" && styles.relationLabelSelected]}>Single</Text>
        </Pressable>
        <Pressable
          onPress={() => { Haptics.selectionAsync(); setRelationship("Married"); }}
          style={[styles.relationCard, relationship === "Married" && styles.relationCardSelected]}
        >
          <View style={[styles.relationIconBox, relationship === "Married" && styles.relationIconBoxSelected]}>
            <Ionicons name="heart" size={28} color={relationship === "Married" ? C.primaryLight : C.textSecondary} />
          </View>
          <Text style={[styles.relationLabel, relationship === "Married" && styles.relationLabelSelected]}>Married</Text>
        </Pressable>
      </View>

      <Text style={styles.questionTitle}>What best describes your pregnancy and fertility status?</Text>
      {FERTILITY_OPTIONS.map((opt) => (
        <Pressable
          key={opt.label}
          onPress={() => { Haptics.selectionAsync(); setFertilityStatus(opt.label); }}
          style={[styles.radioCard, fertilityStatus === opt.label && styles.radioCardSelected]}
        >
          <View style={[styles.radioCircle, fertilityStatus === opt.label && styles.radioCircleSelected]}>
            {fertilityStatus === opt.label && <View style={styles.radioInner} />}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.radioLabel, fertilityStatus === opt.label && styles.radioLabelSelected]}>{opt.label}</Text>
            {!!opt.sub && <Text style={styles.radioSub}>{opt.sub}</Text>}
          </View>
        </Pressable>
      ))}
    </Animated.View>
  );

  const renderStep1 = () => (
    <Animated.View key="step1" entering={FadeIn.duration(300)}>
      <Text style={styles.questionTitle}>At what age did you get your first period?</Text>
      <View style={styles.chipRow}>
        {FIRST_PERIOD_AGE.map((a) => (
          <Pressable
            key={a}
            onPress={() => { Haptics.selectionAsync(); setFirstPeriodAge(a); }}
            style={[styles.chip, firstPeriodAge === a && styles.chipSelected]}
          >
            <Text style={[styles.chipText, firstPeriodAge === a && styles.chipTextSelected]}>{a}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.questionTitle}>How would you describe your menstrual cycle overall?</Text>
      {CYCLE_OPTIONS.map((opt) => (
        <Pressable
          key={opt.label}
          onPress={() => { Haptics.selectionAsync(); setCycleType(opt.label); }}
          style={[styles.optionCard, cycleType === opt.label && styles.optionCardSelected]}
        >
          <View style={styles.optionCardContent}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.optionLabel, cycleType === opt.label && styles.optionLabelSelected]}>{opt.label}</Text>
              <Text style={styles.optionDesc}>{opt.desc}</Text>
            </View>
            {cycleType === opt.label && <MaterialIcons name="check-circle" size={22} color={C.primary} />}
          </View>
        </Pressable>
      ))}

      <Text style={styles.questionTitle}>How would you describe your period length?</Text>
      <View style={styles.chipRow}>
        {PERIOD_LENGTH.map((pl) => (
          <Pressable
            key={pl.label}
            onPress={() => { Haptics.selectionAsync(); setPeriodLength(pl.label); }}
            style={[styles.periodChip, periodLength === pl.label && styles.chipSelected]}
          >
            <Text style={[styles.chipText, periodLength === pl.label && styles.chipTextSelected]}>{pl.label}</Text>
            <Text style={[styles.chipSubtext, periodLength === pl.label && { color: "rgba(255,255,255,0.7)" }]}>{pl.sub}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.questionTitle}>How would you describe your menstrual flow?</Text>
      <View style={styles.flowContainer}>
        <Text style={styles.flowLabel}>{flowLevel.toUpperCase()}</Text>
        <View style={styles.flowRow}>
          {FLOW_LEVELS.map((fl) => (
            <Pressable
              key={fl}
              onPress={() => { Haptics.selectionAsync(); setFlowLevel(fl); }}
              style={[styles.flowDot, flowLevel === fl && styles.flowDotActive]}
            >
              <Text style={[styles.flowDotText, flowLevel === fl && styles.flowDotTextActive]}>{fl}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </Animated.View>
  );

  const renderStep2 = () => (
    <Animated.View key="step2" entering={FadeIn.duration(300)}>
      <Text style={styles.questionTitle}>How severe is your period pain?</Text>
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

      <Text style={styles.questionTitle}>Where do you experience pain?</Text>
      {PAIN_LOCATIONS.map((loc) => (
        <Pressable key={loc} onPress={() => togglePainLocation(loc)} style={styles.checkRow}>
          <MaterialIcons
            name={painLocations.includes(loc) ? "check-circle" : "radio-button-unchecked"}
            size={22}
            color={painLocations.includes(loc) ? C.primary : C.textTertiary}
          />
          <Text style={styles.checkLabel}>{loc}</Text>
        </Pressable>
      ))}

      <Text style={styles.questionTitle}>Digestive issues?</Text>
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
    </Animated.View>
  );

  const renderStep3 = () => (
    <Animated.View key="step3" entering={FadeIn.duration(300)}>
      <Text style={styles.questionTitle}>Do you experience any of these physical symptoms?</Text>
      <Text style={styles.helperText}>Select all that apply to you.</Text>
      {PHYSICAL_SYMPTOMS.map((sym) => {
        const isSelected = physicalSymptoms.includes(sym.id);
        return (
          <Pressable
            key={sym.id}
            onPress={() => togglePhysicalSymptom(sym.id)}
            style={[styles.symptomCard, isSelected && styles.symptomCardSelected]}
          >
            <View style={[styles.symptomIconBox, isSelected && styles.symptomIconBoxSelected]}>
              <MaterialIcons name={sym.icon} size={22} color={isSelected ? C.primaryLight : C.textSecondary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.symptomLabel, isSelected && styles.symptomLabelSelected]}>{sym.label}</Text>
              <Text style={styles.symptomDesc}>{sym.desc}</Text>
            </View>
            <MaterialIcons
              name={isSelected ? "check-circle" : "radio-button-unchecked"}
              size={22}
              color={isSelected ? C.primaryLight : C.textTertiary}
            />
          </Pressable>
        );
      })}
    </Animated.View>
  );

  const renderStep4 = () => (
    <Animated.View key="step4" entering={FadeIn.duration(300)}>
      <Text style={styles.questionTitle}>Select any conditions present in your immediate family</Text>
      <Text style={styles.helperText}>Parents, siblings, or grandparents. Select all that apply.</Text>
      {FAMILY_CONDITIONS.map((cond) => {
        const isSelected = familyConditions.includes(cond.id);
        return (
          <Pressable
            key={cond.id}
            onPress={() => toggleFamilyCondition(cond.id)}
            style={[styles.familyCard, isSelected && styles.familyCardSelected]}
          >
            <MaterialIcons
              name={isSelected ? "check-box" : "check-box-outline-blank"}
              size={22}
              color={isSelected ? C.primaryLight : C.textTertiary}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.familyLabel, isSelected && styles.familyLabelSelected]}>{cond.label}</Text>
              <Text style={styles.familyDesc}>{cond.desc}</Text>
            </View>
          </Pressable>
        );
      })}
    </Animated.View>
  );

  const renderStep5 = () => (
    <Animated.View key="step5" entering={FadeIn.duration(300)}>
      <View style={styles.finalStepBadge}>
        <Text style={styles.finalStepText}>Final Step</Text>
        <Text style={styles.finalStepSub}>Step {totalSteps} of {totalSteps}</Text>
      </View>

      <Text style={styles.questionTitle}>Have you ever been diagnosed with insulin resistance?</Text>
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

      <Text style={styles.questionTitle}>Have you had a pelvic ultrasound in the last 12 months?</Text>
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

      <Text style={styles.questionTitle}>How would you describe your weight history?</Text>
      {WEIGHT_OPTIONS.map((opt) => (
        <Pressable
          key={opt.label}
          onPress={() => { Haptics.selectionAsync(); setWeightHistory(opt.label); }}
          style={[styles.optionCard, weightHistory === opt.label && styles.optionCardSelected]}
        >
          <View style={styles.optionCardContent}>
            <MaterialIcons name={opt.icon} size={22} color={weightHistory === opt.label ? C.primaryLight : C.textSecondary} />
            <Text style={[styles.optionLabel, weightHistory === opt.label && styles.optionLabelSelected, { marginLeft: 12 }]}>{opt.label}</Text>
          </View>
        </Pressable>
      ))}
    </Animated.View>
  );

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={prevStep} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{STEP_TITLES[step]}</Text>
        <Pressable onPress={toggleTheme} style={{ padding: 8 }}>
          <Feather name={mode === "dark" ? "sun" : "moon"} size={22} color={C.text} />
        </Pressable>
      </View>

      <View style={styles.progressSection}>
        <Text style={styles.stepIndicator}>STEP {step + 1} OF {totalSteps}</Text>
        <Text style={styles.percentText}>{progressPercent}% Complete</Text>
      </View>
      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: bottomPad + 120 }}
        showsVerticalScrollIndicator={false}
      >
        {step === 0 && renderStep0()}
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
        {step === 5 && renderStep5()}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 12 }]}>
        <View style={styles.footerButtons}>
          <Pressable
            onPress={prevStep}
            style={({ pressed }) => [
              styles.backButton,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Feather name="arrow-left" size={18} color={C.textSecondary} />
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
          <Pressable
            onPress={nextStep}
            disabled={!isStepValid}
            style={({ pressed }) => [
              styles.nextBtn,
              !isStepValid && styles.nextBtnDisabled,
              pressed && isStepValid && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
          >
            <Text style={styles.nextText}>{step === totalSteps - 1 ? "Review & Submit" : "Next Step"}</Text>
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
  progressSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  stepIndicator: {
    fontFamily: "Manrope_700Bold",
    fontSize: 12,
    color: C.primaryLight,
    letterSpacing: 1,
  },
  percentText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textTertiary,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: C.surfaceHighlight,
    marginHorizontal: 20,
    borderRadius: 2,
    marginBottom: 8,
  },
  progressBarFill: {
    height: 4,
    backgroundColor: C.primary,
    borderRadius: 2,
  },
  scroll: { flex: 1, paddingHorizontal: 20 },
  questionTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 20,
    color: C.text,
    marginBottom: 16,
    marginTop: 28,
    lineHeight: 28,
  },
  helperText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textTertiary,
    marginBottom: 12,
    marginTop: -8,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  chipSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryLight,
  },
  chipText: {
    fontFamily: "Manrope_600SemiBold",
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
  relationRow: {
    flexDirection: "row",
    gap: 12,
  },
  relationCard: {
    flex: 1,
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.border,
    paddingVertical: 20,
    gap: 10,
  },
  relationCardSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryLight,
  },
  relationIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: C.surfaceHighlight,
    alignItems: "center",
    justifyContent: "center",
  },
  relationIconBoxSelected: {
    backgroundColor: "rgba(91,43,238,0.25)",
  },
  relationLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
    color: C.textSecondary,
  },
  relationLabelSelected: { color: C.text },
  radioCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: 16,
    marginBottom: 10,
    gap: 14,
  },
  radioCardSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryLight,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: C.textTertiary,
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleSelected: {
    borderColor: C.primaryLight,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: C.primaryLight,
  },
  radioLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  radioLabelSelected: { color: C.text },
  radioSub: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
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
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: "center",
  },
  optionCard: {
    backgroundColor: C.surface,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: 14,
    marginBottom: 8,
  },
  optionCardSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryLight,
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
    borderWidth: 1.5,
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
    borderWidth: 1.5,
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
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: "center",
  },
  yesNoBtnSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryLight,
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
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: 14,
    marginBottom: 8,
    gap: 12,
  },
  symptomCardSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryLight,
  },
  symptomIconBox: {
    width: 42,
    height: 42,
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
  symptomLabelSelected: { color: C.primaryLight },
  symptomDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    marginTop: 2,
  },
  familyCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: 14,
    marginBottom: 8,
    gap: 12,
  },
  familyCardSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryLight,
  },
  familyLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
    color: C.text,
  },
  familyLabelSelected: { color: C.primaryLight },
  familyDesc: {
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
    marginTop: 8,
    marginBottom: 8,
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
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: "center",
  },
  tripleBtnSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryLight,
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
  footerButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  backButtonText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
    color: C.textSecondary,
  },
  nextBtn: {
    flex: 1,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextBtnDisabled: {
    opacity: 0.4,
  },
  nextText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
