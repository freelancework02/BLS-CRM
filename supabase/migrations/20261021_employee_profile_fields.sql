-- Migration: 20261021_employee_profile_fields.sql
-- Module: Employee & User Profile Customization
-- Adds extended profile fields: Name, Date of Joining, Date of Birth, Address, PAN Number, Designation, Mobile Number, Email, Personal Email

-- 1. Ensure columns exist on public.user_accounts
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user_accounts') THEN
        -- full_name
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'user_accounts' AND column_name = 'full_name') THEN
            ALTER TABLE public.user_accounts ADD COLUMN full_name VARCHAR(255);
        END IF;

        -- designation
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'user_accounts' AND column_name = 'designation') THEN
            ALTER TABLE public.user_accounts ADD COLUMN designation VARCHAR(150);
        END IF;

        -- date_of_joining
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'user_accounts' AND column_name = 'date_of_joining') THEN
            ALTER TABLE public.user_accounts ADD COLUMN date_of_joining DATE;
        END IF;

        -- date_of_birth
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'user_accounts' AND column_name = 'date_of_birth') THEN
            ALTER TABLE public.user_accounts ADD COLUMN date_of_birth DATE;
        END IF;

        -- address
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'user_accounts' AND column_name = 'address') THEN
            ALTER TABLE public.user_accounts ADD COLUMN address TEXT;
        END IF;

        -- pan_number
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'user_accounts' AND column_name = 'pan_number') THEN
            ALTER TABLE public.user_accounts ADD COLUMN pan_number VARCHAR(20);
        END IF;

        -- mobile
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'user_accounts' AND column_name = 'mobile') THEN
            ALTER TABLE public.user_accounts ADD COLUMN mobile VARCHAR(30);
        END IF;

        -- email
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'user_accounts' AND column_name = 'email') THEN
            ALTER TABLE public.user_accounts ADD COLUMN email VARCHAR(255);
        END IF;

        -- personal_email
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'user_accounts' AND column_name = 'personal_email') THEN
            ALTER TABLE public.user_accounts ADD COLUMN personal_email VARCHAR(255);
        END IF;
    END IF;
END $$;

-- 2. Ensure columns exist on public.employees if table exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'employees') THEN
        ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);
        ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS designation VARCHAR(150);
        ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS date_of_joining DATE;
        ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS date_of_birth DATE;
        ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS address TEXT;
        ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS pan_number VARCHAR(20);
        ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS mobile VARCHAR(30);
        ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS email VARCHAR(255);
        ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS personal_email VARCHAR(255);
    END IF;
END $$;
