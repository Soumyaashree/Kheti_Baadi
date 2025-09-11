# Kheti Baadi - AgriAI Platform

A comprehensive agricultural platform with AI-powered plant disease detection and marketplace functionality.

## Features

- 🌱 AI-powered plant disease detection using Gemini AI
- 🛒 Agricultural marketplace with cart and checkout
- 👤 User authentication and profiles
- 📱 Progressive Web App (PWA) support
- 🎨 Modern glass morphism design with green aesthetic
- 💳 Demo checkout system for SIH demonstration

## Demo Checkout System

This project includes a demo checkout system specifically designed for SIH (Smart India Hackathon) demonstrations:

### Demo Features
- **Realistic UI**: Complete checkout flow with shipping and payment forms
- **Multiple Payment Methods**: Demo card, UPI, and Cash on Delivery options
- **No Real Transactions**: All payments are simulated for demonstration purposes
- **Order Management**: Creates orders in database with proper status tracking
- **Glass Morphism Design**: Modern aesthetic with green theme and blur effects

### Environment Configuration

The payment system can be configured using environment variables:

\`\`\`bash
# Demo Mode (Default for SIH)
REAL_PAYMENT=false
NEXT_PUBLIC_DEMO_MODE=true

# Production Mode (Enable real payments)
REAL_PAYMENT=true
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
\`\`\`

### Switching to Real Payments

To enable real Razorpay payments later:

1. Set `REAL_PAYMENT=true` in your environment variables
2. Add your Razorpay credentials:
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
3. The existing Razorpay integration code will be activated
4. Demo checkout will be disabled automatically

### Demo Payment Methods

1. **Demo Card Payment**: Shows realistic card entry form with validation
2. **Demo UPI Payment**: Simulates instant UPI payment flow
3. **Cash on Delivery**: Creates pending orders for COD simulation

### Order Status Flow

- **Demo Success**: `status = "paid"`, `paid = true`
- **Demo Pending**: `status = "pending"`, `paid = false` (for COD)
- **Demo Failure**: Returns error response for testing

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env.local` and configure your environment variables
4. Run database migrations in the `scripts` folder
5. Start the development server: `npm run dev`

## Database Setup

Run the SQL scripts in order:
1. `001_initial_schema.sql` - Basic tables
2. `002_add_profiles.sql` - User profiles
3. `003_add_products.sql` - Product catalog
4. `004_add_cart_orders.sql` - Shopping cart and orders
5. `005_add_payment_fields_to_orders.sql` - Payment integration
6. `006_add_demo_payment_fields.sql` - Demo checkout fields

## Technology Stack

- **Frontend**: Next.js 15, React, TypeScript
- **Styling**: Tailwind CSS v4 with glass morphism
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **AI**: Google Gemini AI
- **Payments**: Razorpay (with demo mode)
- **UI Components**: shadcn/ui

## Design System

The application uses a modern glass morphism design with:
- **Primary Colors**: Aesthetic green theme (emerald variants)
- **Glass Effects**: Backdrop blur and transparency
- **Typography**: Geist Sans and Geist Mono fonts
- **Animations**: Smooth transitions and micro-interactions
- **Responsive**: Mobile-first design approach

## Security Features

- Row Level Security (RLS) on all database tables
- Input validation and sanitization
- Secure authentication with Supabase
- Environment-based configuration
- Demo mode isolation from real payments

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
