-- Migration: Add CV Builder Enhanced Fields
-- Date: 2025-01-XX
-- Description: Adds new fields for comprehensive CV Builder functionality

-- Add new columns to candidates table
ALTER TABLE candidates
  ADD COLUMN IF NOT EXISTS summary TEXT,
  ADD COLUMN IF NOT EXISTS certifications JSONB,
  ADD COLUMN IF NOT EXISTS projects JSONB,
  ADD COLUMN IF NOT EXISTS awards JSONB,
  ADD COLUMN IF NOT EXISTS languages TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
  ADD COLUMN IF NOT EXISTS github_url TEXT,
  ADD COLUMN IF NOT EXISTS portfolio_url TEXT;

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_candidates_summary ON candidates(summary);
CREATE INDEX IF NOT EXISTS idx_candidates_linkedin_url ON candidates(linkedin_url);
CREATE INDEX IF NOT EXISTS idx_candidates_github_url ON candidates(github_url);

-- Print success message
DO $$
BEGIN
  RAISE NOTICE 'Migration completed successfully!';
  RAISE NOTICE 'Added 8 new columns to candidates table:';
  RAISE NOTICE '  - summary (TEXT)';
  RAISE NOTICE '  - certifications (JSONB)';
  RAISE NOTICE '  - projects (JSONB)';
  RAISE NOTICE '  - awards (JSONB)';
  RAISE NOTICE '  - languages (TEXT[])';
  RAISE NOTICE '  - linkedin_url (TEXT)';
  RAISE NOTICE '  - github_url (TEXT)';
  RAISE NOTICE '  - portfolio_url (TEXT)';
END $$;
