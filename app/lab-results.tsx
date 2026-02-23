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
import { MaterialIcons, Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

const C = Colors.dark;

const LAB_CATEGORIES = [
  {
    category: "Hormonal Panel",
    icon: "biotech" as const,
    color: C.primaryLight,
    description: "Evaluates reproductive hormone levels to identify imbalances linked to PCOS and endometriosis.",
    tests: [
      { name: "Testosterone (Total & Free)", purpose: "Detects androgen excess common in PCOS" },
      { name: "LH (Luteinizing Hormone)", purpose: "Elevated LH:FSH ratio suggests PCOS" },
      { name: "FSH (Follicle Stimulating Hormone)", purpose: "Assesses ovarian reserve and function" },
      { name: "Estradiol (E2)", purpose: "Evaluates estrogen levels and ovarian activity" },
      { name: "Progesterone", purpose: "Confirms ovulation and luteal phase function" },
      { name: "DHEA-S", purpose: "Measures adrenal androgen production" },
      { name: "Sex Hormone Binding Globulin (SHBG)", purpose: "Low levels associated with insulin resistance and PCOS" },
      { name: "Anti-Müllerian Hormone (AMH)", purpose: "Assesses ovarian reserve and follicle count" },
    ],
  },
  {
    category: "Thyroid Function",
    icon: "medical-services" as const,
    color: "#F472B6",
    description: "Thyroid disorders can mimic or worsen PCOS symptoms including irregular cycles and weight changes.",
    tests: [
      { name: "TSH (Thyroid Stimulating Hormone)", purpose: "Primary screening for thyroid dysfunction" },
      { name: "Free T4 (Thyroxine)", purpose: "Evaluates active thyroid hormone levels" },
      { name: "Free T3 (Triiodothyronine)", purpose: "Assesses thyroid hormone conversion" },
      { name: "Thyroid Antibodies (TPO, TgAb)", purpose: "Detects autoimmune thyroid conditions" },
    ],
  },
  {
    category: "Metabolic & Insulin",
    icon: "monitor-heart" as const,
    color: C.warning,
    description: "Assesses insulin resistance and metabolic health, which are closely linked to PCOS.",
    tests: [
      { name: "Fasting Insulin", purpose: "Detects hyperinsulinemia and insulin resistance" },
      { name: "Fasting Glucose", purpose: "Screens for impaired glucose metabolism" },
      { name: "HbA1c (Glycated Hemoglobin)", purpose: "Measures average blood sugar over 3 months" },
      { name: "Oral Glucose Tolerance Test (OGTT)", purpose: "Evaluates glucose processing ability" },
      { name: "HOMA-IR Index", purpose: "Calculated ratio to quantify insulin resistance" },
    ],
  },
  {
    category: "Lipid Profile",
    icon: "water-drop" as const,
    color: "#38BDF8",
    description: "Cardiovascular risk assessment, as PCOS patients have higher risk of dyslipidemia.",
    tests: [
      { name: "Total Cholesterol", purpose: "Overall cholesterol level assessment" },
      { name: "LDL Cholesterol", purpose: "Evaluates 'bad' cholesterol levels" },
      { name: "HDL Cholesterol", purpose: "Assesses 'good' cholesterol levels" },
      { name: "Triglycerides", purpose: "Elevated levels common in insulin resistance" },
    ],
  },
  {
    category: "Inflammatory Markers",
    icon: "local-fire-department" as const,
    color: C.error,
    description: "Chronic low-grade inflammation is associated with both PCOS and endometriosis.",
    tests: [
      { name: "C-Reactive Protein (CRP)", purpose: "General marker of systemic inflammation" },
      { name: "ESR (Erythrocyte Sedimentation Rate)", purpose: "Non-specific inflammation indicator" },
      { name: "CA-125", purpose: "Elevated in endometriosis and ovarian conditions" },
      { name: "Interleukin-6 (IL-6)", purpose: "Pro-inflammatory cytokine linked to PCOS" },
    ],
  },
  {
    category: "Nutritional & Vitamins",
    icon: "spa" as const,
    color: C.success,
    description: "Nutrient deficiencies can exacerbate hormonal imbalances and fertility issues.",
    tests: [
      { name: "Vitamin D (25-OH)", purpose: "Deficiency linked to PCOS severity and insulin resistance" },
      { name: "Vitamin B12", purpose: "Important for energy and nervous system function" },
      { name: "Ferritin / Iron Studies", purpose: "Assesses iron stores, especially with heavy periods" },
      { name: "Folate", purpose: "Critical for reproductive health and fertility" },
      { name: "Zinc", purpose: "Supports hormone production and immune function" },
      { name: "Magnesium", purpose: "Important for insulin sensitivity and mood regulation" },
    ],
  },
  {
    category: "Imaging & Diagnostics",
    icon: "radiology" as const,
    color: C.info,
    description: "Visual assessment of reproductive organs to evaluate structural abnormalities.",
    tests: [
      { name: "Pelvic Ultrasound (Transvaginal)", purpose: "Assesses ovarian morphology and cyst presence" },
      { name: "Antral Follicle Count (AFC)", purpose: "Counts visible follicles to assess ovarian reserve" },
      { name: "Endometrial Thickness", purpose: "Evaluates uterine lining for abnormalities" },
      { name: "Saline Infusion Sonogram (SIS)", purpose: "Detailed uterine cavity assessment if indicated" },
    ],
  },
];

export default function LabResultsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const totalTests = LAB_CATEGORIES.reduce((sum, cat) => sum + cat.tests.length, 0);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Lab Recommendations</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: bottomPad + 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={styles.verifiedBanner}>
            <MaterialIcons name="verified" size={20} color={C.success} />
            <Text style={styles.verifiedTitle}>Recommended Actions</Text>
          </View>
          <Text style={styles.bannerDesc}>
            Based on your profile mapping and symptoms, our clinical engine recommends the following diagnostic steps.
          </Text>
        </Animated.View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNum}>{LAB_CATEGORIES.length}</Text>
            <Text style={styles.summaryLabel}>Categories</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNum}>{totalTests}</Text>
            <Text style={styles.summaryLabel}>Total Tests</Text>
          </View>
        </View>

        {LAB_CATEGORIES.map((cat, catIdx) => (
          <Animated.View key={cat.category} entering={FadeInDown.delay(catIdx * 80).duration(400)}>
            <View style={styles.categoryCard}>
              <View style={styles.categoryHeader}>
                <View style={[styles.categoryIconBox, { backgroundColor: `${cat.color}15` }]}>
                  <MaterialIcons name={cat.icon} size={24} color={cat.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.categoryTitle}>{cat.category}</Text>
                  <Text style={styles.categoryCount}>{cat.tests.length} tests</Text>
                </View>
                <View style={[styles.categoryBadge, { backgroundColor: `${cat.color}15` }]}>
                  <Text style={[styles.categoryBadgeText, { color: cat.color }]}>Recommended</Text>
                </View>
              </View>
              <Text style={styles.categoryDesc}>{cat.description}</Text>

              <View style={styles.testsContainer}>
                {cat.tests.map((test, testIdx) => (
                  <View
                    key={test.name}
                    style={[
                      styles.testRow,
                      testIdx < cat.tests.length - 1 && styles.testRowBorder,
                    ]}
                  >
                    <View style={styles.testBullet}>
                      <View style={[styles.testDot, { backgroundColor: cat.color }]} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.testName}>{test.name}</Text>
                      <Text style={styles.testPurpose}>{test.purpose}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </Animated.View>
        ))}

        <Animated.View entering={FadeInDown.delay(600).duration(400)}>
          <View style={styles.disclaimer}>
            <MaterialIcons name="gavel" size={16} color={C.textTertiary} />
            <Text style={styles.disclaimerText}>
              These recommendations are based on your survey responses and are for informational purposes only. Please consult with a healthcare professional before proceeding with any medical tests.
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
            <MaterialIcons name="calendar-month" size={20} color="#fff" />
            <Text style={styles.footerNextText}>Book Appointment</Text>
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
    marginBottom: 20,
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
  categoryCard: {
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  categoryIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 16,
    color: C.text,
  },
  categoryCount: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    marginTop: 2,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 11,
  },
  categoryDesc: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textSecondary,
    lineHeight: 19,
    marginBottom: 14,
  },
  testsContainer: {
    backgroundColor: C.surfaceHighlight,
    borderRadius: 8,
    overflow: "hidden",
  },
  testRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    gap: 10,
  },
  testRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  testBullet: {
    width: 20,
    paddingTop: 5,
    alignItems: "center",
  },
  testDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  testName: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 14,
    color: C.text,
  },
  testPurpose: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    marginTop: 2,
    lineHeight: 17,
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
