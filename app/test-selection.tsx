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

export default function TestSelectionScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const scrollRef = useRef<ScrollView>(null);

  const [tests, setTests] = useState<TestItem[]>([]);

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
    })();
  }, []);

  const toggleTest = (idx: number) => {
    if (tests[idx].mandatory) return;
    Haptics.selectionAsync();
    setTests((prev) => prev.map((t, i) => i === idx ? { ...t, checked: !t.checked } : t));
  };

  const selectedCount = tests.filter((t) => t.checked).length;
  const mandatoryTests = tests.filter((t) => t.mandatory);
  const optionalTests = tests.filter((t) => !t.mandatory);

  const handleConfirm = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const selected = tests.filter((t) => t.checked).map((t) => t.name);
    await AsyncStorage.setItem("selectedTests", JSON.stringify(selected));
    router.push("/appointment");
  };

  return (
    <View style={[{ flex: 1, backgroundColor: C.background }, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: C.text }]}>Test Selection</Text>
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
          <View style={[styles.infoBanner, { backgroundColor: C.primaryDim, borderColor: C.primaryBorder }]}>
            <MaterialIcons name="science" size={22} color={C.primaryLight} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.infoTitle, { color: C.text }]}>Select Your Tests</Text>
              <Text style={[styles.infoDesc, { color: C.textSecondary }]}>
                Mandatory tests are pre-selected and cannot be unchecked. You may add optional tests based on your preference.
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <View style={[styles.summaryRow]}>
            <View style={[styles.summaryCard, { backgroundColor: C.surface, borderColor: C.border }]}>
              <Text style={[styles.summaryCount, { color: C.error }]}>{mandatoryTests.length}</Text>
              <Text style={[styles.summaryLabel, { color: C.textTertiary }]}>Mandatory</Text>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: C.surface, borderColor: C.border }]}>
              <Text style={[styles.summaryCount, { color: C.warning }]}>{optionalTests.filter(t => t.checked).length}</Text>
              <Text style={[styles.summaryLabel, { color: C.textTertiary }]}>Optional Added</Text>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: C.surface, borderColor: C.border }]}>
              <Text style={[styles.summaryCount, { color: C.text }]}>{selectedCount}</Text>
              <Text style={[styles.summaryLabel, { color: C.textTertiary }]}>Total</Text>
            </View>
          </View>
        </Animated.View>

        {mandatoryTests.length > 0 && (
          <Animated.View entering={FadeInDown.delay(150).duration(400)}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionDot, { backgroundColor: C.error }]} />
              <Text style={[styles.sectionTitle, { color: C.text }]}>Mandatory Tests</Text>
              <View style={[styles.sectionBadge, { backgroundColor: C.errorDim }]}>
                <Text style={[styles.sectionBadgeText, { color: C.error }]}>{mandatoryTests.length}</Text>
              </View>
            </View>
            {mandatoryTests.map((test, idx) => {
              const realIdx = tests.indexOf(test);
              return (
                <View key={test.name} style={[styles.testCard, { backgroundColor: C.surface, borderColor: C.border }]}>
                  <View style={[styles.checkbox, styles.checkboxLocked, { backgroundColor: C.primary, borderColor: C.primary }]}>
                    <MaterialIcons name="check" size={16} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.testName, { color: C.text }]}>{test.name}</Text>
                    <Text style={[styles.testReason, { color: C.textTertiary }]}>{test.reason}</Text>
                  </View>
                  <View style={[styles.lockBadge, { backgroundColor: C.errorDim }]}>
                    <MaterialIcons name="lock" size={12} color={C.error} />
                    <Text style={[styles.lockText, { color: C.error }]}>Required</Text>
                  </View>
                </View>
              );
            })}
          </Animated.View>
        )}

        {optionalTests.length > 0 && (
          <Animated.View entering={FadeInDown.delay(250).duration(400)}>
            <View style={[styles.sectionHeader, { marginTop: 16 }]}>
              <View style={[styles.sectionDot, { backgroundColor: C.warning }]} />
              <Text style={[styles.sectionTitle, { color: C.text }]}>Optional Tests</Text>
              <View style={[styles.sectionBadge, { backgroundColor: C.warningDim }]}>
                <Text style={[styles.sectionBadgeText, { color: C.warning }]}>{optionalTests.length}</Text>
              </View>
            </View>
            {optionalTests.map((test) => {
              const realIdx = tests.indexOf(test);
              return (
                <Pressable key={test.name} onPress={() => toggleTest(realIdx)} style={[styles.testCard, { backgroundColor: C.surface, borderColor: C.border }]}>
                  <View style={[
                    styles.checkbox,
                    test.checked
                      ? { backgroundColor: C.primary, borderColor: C.primary }
                      : { backgroundColor: "transparent", borderColor: C.borderLight },
                  ]}>
                    {test.checked && <MaterialIcons name="check" size={16} color="#fff" />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.testName, { color: C.text }]}>{test.name}</Text>
                    <Text style={[styles.testReason, { color: C.textTertiary }]}>{test.reason}</Text>
                  </View>
                </Pressable>
              );
            })}
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <View style={[styles.disclaimerCard, { backgroundColor: C.surface, borderColor: C.border }]}>
            <MaterialIcons name="info-outline" size={18} color={C.textTertiary} />
            <Text style={[styles.disclaimerText, { color: C.textTertiary }]}>
              Your healthcare provider may recommend additional tests during consultation. Mandatory tests are required based on your assessment results.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 12, backgroundColor: C.background, borderTopColor: C.border }]}>
        <View style={styles.footerButtons}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.footerBack, { borderColor: C.border }, pressed && { opacity: 0.7 }]}
          >
            <Feather name="arrow-left" size={18} color={C.textSecondary} />
            <Text style={[styles.footerBackText, { color: C.textSecondary }]}>Back</Text>
          </Pressable>
          <Pressable
            onPress={handleConfirm}
            style={({ pressed }) => [
              styles.footerNext,
              { backgroundColor: C.primary },
              pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
          >
            <MaterialIcons name="event-available" size={20} color="#fff" />
            <Text style={styles.footerNextText}>Confirm & Book</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  checkboxLocked: { opacity: 1 },
  testName: { fontFamily: "Manrope_600SemiBold", fontSize: 14 },
  testReason: { fontFamily: "Manrope_400Regular", fontSize: 12, marginTop: 2 },
  lockBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  lockText: { fontFamily: "Manrope_600SemiBold", fontSize: 10 },
  disclaimerCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, borderRadius: 8, padding: 14, marginTop: 16, borderWidth: 1 },
  disclaimerText: { fontFamily: "Manrope_400Regular", fontSize: 12, flex: 1, lineHeight: 18 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  footerButtons: { flexDirection: "row", alignItems: "center", gap: 12 },
  footerBack: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 16, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1.5 },
  footerBackText: { fontFamily: "Manrope_600SemiBold", fontSize: 15 },
  footerNext: { flex: 1, borderRadius: 12, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  footerNextText: { fontFamily: "Manrope_600SemiBold", fontSize: 16, color: "#fff" },
});
