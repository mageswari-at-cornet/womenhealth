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

const LAB_TESTS = [
  {
    category: "Hormonal",
    icon: "biotech" as const,
    color: C.primaryLight,
    title: "Hormonal Panel",
    subtitle: "(Testosterone, LH, FSH)",
    reason: "Indicated by reported irregular cycle, acne, and androgenic symptoms.",
  },
  {
    category: "Metabolic",
    icon: "monitor-heart" as const,
    color: C.warning,
    title: "Metabolic Screen",
    subtitle: "(HbA1c, Fasting Insulin)",
    reason: "Indicated by weight fluctuation history and reported fatigue levels.",
  },
  {
    category: "Imaging",
    icon: "radiology" as const,
    color: C.info,
    title: "Pelvic Ultrasound",
    subtitle: "Internal transvaginal scan",
    reason: "Recommended to assess ovarian morphology as no scan was recorded in the last 12 months.",
  },
];

export default function LabResultsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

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

        <Text style={styles.sectionTitle}>Suggested Laboratory Tests</Text>

        {LAB_TESTS.map((test, i) => (
          <Animated.View key={test.title} entering={FadeInDown.delay(i * 100).duration(400)}>
            <View style={styles.testCard}>
              <View style={styles.testHeader}>
                <View style={[styles.testIconBox, { backgroundColor: `${test.color}15` }]}>
                  <MaterialIcons name={test.icon} size={24} color={test.color} />
                </View>
                <View style={styles.testCategoryBadge}>
                  <Text style={[styles.testCategoryText, { color: test.color }]}>{test.category}</Text>
                </View>
              </View>
              <Text style={styles.testTitle}>{test.title}</Text>
              <Text style={styles.testSubtitle}>{test.subtitle}</Text>
              <View style={styles.reasonRow}>
                <MaterialIcons name="info" size={14} color={C.textTertiary} />
                <Text style={styles.reasonText}>{test.reason}</Text>
              </View>
            </View>
          </Animated.View>
        ))}

        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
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
    marginBottom: 28,
  },
  sectionTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 16,
    color: C.text,
    marginBottom: 16,
  },
  testCard: {
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  testHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  testIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  testCategoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: C.surfaceHighlight,
  },
  testCategoryText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 12,
  },
  testTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 17,
    color: C.text,
    marginBottom: 2,
  },
  testSubtitle: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textSecondary,
    marginBottom: 12,
  },
  reasonRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: C.surfaceHighlight,
    borderRadius: 6,
    padding: 10,
  },
  reasonText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    flex: 1,
    lineHeight: 18,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: C.surfaceElevated,
    borderRadius: 8,
    padding: 14,
    marginTop: 8,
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
