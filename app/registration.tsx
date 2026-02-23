import React, { useState, useRef, useEffect } from "react";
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
import Colors from "@/constants/colors";

const C = Colors.dark;

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"];

export default function RegistrationScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const scrollRef = useRef<ScrollView>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [bloodType, setBloodType] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [allergies, setAllergies] = useState("");
  const [medications, setMedications] = useState("");
  const [insuranceProvider, setInsuranceProvider] = useState("");
  const [insuranceId, setInsuranceId] = useState("");
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  const isValid = fullName.trim().length > 0 && email.trim().length > 0 && consent;

  const handleSubmit = async () => {
    if (!isValid) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const registration = {
      fullName,
      email,
      phone,
      dob,
      bloodType,
      emergencyName,
      emergencyPhone,
      allergies,
      medications,
      insuranceProvider,
      insuranceId,
      consent,
      registeredAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem("registration", JSON.stringify(registration));
    router.push("/lab-results");
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Patient Registration</Text>
        <View style={{ width: 40 }} />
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
                  Register your details to proceed with lab results and consultations. Fields marked with * are required.
                </Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(80).duration(400)}>
            <Text style={styles.sectionTitle}>Personal Information</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Full Name *</Text>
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
              <Text style={styles.fieldLabel}>Email Address *</Text>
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
              <Text style={styles.fieldLabel}>Date of Birth</Text>
              <TextInput
                style={styles.input}
                placeholder="MM/DD/YYYY"
                placeholderTextColor={C.textTertiary}
                value={dob}
                onChangeText={setDob}
                keyboardType="numbers-and-punctuation"
              />
            </View>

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

          <Animated.View entering={FadeInDown.delay(160).duration(400)}>
            <Text style={styles.sectionTitle}>Medical Information</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Known Allergies</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                placeholder="List any known allergies (e.g., Penicillin, Latex)"
                placeholderTextColor={C.textTertiary}
                value={allergies}
                onChangeText={setAllergies}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Current Medications</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                placeholder="List any current medications"
                placeholderTextColor={C.textTertiary}
                value={medications}
                onChangeText={setMedications}
                multiline
                numberOfLines={3}
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(240).duration(400)}>
            <Text style={styles.sectionTitle}>Emergency Contact</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Contact Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Emergency contact full name"
                placeholderTextColor={C.textTertiary}
                value={emergencyName}
                onChangeText={setEmergencyName}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Contact Phone</Text>
              <TextInput
                style={styles.input}
                placeholder="+1 (555) 000-0000"
                placeholderTextColor={C.textTertiary}
                value={emergencyPhone}
                onChangeText={setEmergencyPhone}
                keyboardType="phone-pad"
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(320).duration(400)}>
            <Text style={styles.sectionTitle}>Insurance (Optional)</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Insurance Provider</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Blue Cross, Aetna"
                placeholderTextColor={C.textTertiary}
                value={insuranceProvider}
                onChangeText={setInsuranceProvider}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Member ID</Text>
              <TextInput
                style={styles.input}
                placeholder="Insurance member ID"
                placeholderTextColor={C.textTertiary}
                value={insuranceId}
                onChangeText={setInsuranceId}
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(400).duration(400)}>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                setConsent(!consent);
              }}
              style={styles.consentRow}
            >
              <View style={[styles.checkbox, consent && styles.checkboxChecked]}>
                {consent && <MaterialIcons name="check" size={16} color="#fff" />}
              </View>
              <Text style={styles.consentText}>
                I consent to the collection and processing of my personal health data for fertility assessment purposes. *
              </Text>
            </Pressable>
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
  sectionTitle: {
    fontFamily: "Manrope_700Bold",
    fontSize: 16,
    color: C.text,
    marginBottom: 14,
    marginTop: 8,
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
  multilineInput: {
    minHeight: 80,
    textAlignVertical: "top",
    paddingTop: 12,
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
  consentRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: C.surface,
    borderRadius: 10,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: C.textTertiary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  consentText: {
    flex: 1,
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textSecondary,
    lineHeight: 19,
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
