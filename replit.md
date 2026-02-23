# Fertia - Fertility Health Assessment App

## Overview
Fertia is a clinical-grade fertility health assessment mobile app built with Expo/React Native. It helps users identify potential symptoms of PCOS and Endometriosis through a guided questionnaire, symptom mapping, lab recommendations, and tele-consultation scheduling.

## Recent Changes
- 2026-02-23: Added recommended tests page after symptoms showing personalized test panel based on patient's questionnaire and symptom data. Tests categorized by priority (Essential/Recommended/Optional) and grouped by category. Updated flow.
- 2026-02-23: Combined processing/mapping animation and patient journey dashboard into single page. Added patient registration page after symptoms. Updated flow: Questionnaire → Dashboard (mapping+journey) → Symptoms → Registration → Lab Results → Diagnostics → Appointment.
- 2026-02-23: Added lab results input page with value fields, units, reference ranges, and status badges (Pending/Normal/Abnormal/Critical) for all 29 tests. Created diagnostics page analyzing entered lab values across 5 areas (PCOS, Endometriosis, Fertility, Thyroid, Metabolic). Dashboard now links to diagnostics.
- 2026-02-23: Initial build from Stitch designs - Welcome screen, 3-step questionnaire, processing animation, patient journey dashboard, symptoms review, lab recommendations, appointment scheduling

## Architecture
- **Frontend**: Expo Router (file-based routing), React Native
- **Backend**: Express.js (minimal, serves landing page and API)
- **State**: AsyncStorage for questionnaire data persistence
- **Design**: Dark theme, purple accent (#5B2BEE), Manrope font, 8px border radius
- **No tabs**: Flow-based navigation (Welcome → Questionnaire → Dashboard → Symptoms → Recommended Tests → Registration → Lab Results → Diagnostics → Appointment)

## Screens
1. `app/index.tsx` - Welcome/Landing with Fertia branding
2. `app/questionnaire.tsx` - 6-step questionnaire (cycles, pain/symptoms, clinical history)
3. `app/dashboard.tsx` - Combined mapping animation + patient journey dashboard with 4 journey cards
4. `app/symptoms.tsx` - Symptoms review with checkboxes, PCOS/Endometriosis likelihood
5. `app/recommended-tests.tsx` - Personalized test recommendations based on symptoms/questionnaire, categorized by priority (Essential/Recommended/Optional) and test type
6. `app/registration.tsx` - Patient registration (name, email, age, height, weight, BMI auto-calc, blood type, phone)
6. `app/lab-results.tsx` - Lab results entry with input fields, units, reference ranges, status badges per test (29 tests, 6 categories: Hormonal, Fertility, Rule Out, Health Monitoring, Other, Ultrasound)
7. `app/diagnostics.tsx` - Diagnostic analysis page showing 5 assessment areas (PCOS, Endometriosis, Fertility, Thyroid, Metabolic) with likelihood scores, expandable findings
8. `app/appointment.tsx` - Tele-consultation scheduling with specialist/date/time

## Design Theme
- Color mode: Dark
- Primary: #5B2BEE (purple)
- Font: Manrope (Google Fonts)
- Border radius: 8px
- Background: #0A0A0F

## User Preferences
- Imported from Google Stitch project ID 6077262304326867055
