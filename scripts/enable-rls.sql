-- Enable Row Level Security on all public tables
-- Run this once after your first `pnpm dev` to enable RLS
-- Paste this into Supabase SQL Editor and execute

DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', r.tablename);
  END LOOP;
END $$;
