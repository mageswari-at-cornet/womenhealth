import React, { useState } from "react";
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
import { useTheme } from "@/contexts/ThemeContext";

const SPECIALISTS = [
  "Dr. Sarah Mitchell (Reproductive Endo)",
  "Dr. James Wilson (Fertility Specialist)",
  "Dr. Elena Rodriguez (PCOS Expert)",
];

const DAYS = [
  { day: "Mon", date: 23 },
  { day: "Tue", date: 24 },
  { day: "Wed", date: 25 },
  { day: "Thu", date: 26 },
  { day: "Fri", date: 27 },
  { day: "Sat", date: 28 },
];

const TIME_SLOTS = ["09:00 AM", "10:30 AM", "11:15 AM", "01:45 PM", "02:00 PM", "04:30 PM"];

export default function AppointmentScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { colors: C, mode, toggleTheme } = useTheme();
  const styles = createStyles(C);

  const [specialist, setSpecialist] = useState(SPECIALISTS[0]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedDay, setSelectedDay] = useState(25);
  const [selectedTime, setSelectedTime] = useState("");

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-left" size={24} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Tele-consultation</Text>
        <Pressable onPress={toggleTheme} style={{ padding: 8 }}>
          <Feather name={mode === "dark" ? "sun" : "moon"} size={22} color={C.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: bottomPad + 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={styles.patientCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>AJ</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.patientName}>Alex Johnson</Text>
              <Text style={styles.patientType}>Type A PCOS</Text>
            </View>
            <MaterialIcons name="open-in-full" size={18} color={C.textTertiary} />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <Text style={styles.sectionLabel}>Select Specialist</Text>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              setShowDropdown(!showDropdown);
            }}
            style={styles.dropdown}
          >
            <Text style={styles.dropdownText}>{specialist}</Text>
            <MaterialIcons name="unfold-more" size={20} color={C.textTertiary} />
          </Pressable>
          {showDropdown && (
            <View style={styles.dropdownList}>
              {SPECIALISTS.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setSpecialist(s);
                    setShowDropdown(false);
                  }}
                  style={[styles.dropdownItem, specialist === s && styles.dropdownItemSelected]}
                >
                  <Text style={[styles.dropdownItemText, specialist === s && styles.dropdownItemTextSelected]}>
                    {s}
                  </Text>
                  {specialist === s && <MaterialIcons name="check" size={18} color={C.primaryLight} />}
                </Pressable>
              ))}
            </View>
          )}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <Text style={styles.sectionLabel}>Select Date</Text>
          <Text style={styles.monthLabel}>October 2023</Text>
          <View style={styles.daysRow}>
            {DAYS.map((d) => (
              <Pressable
                key={d.date}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedDay(d.date);
                }}
                style={[styles.dayChip, selectedDay === d.date && styles.dayChipSelected]}
              >
                <Text style={[styles.dayName, selectedDay === d.date && styles.dayNameSelected]}>
                  {d.day}
                </Text>
                <Text style={[styles.dayDate, selectedDay === d.date && styles.dayDateSelected]}>
                  {d.date}
                </Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <Text style={styles.sectionLabel}>Available Time Slots</Text>
          <View style={styles.timeSlotsGrid}>
            {TIME_SLOTS.map((time) => (
              <Pressable
                key={time}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedTime(time);
                }}
                style={[styles.timeSlot, selectedTime === time && styles.timeSlotSelected]}
              >
                <Text style={[styles.timeText, selectedTime === time && styles.timeTextSelected]}>
                  {time}
                </Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <View style={styles.focusCard}>
            <View style={styles.focusHeader}>
              <MaterialIcons name="description" size={18} color={C.textSecondary} />
              <Text style={styles.focusLabel}>Consultation Focus</Text>
            </View>
            <Text style={styles.focusText}>
              Initial PCOS management plan and diagnostic review based on recent lab results (Type A Profile).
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
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.replace("/dashboard");
            }}
            disabled={!selectedTime}
            style={({ pressed }) => [
              styles.footerNext,
              !selectedTime && styles.footerNextDisabled,
              pressed && selectedTime ? { opacity: 0.85, transform: [{ scale: 0.98 }] } : {},
            ]}
          >
            <MaterialIcons name="event-available" size={20} color={!selectedTime ? C.textTertiary : "#fff"} />
            <Text style={[styles.footerNextText, !selectedTime && styles.footerNextTextDisabled]}>
              Confirm Appointment
            </Text>
          </Pressable>
        </View>
        <Text style={styles.noteText}>
          A secure video link will be sent to the patient 15 mins prior.
        </Text>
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
  patientCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: C.border,
    gap: 14,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.primaryDim,
    borderWidth: 1,
    borderColor: C.primaryBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: "Manrope_700Bold",
    fontSize: 18,
    color: C.primaryLight,
  },
  patientName: {
    fontFamily: "Manrope_700Bold",
    fontSize: 17,
    color: C.text,
  },
  patientType: {
    fontFamily: "Manrope_500Medium",
    fontSize: 13,
    color: C.primaryLight,
    marginTop: 2,
  },
  sectionLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 16,
    color: C.text,
    marginBottom: 12,
  },
  monthLabel: {
    fontFamily: "Manrope_500Medium",
    fontSize: 14,
    color: C.textSecondary,
    marginBottom: 12,
    marginTop: -4,
  },
  dropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.surface,
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 8,
  },
  dropdownText: {
    fontFamily: "Manrope_500Medium",
    fontSize: 14,
    color: C.text,
    flex: 1,
  },
  dropdownList: {
    backgroundColor: C.surfaceElevated,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 20,
    overflow: "hidden",
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  dropdownItemSelected: {
    backgroundColor: C.primaryDim,
  },
  dropdownItemText: {
    fontFamily: "Manrope_500Medium",
    fontSize: 14,
    color: C.textSecondary,
  },
  dropdownItemTextSelected: { color: C.primaryLight },
  daysRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
  },
  dayChip: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    gap: 4,
  },
  dayChipSelected: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  dayName: {
    fontFamily: "Manrope_500Medium",
    fontSize: 12,
    color: C.textTertiary,
  },
  dayNameSelected: { color: "rgba(255,255,255,0.8)" },
  dayDate: {
    fontFamily: "Manrope_700Bold",
    fontSize: 18,
    color: C.text,
  },
  dayDateSelected: { color: "#fff" },
  timeSlotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  timeSlot: {
    width: "31%",
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
  },
  timeSlotSelected: {
    backgroundColor: C.primaryDim,
    borderColor: C.primaryBorder,
  },
  timeText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 13,
    color: C.textSecondary,
  },
  timeTextSelected: { color: C.primaryLight },
  focusCard: {
    backgroundColor: C.surface,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  focusHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  focusLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 14,
    color: C.textSecondary,
  },
  focusText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    color: C.textTertiary,
    lineHeight: 20,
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
    backgroundColor: C.surfaceHighlight,
  },
  footerNextText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
  footerNextTextDisabled: {
    color: C.textTertiary,
  },
  noteText: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: C.textTertiary,
    textAlign: "center",
    marginTop: 10,
  },
});
