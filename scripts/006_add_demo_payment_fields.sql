-- Add demo payment fields to orders table for SIH demo
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS paid BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS payment_id TEXT,
ADD COLUMN IF NOT EXISTS payment_method TEXT DEFAULT 'demo_card',
ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT,
ADD COLUMN IF NOT EXISTS notes TEXT;

-- Update existing orders to have paid status based on current status
UPDATE public.orders 
SET paid = CASE 
  WHEN status = 'paid' OR status = 'confirmed' OR status = 'processing' OR status = 'shipped' OR status = 'delivered' THEN true 
  ELSE false 
END
WHERE paid IS NULL;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_orders_paid ON public.orders(paid);
CREATE INDEX IF NOT EXISTS idx_orders_payment_method ON public.orders(payment_method);

-- Add RLS policies for orders (if not already present)
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to read their own orders
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
CREATE POLICY "Users can view their own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id);

-- Policy to allow users to insert their own orders
DROP POLICY IF EXISTS "Users can insert their own orders" ON public.orders;
CREATE POLICY "Users can insert their own orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy to allow users to update their own orders (for demo purposes)
DROP POLICY IF EXISTS "Users can update their own orders" ON public.orders;
CREATE POLICY "Users can update their own orders" ON public.orders
  FOR UPDATE USING (auth.uid() = user_id);
