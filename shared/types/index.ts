// Shared TypeScript types for the ride-hailing platform

export enum UserRole {
  RIDER = 'rider',
  DRIVER = 'driver',
  ADMIN = 'admin',
}

export enum RideStatus {
  REQUESTED = 'requested',
  ACCEPTED = 'accepted',
  DRIVER_ARRIVED = 'driver_arrived',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum PaymentMethod {
  CARD = 'card',
  WALLET = 'wallet',
  CASH = 'cash',
  MOBILE_MONEY = 'mobile_money',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  timestamp?: number;
}

export interface User {
  id: string;
  email: string;
  phoneNumber?: string;
  role: UserRole;
  name: string;
  avatar?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Rider extends User {
  role: UserRole.RIDER;
  walletBalance: number;
  savedLocations?: {
    home?: Location;
    work?: Location;
  };
  preferredPaymentMethod?: PaymentMethod;
}

export interface Driver extends User {
  role: UserRole.DRIVER;
  vehicleInfo: {
    make: string;
    model: string;
    year: number;
    color: string;
    licensePlate: string;
    type: 'sedan' | 'suv' | 'van' | 'bike';
  };
  documents: {
    license?: string;
    insurance?: string;
    registration?: string;
  };
  rating: number;
  totalRides: number;
  isOnline: boolean;
  isAvailable: boolean;
  currentLocation?: Location;
  earnings: {
    today: number;
    week: number;
    month: number;
    total: number;
  };
  status: 'pending' | 'approved' | 'suspended';
}

export interface Ride {
  id: string;
  riderId: string;
  driverId?: string;
  status: RideStatus;
  pickup: Location;
  dropoff: Location;
  estimatedFare: number;
  actualFare?: number;
  distance: number; // in kilometers
  duration: number; // estimated duration in minutes
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentId?: string;
  createdAt: number;
  acceptedAt?: number;
  startedAt?: number;
  completedAt?: number;
  cancelledAt?: number;
  cancelledBy?: string;
  route?: {
    polyline: string;
    distance: number;
    duration: number;
  };
  rating?: {
    value: number;
    comment?: string;
  };
}

export interface Payment {
  id: string;
  rideId: string;
  riderId: string;
  driverId?: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  stripePaymentIntentId?: string;
  walletTransactionId?: string;
  createdAt: number;
  completedAt?: number;
  metadata?: {
    [key: string]: any;
  };
}

export interface WalletTransaction {
  id: string;
  userId: string;
  type: 'credit' | 'debit';
  amount: number;
  balance: number;
  description: string;
  reference?: string;
  createdAt: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'ride_request' | 'ride_accepted' | 'ride_started' | 'ride_completed' | 'payment' | 'system';
  read: boolean;
  data?: {
    rideId?: string;
    [key: string]: any;
  };
  createdAt: number;
}

export interface AdminStats {
  totalRides: number;
  totalRevenue: number;
  activeRiders: number;
  activeDrivers: number;
  onlineDrivers: number;
  ridesInProgress: number;
  ridesToday: number;
  revenueToday: number;
}

// Realtime Database structure for live data
export interface LiveDriverLocation {
  driverId: string;
  location: Location;
  heading: number; // direction in degrees
  speed: number; // km/h
  isOnline: boolean;
  isAvailable: boolean;
  currentRideId?: string;
  lastUpdated: number;
}

export interface ActiveRide {
  rideId: string;
  riderId: string;
  driverId: string;
  status: RideStatus;
  driverLocation: Location;
  pickup: Location;
  dropoff: Location;
  lastUpdated: number;
}
