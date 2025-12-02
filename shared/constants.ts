// Shared constants for the ride-hailing platform

// Pricing configuration
export const PRICING = {
    BASE_FARE: 2.5, // Base fare in USD
    PER_KM: 1.2, // Rate per kilometer
    PER_MINUTE: 0.25, // Rate per minute
    MIN_FARE: 5.0, // Minimum fare
    BOOKING_FEE: 1.0, // Platform booking fee
    COMMISSION_RATE: 0.2, // 20% commission on each ride
};

// Ride matching configuration
export const MATCHING = {
    SEARCH_RADIUS: 5, // Search radius in km for finding drivers
    ACCEPT_TIMEOUT: 30, // Seconds before ride request expires
    MAX_RETRIES: 3, // Maximum number of drivers to notify
    PRIORITY_RADIUS: 2, // Priority radius in km for nearby drivers
};

// Real-time update intervals
export const UPDATE_INTERVALS = {
    DRIVER_LOCATION: 5000, // Update driver location every 5 seconds
    RIDE_STATUS: 2000, // Check ride status every 2 seconds
    WALLET_BALANCE: 10000, // Refresh wallet balance every 10 seconds
};

// Map configuration
export const MAP_CONFIG = {
    DEFAULT_CENTER: { lat: -1.286389, lng: 36.817223 }, // Nairobi, Kenya (update as needed)
    DEFAULT_ZOOM: 13,
    DRIVER_ICON_SIZE: 40,
    PICKUP_ICON_SIZE: 35,
    DROPOFF_ICON_SIZE: 35,
};

// Validation limits
export const LIMITS = {
    MAX_RIDE_DISTANCE: 100, // Maximum ride distance in km
    MIN_RIDE_DISTANCE: 0.5, // Minimum ride distance in km
    MAX_WALLET_TOPUP: 500, // Maximum wallet top-up amount
    MIN_WALLET_TOPUP: 5, // Minimum wallet top-up amount
    MAX_NAME_LENGTH: 50,
    MAX_COMMENT_LENGTH: 500,
};

// Payment configuration
export const PAYMENT_CONFIG = {
    CURRENCY: 'USD',
    STRIPE_ENABLED: true,
    WALLET_ENABLED: true,
    CASH_ENABLED: true,
    MOBILE_MONEY_ENABLED: true,
};

// Firebase collection names
export const COLLECTIONS = {
    USERS: 'users',
    RIDERS: 'riders',
    DRIVERS: 'drivers',
    RIDES: 'rides',
    PAYMENTS: 'payments',
    WALLET_TRANSACTIONS: 'walletTransactions',
    NOTIFICATIONS: 'notifications',
};

// Realtime Database paths
export const RTDB_PATHS = {
    DRIVER_LOCATIONS: 'driverLocations',
    ACTIVE_RIDES: 'activeRides',
    RIDE_REQUESTS: 'rideRequests',
    ONLINE_DRIVERS: 'onlineDrivers',
};

// Rating configuration
export const RATING = {
    MIN: 1,
    MAX: 5,
    DEFAULT: 5,
};

// Notification types
export const NOTIFICATION_TYPES = {
    RIDE_REQUEST: 'ride_request',
    RIDE_ACCEPTED: 'ride_accepted',
    DRIVER_ARRIVED: 'driver_arrived',
    RIDE_STARTED: 'ride_started',
    RIDE_COMPLETED: 'ride_completed',
    PAYMENT_SUCCESS: 'payment_success',
    PAYMENT_FAILED: 'payment_failed',
};

// API endpoints (relative paths)
export const API_ENDPOINTS = {
    CREATE_PAYMENT_INTENT: '/api/create-payment-intent',
    CONFIRM_PAYMENT: '/api/confirm-payment',
    WEBHOOK: '/api/webhook',
    ADMIN_STATS: '/api/admin/stats',
    ADMIN_USERS: '/api/admin/users',
};

// Error messages
export const ERROR_MESSAGES = {
    AUTH_REQUIRED: 'Authentication required',
    INSUFFICIENT_BALANCE: 'Insufficient wallet balance',
    NO_DRIVERS_AVAILABLE: 'No drivers available in your area',
    RIDE_NOT_FOUND: 'Ride not found',
    PAYMENT_FAILED: 'Payment processing failed',
    INVALID_LOCATION: 'Invalid location',
    DRIVER_NOT_AVAILABLE: 'Driver is no longer available',
};
