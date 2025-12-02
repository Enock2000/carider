// Fare calculation utilities

import { PRICING } from '../constants';

/**
 * Calculate ride fare based on distance and duration
 * @param distance Distance in kilometers
 * @param duration Estimated duration in minutes
 * @returns Calculated fare object
 */
export function calculateFare(distance: number, duration: number) {
    const distanceCost = distance * PRICING.PER_KM;
    const timeCost = duration * PRICING.PER_MINUTE;
    const subtotal = PRICING.BASE_FARE + distanceCost + timeCost;

    // Apply minimum fare
    const fareBeforeFees = Math.max(subtotal, PRICING.MIN_FARE);

    // Add booking fee
    const total = fareBeforeFees + PRICING.BOOKING_FEE;

    // Calculate driver earnings (after commission)
    const commission = fareBeforeFees * PRICING.COMMISSION_RATE;
    const driverEarnings = fareBeforeFees - commission;

    return {
        baseFare: PRICING.BASE_FARE,
        distanceCost: parseFloat(distanceCost.toFixed(2)),
        timeCost: parseFloat(timeCost.toFixed(2)),
        bookingFee: PRICING.BOOKING_FEE,
        subtotal: parseFloat(fareBeforeFees.toFixed(2)),
        total: parseFloat(total.toFixed(2)),
        commission: parseFloat(commission.toFixed(2)),
        driverEarnings: parseFloat(driverEarnings.toFixed(2)),
    };
}

/**
 * Format currency for display
 * @param amount Amount in base currency
 * @param currency Currency code (default USD)
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
    }).format(amount);
}

/**
 * Calculate surge pricing multiplier based on demand
 * @param onlineDrivers Number of online drivers
 * @param activeRides Number of active rides
 * @returns Surge multiplier (1.0 = normal, >1.0 = surge)
 */
export function calculateSurgeMultiplier(
    onlineDrivers: number,
    activeRides: number
): number {
    if (onlineDrivers === 0) return 2.0; // Maximum surge when no drivers

    const demandRatio = activeRides / onlineDrivers;

    if (demandRatio < 0.5) return 1.0; // Normal pricing
    if (demandRatio < 0.8) return 1.2; // Slight surge
    if (demandRatio < 1.2) return 1.5; // Medium surge
    return 2.0; // High surge
}
