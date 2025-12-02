# Ride-Hailing Platform

A comprehensive ride-hailing platform built with TypeScript, Next.js, and Firebase featuring rider and driver applications with real-time tracking, multiple payment options, and an admin panel.

## 🚀 Features

### For Riders
- **Easy Ride Booking**: Request rides with pickup and dropoff locations
- **Real-time Tracking**: Track your driver's location in real-time
- **Multiple Payment Options**: Cash, Credit/Debit Card, Wallet, Mobile Money
- **Ride History**: View past rides and receipts
- **Fare Estimation**: Get estimated fares before booking

### For Drivers
- **Ride Acceptance**: Receive and accept ride requests
- **Turn-by-Turn Navigation**: Navigate to pickup and dropoff locations
- **Earnings Tracking**: Monitor daily, weekly, and monthly earnings
- **Driver Dashboard**: View ride stats and performance

### For Admins
- **User Management**: Approve, suspend, or manage users and drivers
- **Ride Monitoring**: View all rides in real-time
- **Analytics Dashboard**: Revenue tracking, user growth, and performance metrics
- **Platform Controls**: Configure settings and manage operations

## 🏗️ Architecture

### Technology Stack
- **Frontend**: Next.js 14 with TypeScript, Tailwind CSS
- **Backend**: Firebase Cloud Functions (Node.js)
- **Database**: 
  - Firestore (structured data for users, rides, payments)
  - Realtime Database (live driver locations, active rides)
- **Authentication**: Firebase Authentication
- **Storage**: Firebase Storage (profile photos, driver documents)
- **Maps**: Google Maps API
- **Payments**: Stripe for card payments

### Project Structure
```
ride-hailing-platform/
├── shared/                 # Shared TypeScript types and utilities
│   ├── types/             # Common interfaces
│   ├── utils/             # Utility functions (geo, fare calculation)
│   ├── constants.ts       # Platform constants
│   └── firebase-config.ts # Firebase configuration
├── firebase/              # Firebase backend
│   ├── functions/         # Cloud Functions
│   ├── firestore.rules    # Firestore security rules
│   └── database.rules.json # Realtime Database rules
├── rider-app/             # Rider Next.js application
├── driver-app/            # Driver Next.js application
└── admin-panel/           # Admin Next.js application
```

## 📦 Setup Instructions

### Prerequisites
1. Node.js 18+ installed
2. Firebase project created ([Firebase Console](https://console.firebase.google.com))
3. Google Maps API key ([Google Cloud Console](https://console.cloud.google.com))
4. Stripe account for payments ([Stripe Dashboard](https://dashboard.stripe.com))

### Firebase Setup

1. **Create Firebase Project:**
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Create a new project
   - Enable Blaze plan (required for Cloud Functions)

2. **Enable Services:**
   - Authentication → Enable Email/Password provider
   - Firestore Database → Create database in production mode
   - Realtime Database → Create database
   - Storage → Get started

3. **Deploy Security Rules:**
   ```bash
   cd firebase
   firebase deploy --only firestore:rules
   firebase deploy --only database
   ```

4. **Deploy Cloud Functions:**
   ```bash
   cd firebase/functions
   npm install
   npm run deploy
   ```

5. **Configure Stripe in Cloud Functions:**
   ```bash
   firebase functions:config:set stripe.secret_key="sk_test_..." stripe.webhook_secret="whsec_..."
   ```

### Rider App Setup

1. **Install Dependencies:**
   ```bash
   cd rider-app
   npm install
   ```

2. **Configure Environment Variables:**
   - Copy `.env.local.example` to `.env.local`
   - Fill in Firebase configuration values
   - Add Google Maps API key
   - Add Stripe publishable key

3. **Run Development Server:**
   ```bash
   npm run dev
   ```
   App will be available at http://localhost:3000

4. **Build for Production:**
   ```bash
   npm run build
   npm start
   ```

### Environment Variables

#### Rider App (`.env.local`)
```env
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_DATABASE_URL=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=...

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=...
```

## 🧪 Testing

### Test the Ride Flow

1. **Create Rider Account:**
   - Open rider app
   - Sign up with email/password
   - Login to access home page

2. **Request a Ride:**
   - Enter pickup and dropoff locations
   - View estimated fare
   - Select payment method
   - Request ride

3. **Create Driver Account:**
   - Open driver app (separate application)
   - Sign up as driver
   - Go online

4. **Accept Ride (Driver App):**
   - Receive ride request notification
   - Accept the ride
   - Navigate to pickup location
   - Complete the ride

5. **Track Ride (Rider App):**
   - View driver approaching in real-time
   - See status updates
   - Complete payment

### Test Credentials (Local Development)
Use any email/password combination for testing.

## 🚢 Deployment

### Vercel (Recommended for Next.js)

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Deploy Rider App:**
   ```bash
   cd rider-app
   vercel
   ```

3. **Add Environment Variables:**
   - Go to Vercel dashboard
   - Add all environment variables from `.env.local`

### Firebase Hosting

1. **Build the app:**
   ```bash
   npm run build
   ```

2. **Deploy:**
   ```bash
   firebase deploy --only hosting
   ```

## 📱 Progressive Web App (PWA)

All applications support PWA features:
- Install on mobile home screen
- Offline support
- Push notifications (with FCM)
- Native app-like experience

## 🛡️ Security

- Firestore and Realtime Database rules enforce proper access control
- All API endpoints validate authentication
- Sensitive operations require user verification
- Payment data handled securely through Stripe

## 💰 Pricing Configuration

Default pricing (can be customized in `shared/constants.ts`):
- Base Fare: $2.50
- Per Kilometer: $1.20
- Per Minute: $0.25
- Minimum Fare: $5.00
- Booking Fee: $1.00
- Commission Rate: 20%

## 🤝 Contributing

This is a complete starter template. Customize as needed:
- Update pricing in `shared/constants.ts`
- Modify design in Tailwind config
- Add features like ratings, surge pricing, etc.
- Integrate additional payment providers

## 📄 License

MIT License - Feel free to use for commercial or personal projects

## 🆘 Support

For issues or questions:
1. Check Firebase Console for Cloud Function logs
2. Review browser console for client-side errors
3. Verify environment variables are set correctly  
4. Ensure Google Maps API has proper billing enabled

## 🎯 Next Steps

1. Complete driver and admin applications (similar structure to rider app)
2. Add driver ratings and reviews
3. Implement surge pricing algorithm
4. Add scheduled rides feature
5. Integrate SMS notifications
6. Add ride-sharing / carpool options
7. Implement referral system
8. Add multi-language support

---

Built with ❤️ using TypeScript, Next.js, and Firebase
