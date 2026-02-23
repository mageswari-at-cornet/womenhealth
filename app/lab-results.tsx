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

const SECTIONS = [
  {
    section: "Blood Test",
    icon: "water-drop" as const,
    sectionColor: C.error,
    categories: [
      {
        id: 1,
        category: "Hormonal Test",
        icon: "biotech" as const,
        color: C.primaryLight,
        tests: [
          { name: "Free and Total Testosterone", purpose: "Detects androgen excess common in PCOS" },
          { name: "Estrone and Estradiol", purpose: "Evaluates estrogen levels and ovarian activity" },
          { name: "FSH", purpose: "Assesses ovarian reserve and function" },
          { name: "HbA1c", purpose: "Measures average blood sugar over 3 months" },
          { name: "SHBG", purpose: "Low levels associated with insulin resistance and PCOS" },
          { name: "DHEA", purpose: "Measures adrenal androgen production" },
          { name: "Progesterone", purpose: "Confirms ovulation and luteal phase function" },
          { name: "LH", purpose: "Elevated LH:FSH ratio suggests PCOS" },
          { name: "Fasting Insulin (Insulin Resistance)", purpose: "Detects hyperinsulinemia and insulin resistance" },
        ],
      },
      {
        id: 2,
        category: "Fertility Test",
        icon: "favorite" as const,
        color: "#F472B6",
        tests: [
          { name: "AMH", purpose: "Assesses ovarian reserve and follicle count" },
          { name: "Inhibin B", purpose: "Evaluates granulosa cell function and ovarian reserve" },
        ],
      },
      {
        id: 3,
        category: "Rule Out Test",
        icon: "search" as const,
        color: C.warning,
        tests: [
          { name: "TSH", purpose: "Primary screening for thyroid dysfunction" },
          { name: "Free T3", purpose: "Assesses active thyroid hormone levels" },
          { name: "Free T4", purpose: "Evaluates thyroid hormone output" },
          { name: "Reverse T3", purpose: "Identifies thyroid conversion issues" },
          { name: "TPO Antibodies", purpose: "Detects autoimmune thyroid conditions" },
          { name: "Thyroglobulin Antibodies", purpose: "Screens for Hashimoto's or Graves' disease" },
          { name: "Prolactin", purpose: "Rules out hyperprolactinemia causing irregular cycles" },
          { name: "Cortisol AM", purpose: "Evaluates adrenal function and stress response" },
        ],
      },
      {
        id: 4,
        category: "Health Monitoring Test",
        icon: "monitor-heart" as const,
        color: C.success,
        tests: [
          { name: "CBC", purpose: "Complete blood count to assess overall health" },
          { name: "CMP", purpose: "Comprehensive metabolic panel for organ function" },
        ],
      },
      {
        id: 5,
        category: "Other Test",
        icon: "science" as const,
        color: "#38BDF8",
        tests: [
          { name: "Lipid Panel", purpose: "Assesses cardiovascular risk and cholesterol levels" },
          { name: "Apo B", purpose: "Measures atherogenic lipoprotein particles" },
          { name: "Lp(a)", purpose: "Genetic cardiovascular risk marker" },
          { name: "ESR", purpose: "Non-specific inflammation indicator" },
          { name: "Vitamin D", purpose: "Deficiency linked to PCOS severity" },
          { name: "hs-CRP", purpose: "High-sensitivity marker of systemic inflammation" },
        ],
      },
    ],
  },
  {
    section: "Radiology",
    icon: "radiology" as const,
    sectionColor: C.info,
    categories: [
      {
        id: 1,
        category: "Ultrasound",
        icon: "radiology" as const,
        color: C.info,
        tests: [
          { name: "Pelvic / Transvaginal Ultrasound", purpose: "Assesses ovarian morphology and cyst presence" },
          { name: "MRI (Abdomen) - Sometimes", purpose: "Detailed imaging when further evaluation is needed" },
        ],
      },
    ],
  },
];

export default function LabResultsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  let totalTests = 0;
  let totalCategories = 0;
  SECTIONS.forEach((s) => {
    totalCategories += s.categories.length;
    s.categories.forEach((c) => { totalTests += c.tests.length; });
  });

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
            <Text style={styles.summaryNum}>{totalCategories}</Text>
            <Text style={styles.summaryLabel}>Categories</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNum}>{totalTests}</Text>
            <Text style={styles.summaryLabel}>Total Tests</Text>
          </View>
        </View>

        {SECTIONS.map((section, sIdx) => (
          <Animated.View key={section.section} entering={FadeInDown.delay(sIdx * 100).duration(400)}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconBox, { backgroundColor: `${section.sectionColor}15` }]}>
                <MaterialIcons name={section.icon} size={22} color={section.sectionColor} />
              </View>
              <Text style={styles.sectionTitle}>{section.section}</Text>
              <View style={styles.sectionLine} />
            </View>

            {section.categories.map((cat, catIdx) => (
              <Animated.View key={cat.category} entering={FadeInDown.delay((sIdx * 100) + (catIdx * 60)).duration(400)}>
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
          </Animated.View>
        ))}

        <Animated.View entering={FadeInDown.delay(700).duration(400)}>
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
    marginBottom: 12,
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
