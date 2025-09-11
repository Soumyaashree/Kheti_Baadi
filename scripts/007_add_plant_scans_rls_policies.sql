-- Add RLS policies for plant_scans table to fix insertion errors

-- Enable RLS on plant_scans table (if not already enabled)
ALTER TABLE plant_scans ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow users to view their own plant scans" ON plant_scans;
DROP POLICY IF EXISTS "Allow users to insert their own plant scans" ON plant_scans;
DROP POLICY IF EXISTS "Allow users to update their own plant scans" ON plant_scans;
DROP POLICY IF EXISTS "Allow users to delete their own plant scans" ON plant_scans;

-- Create policies for plant_scans table
CREATE POLICY "Allow users to view their own plant scans" 
  ON plant_scans FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Allow users to insert their own plant scans" 
  ON plant_scans FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow users to update their own plant scans" 
  ON plant_scans FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Allow users to delete their own plant scans" 
  ON plant_scans FOR DELETE 
  USING (auth.uid() = user_id);

-- Also ensure the storage bucket has proper policies for plant-images
-- Create the bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('plant-images', 'plant-images', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing storage policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to upload plant images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public access to plant images" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to update their own plant images" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete their own plant images" ON storage.objects;

-- Create storage policies for plant-images bucket
CREATE POLICY "Allow authenticated users to upload plant images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'plant-images' 
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Allow public access to plant images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'plant-images');

CREATE POLICY "Allow users to update their own plant images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'plant-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Allow users to delete their own plant images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'plant-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
