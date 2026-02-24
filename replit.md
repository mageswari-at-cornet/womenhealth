# Fertia - Fertility Health Assessment App

## Overview
Fertia is a clinical-grade fertility health assessment mobile app built with Expo/React Native. It helps users identify potential symptoms of PCOS and Endometriosis through a guided questionnaire, symptom mapping, lab recommendations, and tele-consultation scheduling.

## Recent Changes
- 2026-02-24: Added email/password authentication (sign in/sign up) with PostgreSQL + Drizzle ORM + bcrypt. Created login page with tabs. Added dark/light mode toggle (sun/moon icon) across ALL pages using ThemeContext. Created results page (post-questionnaire) showing PCOS/Endometriosis risk with pie charts and test recommendations. Created test-selection page with mandatory (locked) and optional (toggleable) tests. Updated flow: Login → Welcome → Questionnaire → Results → Registration → Test Selection → Appointment.
- 2026-02-23: Added recommended tests page after symptoms showing personalized test panel based on patient's questionnaire and symptom data. Tests categorized by priority (Essential/Recommended/Optional) and grouped by category. Updated flow.
- 2026-02-23: Combined processing/mapping animation and patient journey dashboard into single page. Added patient registration page after symptoms. Updated flow.
- 2026-02-23: Added lab results input page with value fields, units, reference ranges, and status badges for all 29 tests. Created diagnostics page analyzing entered lab values across 5 areas.
- 2026-02-23: Initial build from Stitch designs - Welcome screen, 3-step questionnaire, processing animation, patient journey dashboard, symptoms review, lab recommendations, appointment scheduling

## Architecture
- **Frontend**: Expo Router (file-based routing), React Native
- **Backend**: Express.js with PostgreSQL (Drizzle ORM) for auth API
- **Auth**: Email/password with bcrypt password hashing, stored in PostgreSQL users table
- **State**: AsyncStorage for questionnaire/registration data, ThemeContext for dark/light mode, AuthContext for auth state
- **Design**: Dark/Light theme toggle, purple accent (#5B2BEE), Manrope font, 8px border radius
- **Flow**: Login → Welcome → Questionnaire → Results → Registration → Test Selection → Appointment

## Key Files
- `app/login.tsx` - Login/signup page with email/password auth
- `app/index.tsx` - Welcome page (requires auth)
- `app/questionnaire.tsx` - 6-step questionnaire
- `app/results.tsx` - Post-questionnaire PCOS/Endometriosis risk analysis with pie charts
- `app/registration.tsx` - Patient registration form
- `app/test-selection.tsx` - Mandatory (locked) and optional (toggleable) test selection
- `app/appointment.tsx` - Tele-consultation scheduling
- `app/dashboard.tsx` - Patient journey dashboard
- `app/symptoms.tsx` - Symptoms review
- `app/recommended-tests.tsx` - Test recommendations by priority
- `app/lab-results.tsx` - Lab results entry (29 tests, 6 categories)
- `app/diagnostics.tsx` - Diagnostic analysis (5 assessment areas)
- `contexts/ThemeContext.tsx` - Dark/light mode context
- `contexts/AuthContext.tsx` - Authentication context
- `constants/colors.ts` - Dark and light theme color definitions
- `server/routes.ts` - API routes (auth endpoints)
- `server/storage.ts` - Database storage layer
- `shared/schema.ts` - Drizzle schema (users table)

## Design Theme
- Color modes: Dark (#0A0A0F background) and Light (#F8F8FC background)
- Primary: #5B2BEE (purple)
- Font: Manrope (Google Fonts)
- Border radius: 8px
- Theme toggle: Sun/moon Feather icon in header of every page

## API Endpoints
- POST /api/auth/signup - { email, password, name } → Creates account
- POST /api/auth/signin - { email, password } → Returns user

## User Preferences
- Imported from Google Stitch project ID 6077262304326867055
