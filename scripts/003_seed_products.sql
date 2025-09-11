-- Insert sample agricultural products
INSERT INTO public.products (name, description, price, category, stock_quantity, image_url) VALUES
('Organic Tomato Seeds', 'High-quality organic tomato seeds for home gardening', 12.99, 'seeds', 100, '/placeholder.svg?height=300&width=300'),
('Plant Disease Detector Kit', 'Professional kit for early disease detection in plants', 89.99, 'tools', 25, '/placeholder.svg?height=300&width=300'),
('Organic Fertilizer 5kg', 'Natural organic fertilizer for healthy plant growth', 24.99, 'fertilizer', 50, '/placeholder.svg?height=300&width=300'),
('Smart Irrigation System', 'Automated watering system with mobile app control', 199.99, 'tools', 15, '/placeholder.svg?height=300&width=300'),
('Pest Control Spray', 'Eco-friendly pest control solution for crops', 18.99, 'pesticides', 75, '/placeholder.svg?height=300&width=300'),
('Soil pH Test Kit', 'Easy-to-use soil testing kit for optimal growing conditions', 15.99, 'tools', 40, '/placeholder.svg?height=300&width=300'),
('Vegetable Starter Pack', 'Complete seed collection for vegetable gardening', 34.99, 'seeds', 30, '/placeholder.svg?height=300&width=300'),
('Greenhouse Thermometer', 'Digital thermometer for greenhouse monitoring', 29.99, 'tools', 60, '/placeholder.svg?height=300&width=300')
ON CONFLICT DO NOTHING;
