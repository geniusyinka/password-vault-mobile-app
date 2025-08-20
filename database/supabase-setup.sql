-- Create password references table (no actual passwords stored here)
CREATE TABLE password_references (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  password_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE password_references ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view only their own password references
CREATE POLICY "Users can view their own password references" 
  ON password_references 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Create policy for users to insert only their own password references
CREATE POLICY "Users can insert their own password references" 
  ON password_references 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create policy for users to update only their own password references
CREATE POLICY "Users can update their own password references" 
  ON password_references 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create policy for users to delete only their own password references
CREATE POLICY "Users can delete their own password references" 
  ON password_references 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create index on user_id for faster queries
CREATE INDEX password_references_user_id_idx ON password_references(user_id);

-- Create function to handle updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update the updated_at column
CREATE TRIGGER update_password_references_updated_at
BEFORE UPDATE ON password_references
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column(); 