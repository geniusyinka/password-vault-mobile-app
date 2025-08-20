-- Migration script to transition from vault_references to password_references
-- Run this script in your Supabase SQL Editor after setting up the new table

-- Step 1: Create the new password_references table
CREATE TABLE IF NOT EXISTS password_references (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  password_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Step 2: Enable Row Level Security on the new table
ALTER TABLE password_references ENABLE ROW LEVEL SECURITY;

-- Step 3: Create RLS policies for the new table
CREATE POLICY "Users can view their own password references" 
  ON password_references 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own password references" 
  ON password_references 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own password references" 
  ON password_references 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own password references" 
  ON password_references 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Step 4: Create index on user_id for faster queries
CREATE INDEX password_references_user_id_idx ON password_references(user_id);

-- Step 5: Create function to handle updated_at timestamp (if not exists)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Step 6: Create trigger for the new table
CREATE TRIGGER update_password_references_updated_at
BEFORE UPDATE ON password_references
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Step 7: Migrate data from old table to new table (if old table exists)
-- Note: This will only work if you have the old vault_references table
-- and want to preserve existing data. The password_id field will need to be
-- manually updated since the new API uses different IDs.

-- Uncomment the following lines if you want to migrate existing data:
/*
INSERT INTO password_references (user_id, title, password_id, created_at, updated_at)
SELECT 
  user_id, 
  title, 
  secret_id as password_id,  -- Note: This assumes secret_id can be used as password_id
  created_at, 
  updated_at
FROM vault_references
WHERE NOT EXISTS (
  SELECT 1 FROM password_references pr 
  WHERE pr.user_id = vault_references.user_id 
  AND pr.title = vault_references.title
);
*/

-- Step 8: Drop the old table (only after confirming migration is successful)
-- Uncomment the following lines when you're ready to remove the old table:
/*
DROP TABLE IF EXISTS vault_references CASCADE;
*/

-- Note: After running this migration:
-- 1. Update your mobile app to use the new VaultService
-- 2. Test the new API integration thoroughly
-- 3. Only drop the old table after confirming everything works
-- 4. The new API uses different password IDs, so existing passwords will need to be recreated


