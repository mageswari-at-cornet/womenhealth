import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { MaterialIcons, Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
  : "http://localhost:5000";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const { login } = useAuth();

  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isFormValid = tab === "signin"
    ? email.trim().length > 0 && password.length >= 6
    : email.trim().length > 0 && password.length >= 6 && name.trim().length > 0;

  const handleSubmit = async () => {
    if (!isFormValid || loading) return;
    setError("");
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const endpoint = tab === "signin" ? "/api/auth/signin" : "/api/auth/signup";
      const body = tab === "signin"
        ? { email: email.trim(), password }
        : { email: email.trim(), password, name: name.trim() };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Something went wrong");
        setLoading(false);
        return;
      }

      await login({ id: data.id, email: data.email, name: data.name });
      router.replace("/");
    } catch (err) {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  };

  const dynamicStyles = getDynamicStyles(C);

  return (
    <KeyboardAvoidingView
      style={[dynamicStyles.container, { paddingTop: topPad }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={dynamicStyles.topBar}>
        <View style={{ width: 40 }} />
        <Text style={dynamicStyles.topBarTitle}>Fertia</Text>
        <Pressable onPress={toggleTheme} style={dynamicStyles.themeBtn}>
          <Feather
            name={mode === "dark" ? "sun" : "moon"}
            size={20}
            color={C.textSecondary}
          />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingBottom: bottomPad + 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={{ marginTop: 32 }}>
          <View style={dynamicStyles.logoCircle}>
            <MaterialIcons name="eco" size={36} color={C.primaryLight} />
          </View>
          <Text style={dynamicStyles.welcomeTitle}>
            {tab === "signin" ? "Welcome Back" : "Create Account"}
          </Text>
          <Text style={dynamicStyles.welcomeSubtitle}>
            {tab === "signin"
              ? "Sign in to continue your fertility health journey"
              : "Start your clinical-grade fertility assessment"}
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(500)}>
          <View style={dynamicStyles.tabRow}>
            <Pressable
              onPress={() => { setTab("signin"); setError(""); }}
              style={[dynamicStyles.tabBtn, tab === "signin" && dynamicStyles.tabActive]}
            >
              <Text style={[dynamicStyles.tabText, tab === "signin" && dynamicStyles.tabTextActive]}>Sign In</Text>
            </Pressable>
            <Pressable
              onPress={() => { setTab("signup"); setError(""); }}
              style={[dynamicStyles.tabBtn, tab === "signup" && dynamicStyles.tabActive]}
            >
              <Text style={[dynamicStyles.tabText, tab === "signup" && dynamicStyles.tabTextActive]}>Sign Up</Text>
            </Pressable>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(500)}>
          {tab === "signup" && (
            <View style={dynamicStyles.inputGroup}>
              <Text style={dynamicStyles.inputLabel}>Full Name</Text>
              <View style={dynamicStyles.inputWrapper}>
                <Feather name="user" size={18} color={C.textTertiary} />
                <TextInput
                  style={dynamicStyles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor={C.textTertiary}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>
            </View>
          )}

          <View style={dynamicStyles.inputGroup}>
            <Text style={dynamicStyles.inputLabel}>Email</Text>
            <View style={dynamicStyles.inputWrapper}>
              <Feather name="mail" size={18} color={C.textTertiary} />
              <TextInput
                style={dynamicStyles.input}
                placeholder="Enter your email"
                placeholderTextColor={C.textTertiary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          <View style={dynamicStyles.inputGroup}>
            <Text style={dynamicStyles.inputLabel}>Password</Text>
            <View style={dynamicStyles.inputWrapper}>
              <Feather name="lock" size={18} color={C.textTertiary} />
              <TextInput
                style={dynamicStyles.input}
                placeholder="Enter your password"
                placeholderTextColor={C.textTertiary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Feather
                  name={showPassword ? "eye-off" : "eye"}
                  size={18}
                  color={C.textTertiary}
                />
              </Pressable>
            </View>
          </View>

          {!!error && (
            <View style={dynamicStyles.errorBox}>
              <MaterialIcons name="error-outline" size={16} color={C.error} />
              <Text style={dynamicStyles.errorText}>{error}</Text>
            </View>
          )}

          <Pressable
            onPress={handleSubmit}
            disabled={!isFormValid || loading}
            style={({ pressed }) => [
              dynamicStyles.submitBtn,
              (!isFormValid || loading) && { opacity: 0.4 },
              pressed && isFormValid && !loading && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Text style={dynamicStyles.submitText}>
                  {tab === "signin" ? "Sign In" : "Create Account"}
                </Text>
                <MaterialIcons name="arrow-forward" size={20} color="#fff" />
              </>
            )}
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(500)}>
          <View style={dynamicStyles.secureRow}>
            <Feather name="shield" size={14} color={C.textTertiary} />
            <Text style={dynamicStyles.secureText}>Your data is encrypted and secure</Text>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function getDynamicStyles(C: any) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: C.background },
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    topBarTitle: {
      fontFamily: "Manrope_700Bold",
      fontSize: 18,
      color: C.text,
    },
    themeBtn: {
      width: 40,
      height: 40,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 20,
      backgroundColor: C.surface,
      borderWidth: 1,
      borderColor: C.border,
    },
    logoCircle: {
      width: 72,
      height: 72,
      borderRadius: 20,
      backgroundColor: C.primaryDim,
      alignItems: "center",
      justifyContent: "center",
      alignSelf: "center",
      marginBottom: 24,
      borderWidth: 1,
      borderColor: C.primaryBorder,
    },
    welcomeTitle: {
      fontFamily: "Manrope_800ExtraBold",
      fontSize: 28,
      color: C.text,
      textAlign: "center",
      marginBottom: 8,
    },
    welcomeSubtitle: {
      fontFamily: "Manrope_400Regular",
      fontSize: 14,
      color: C.textSecondary,
      textAlign: "center",
      lineHeight: 21,
      marginBottom: 32,
      paddingHorizontal: 16,
    },
    tabRow: {
      flexDirection: "row",
      backgroundColor: C.surface,
      borderRadius: 12,
      padding: 4,
      marginBottom: 24,
      borderWidth: 1,
      borderColor: C.border,
    },
    tabBtn: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 10,
      alignItems: "center",
    },
    tabActive: {
      backgroundColor: C.primary,
    },
    tabText: {
      fontFamily: "Manrope_600SemiBold",
      fontSize: 15,
      color: C.textSecondary,
    },
    tabTextActive: {
      color: "#FFFFFF",
    },
    inputGroup: {
      marginBottom: 16,
    },
    inputLabel: {
      fontFamily: "Manrope_600SemiBold",
      fontSize: 13,
      color: C.textSecondary,
      marginBottom: 8,
    },
    inputWrapper: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: C.surface,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 14,
      borderWidth: 1,
      borderColor: C.border,
      gap: 10,
    },
    input: {
      flex: 1,
      fontFamily: "Manrope_500Medium",
      fontSize: 15,
      color: C.text,
    },
    errorBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: C.errorDim,
      borderRadius: 8,
      padding: 12,
      marginBottom: 16,
    },
    errorText: {
      fontFamily: "Manrope_500Medium",
      fontSize: 13,
      color: C.error,
      flex: 1,
    },
    submitBtn: {
      backgroundColor: C.primary,
      borderRadius: 12,
      paddingVertical: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: 8,
    },
    submitText: {
      fontFamily: "Manrope_600SemiBold",
      fontSize: 16,
      color: "#fff",
    },
    secureRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      marginTop: 24,
    },
    secureText: {
      fontFamily: "Manrope_400Regular",
      fontSize: 13,
      color: C.textTertiary,
    },
  });
}
