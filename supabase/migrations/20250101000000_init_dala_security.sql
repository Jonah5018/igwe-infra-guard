-- ============================================================
-- Migration: Initialize Dala Security Network Database
-- Creates: profiles, incidents tables with RLS policies
-- Auth model: supabase_auth (auth.uid() based policies)
-- ============================================================

-- 1. Custom ENUM types
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('User', 'Community Leader', 'Security Chief');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.incident_status AS ENUM ('Pending', 'In Progress', 'Resolved', 'Dismissed');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 2. Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text,
  role public.user_role NOT NULL DEFAULT 'User',
  state text,
  lga text,
  ward text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Incidents table
CREATE TABLE IF NOT EXISTS public.incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL,
  description text,
  type text,
  status public.incident_status NOT NULL DEFAULT 'Pending',
  location text,
  state text,
  lga text,
  ward text,
  reporter_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_ward ON public.profiles(ward);
CREATE INDEX IF NOT EXISTS idx_profiles_state ON public.profiles(state);
CREATE INDEX IF NOT EXISTS idx_incidents_reporter_id ON public.incidents(reporter_id);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON public.incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_created_at ON public.incidents(created_at DESC);

-- 5. Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;

-- 6. Helper function: check if current user is admin (Community Leader or Security Chief)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND role IN ('Community Leader', 'Security Chief')
  );
$$;

-- 7. RLS Policies for profiles
-- All authenticated users can read all profiles (to find Community Leaders by ward)
DROP POLICY IF EXISTS profiles_select_all_authenticated ON public.profiles;
CREATE POLICY profiles_select_all_authenticated
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Users can insert their own profile during signup
DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
CREATE POLICY profiles_insert_own
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- Users can update only their own profile
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- 8. RLS Policies for incidents
-- All authenticated users can view all incidents (live dashboard)
DROP POLICY IF EXISTS incidents_select_all_authenticated ON public.incidents;
CREATE POLICY incidents_select_all_authenticated
  ON public.incidents
  FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated users can create incidents (their own reports)
DROP POLICY IF EXISTS incidents_insert_authenticated ON public.incidents;
CREATE POLICY incidents_insert_authenticated
  ON public.incidents
  FOR INSERT
  TO authenticated
  WITH CHECK (reporter_id = auth.uid());

-- Only Community Leaders and Security Chiefs can update incident statuses
DROP POLICY IF EXISTS incidents_update_admin ON public.incidents;
CREATE POLICY incidents_update_admin
  ON public.incidents
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 9. Auto-create profile on auth signup via trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role, state, lga, ward)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.raw_user_meta_data->>'phone',
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'User'),
    NEW.raw_user_meta_data->>'state',
    NEW.raw_user_meta_data->>'lga',
    NEW.raw_user_meta_data->>'ward'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 10. Auto-update updated_at timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS incidents_updated_at ON public.incidents;
CREATE TRIGGER incidents_updated_at
  BEFORE UPDATE ON public.incidents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
