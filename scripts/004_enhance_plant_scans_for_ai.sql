-- Add enhanced AI analysis fields to plant_scans table
ALTER TABLE public.plant_scans 
ADD COLUMN IF NOT EXISTS symptoms_observed TEXT,
ADD COLUMN IF NOT EXISTS ai_analysis JSONB,
ADD COLUMN IF NOT EXISTS severity TEXT,
ADD COLUMN IF NOT EXISTS causes TEXT,
ADD COLUMN IF NOT EXISTS prevention_tips TEXT,
ADD COLUMN IF NOT EXISTS timeline TEXT,
ADD COLUMN IF NOT EXISTS follow_up_date TEXT;

-- Create storage bucket for plant images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('plant-images', 'plant-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for plant images
CREATE POLICY "plant_images_upload_own" ON storage.objects 
FOR INSERT WITH CHECK (bucket_id = 'plant-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "plant_images_select_all" ON storage.objects 
FOR SELECT USING (bucket_id = 'plant-images');

CREATE POLICY "plant_images_delete_own" ON storage.objects 
FOR DELETE USING (bucket_id = 'plant-images' AND auth.uid()::text = (storage.foldername(name))[1]);
