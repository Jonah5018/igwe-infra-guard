# Plan: Upgrade Backend to Supabase & Voice Input Integration

This plan outlines the steps to migrate the application's local storage to Supabase, implement secure authentication with role-based access, add a cascading location-based registration flow, and integrate voice transcription.

## Scope Summary
- **Data Persistence:** Migrate local report storage to a Supabase 'Incidents' table.
- **Authentication:** Implement Supabase Auth with custom user roles (Community Leader, Security Chief).
- **Admin Security:** Protect the Admin Dashboard via role-based access control (RBAC).
- **Registration Flow:** New multi-step registration with cascading State > LGA > Ward dropdowns.
- **Dynamic Contact:** Display Community Leader contact info on the dashboard based on user's Ward.
- **Voice Transcription:** Implement Web Speech API for English (en-NG) and Igbo (ig-NG).

## Auth & RLS model
**Auth in scope:** yes
**Model:** supabase_auth
**RLS strategy:**
- `incidents`: 
  - `SELECT`: Authenticated users can view reports (or specific subsets).
  - `INSERT`: Authenticated users can submit reports.
  - `UPDATE`: Only users with role 'Community Leader' or 'Security Chief' can update status.
- `profiles`:
  - `SELECT`: Public/Authenticated (to fetch Leader contact info).
  - `INSERT`: New users during signup.
**Frontend implication:** Unauthorized access to Admin tab redirects to Login/Home. Toast errors on RLS failures.

## Migration baseline
**Local migrations in project:** none
**User confirmed proceed on connected DB:** yes (credentials provided)

## Affected Areas
- **Database:** New `incidents` and `profiles` tables.
- **Auth:** Supabase Auth integration.
- **UI Components:** `ReportForm`, `AdminDashboard`, `App` (routing/tabs), new `Auth` components.
- **State Management:** Update `useTickets` hook to fetch from Supabase.
- **Voice Integration:** `ReportForm` microphone button logic.

## Phases

### Phase 1: Database & RLS (Supabase)
1. Create `profiles` table with columns: `id (uuid, pk)`, `full_name`, `phone`, `role` (enum: 'User', 'Community Leader', 'Security Chief'), `state`, `lga`, `ward`.
2. Create `incidents` table with columns: `id (uuid, pk)`, `created_at`, `title`, `description`, `type`, `status`, `location`, `reporter_id (uuid, fk profiles.id)`.
3. Enable RLS on both tables.
4. Define RLS policies:
   - `profiles`: Users can read all (to find leaders) but only update their own.
   - `incidents`: Authenticated users can read/insert. Update restricted to specific roles.

### Phase 2: Authentication & Registration UI
1. Implement `SignUp` and `Login` components.
2. In `SignUp`, implement cascading dropdowns for Nigeria:
   - State: Abia, Anambra, Ebonyi, Enugu, Imo.
   - LGA & Ward mappings (hardcoded or fetched).
3. Ensure registration saves data to both Supabase Auth and the `profiles` table.

### Phase 3: Data Integration (CRUD)
1. Update `src/hooks/useTickets.ts` (or create a new service) to use `@supabase/supabase-js`.
2. Replace local state/localStorage logic in `ReportForm` with Supabase `INSERT`.
3. Replace local state in `AdminDashboard` with Supabase `SELECT` and `UPDATE` (status changes).

### Phase 4: Admin Security & Dashboard Logic
1. Update `App.tsx` or `AdminDashboard` to check the current user's role from the `profiles` table.
2. If role is not 'Community Leader' or 'Security Chief', deny access to the Admin tab.
3. On the User Dashboard (Report tab), fetch the `profiles` entry for the 'Community Leader' of the user's specific `ward` and display their phone number.

### Phase 5: Voice Input Implementation
1. Integrate Web Speech API in `ReportForm.tsx`.
2. Support `en-NG` and `ig-NG` based on the current language context.
3. Bind the transcription result to the 'Issue Description' field.

## Execution Handoff

**Plan status:** ready

**Dispatch order:**
1. supabase_engineer — Setup tables and RLS policies.
2. frontend_engineer — Implement Auth UI, Registration logic, and Supabase data hooks.
3. frontend_engineer — Implement Voice Input and final Dashboard polish.

**Per-agent instructions:**

### 1. supabase_engineer
- **Phases:** Phase 1
- **Scope:** Create `profiles` and `incidents` tables. Set up Enums for roles and status. Implement RLS policies.
- **Files:** Create `supabase/migrations/<timestamp>_init.sql`.
- **Depends on:** none
- **Acceptance criteria:** Tables exist in Supabase; RLS prevents non-admin updates to `incidents`.

### 2. frontend_engineer (Auth & Data)
- **Phases:** Phase 2, 3, 4
- **Scope:** 
  - Install `@supabase/supabase-js`.
  - Create Auth flow (Login/Signup).
  - Implement cascading State/LGA/Ward logic in Signup.
  - Connect `ReportForm` and `AdminDashboard` to Supabase.
  - Implement role-based visibility for Admin tab.
  - Display Community Leader contact based on user's ward.
- **Files:** `src/App.tsx`, `src/hooks/useTickets.ts`, `src/components/ReportForm.tsx`, `src/components/AdminDashboard.tsx`, new `src/components/Auth.tsx`.
- **Depends on:** Phase 1
- **Acceptance criteria:** User can sign up with location; reports are saved to DB; Admin tab is restricted by role.

### 3. frontend_engineer (Voice)
- **Phases:** Phase 5
- **Scope:** Use `window.SpeechRecognition` or `window.webkitSpeechRecognition`. Toggle on mic click. Set `lang` to `en-NG` or `ig-NG`.
- **Files:** `src/components/ReportForm.tsx`.
- **Depends on:** none
- **Acceptance criteria:** Clicking mic transcribes speech into the textarea in the correct language.

**Do not dispatch:**
- quick_fix_engineer (not needed for these major features)

IS_SUPABASE_REQUIRED: true
