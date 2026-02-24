import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Platform,
  TextInput,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { MaterialIcons, Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "@/contexts/ThemeContext";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"];

export default function RegistrationScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const styles = createStyles(C);
  const scrollRef = useRef<ScrollView>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bloodType, setBloodType] = useState("");

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  const bmi = useMemo(() => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (!h || !w || h <= 0) return "";
    const heightM = h / 100;
    return (w / (heightM * heightM)).toFixed(1);
  }, [height, weight]);

  const isValid =
    fullName.trim().length > 0 &&
    email.trim().length > 0 &&
    phone.trim().length > 0 &&
    age.trim().length > 0 &&
    height.trim().length > 0 &&
    weight.trim().length > 0 &&
    bloodType.length > 0;

  const handleSubmit = async () => {
    if (!isValid) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const registration = {
      fullName,
      email,
      phone,
      age,
      height,
      weight,
      bmi,
      bloodType,
      registeredAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem("registration", JSON.stringify(registration));
    router.push("/test-selection");
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Patient Registration</Text>
        <Pressable onPress={toggleTheme} style={{ padding: 8 }}>
          <Feather name={mode === "dark" ? "sun" : "moon"} size={22} color={C.text} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={{ paddingBottom: bottomPad + 110, paddingHorizontal: 20 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View entering={FadeInDown.duration(400)}>
            <View style={styles.infoBanner}>
              <MaterialIcons name="person-add" size={20} color={C.primaryLight} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>Complete Your Profile</Text>
                <Text style={styles.infoText}>
                  All fields are required to proceed with lab results and consultations.
                </Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(80).duration(400)}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Full Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor={C.textTertiary}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email ID</Text>
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor={C.textTertiary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Phone Number</Text>
              <TextInput
                style={styles.input}
                placeholder="+1 (555) 000-0000"
                placeholderTextColor={C.textTertiary}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Age</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 28"
                placeholderTextColor={C.textTertiary}
                value={age}
                onChangeText={setAge}
                keyboardType="numeric"
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(160).duration(400)}>
            <View style={styles.rowFields}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={styles.fieldLabel}>Height (cm)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., 165"
                  placeholderTextColor={C.textTertiary}
                  value={height}
                  onChangeText={setHeight}
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={styles.fieldLabel}>Weight (kg)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., 60"
                  placeholderTextColor={C.textTertiary}
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.bmiCard}>
              <View style={styles.bmiHeader}>
                <MaterialIcons name="monitor-weight" size={20} color={C.primaryLight} />
                <Text style={styles.bmiLabel}>BMI (Auto-calculated)</Text>
              </View>
              <Text style={styles.bmiValue}>{bmi || "—"}</Text>
              {!!bmi && (
                <Text style={styles.bmiCategory}>
                  {parseFloat(bmi) < 18.5
                    ? "Underweight"
                    : parseFloat(bmi) < 25
                      ? "Normal"
                      : parseFloat(bmi) < 30
                        ? "Overweight"
                        : "Obese"}
                </Text>
              )}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(240).duration(400)}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Blood Type</Text>
              <View style={styles.chipRow}>
                {BLOOD_TYPES.map((bt) => (
                  <Pressable
                    key={bt}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setBloodType(bloodType === bt ? "" : bt);
                    }}
                    style={[styles.chip, bloodType === bt && styles.chipSelected]}
                  >
                    <Text style={[styles.chipText, bloodType === bt && styles.chipTextSelected]}>{bt}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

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
            onPress={handleSubmit}
            disabled={!isValid}
            style={({ pressed }) => [
              styles.footerNext,
              !isValid && styles.footerNextDisabled,
              pressed && isValid && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
          >
            <MaterialIcons name="how-to-reg" size={20} color="#fff" />
            <Text style={styles.footerNextText}>Register & Continue</Text>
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
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: C.primaryDim,
    borderRadius: 10,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: C.primaryBorder,
  },
  infoTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 16,
    color: C.text,
    marginBottom: 4,
  },
  infoText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textSecondary,
    lineHeight: 19,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 13,
    color: C.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: C.surface,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontFamily: "Manrope_500Medium",
    fontSize: 15,
    color: C.text,
    borderWidth: 1,
    borderColor: C.border,
  },
  rowFields: {
    flexDirection: "row",
    gap: 12,
  },
  bmiCard: {
    backgroundColor: C.surface,
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
  },
  bmiHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  bmiLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 13,
    color: C.textSecondary,
  },
  bmiValue: {
    fontFamily: "Manrope_700Bold",
    fontSize: 32,
    color: C.text,
  },
  bmiCategory: {
    fontFamily: "Manrope_500Medium",
    fontSize: 13,
    color: C.primaryLight,
    marginTop: 4,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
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
  chipTextSelected: {
    color: C.primaryLight,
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
  footerNextDisabled: {
    opacity: 0.4,
  },
  footerNextText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
