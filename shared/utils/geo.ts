// Geospatial utility functions

import { Location } from '../types';

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param loc1 First location
 * @param loc2 Second location
 * @returns Distance in kilometers
 */
export function calculateDistance(loc1: Location, loc2: Location): number {
    const R = 6371; // Earth's radius in km
    const dLat = toRadians(loc2.latitude - loc1.latitude);
    const dLon = toRadians(loc2.longitude - loc1.longitude);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(loc1.latitude)) *
        Math.cos(toRadians(loc2.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return parseFloat(distance.toFixed(2));
}

/**
 * Calculate bearing (direction) from one point to another
 * @param loc1 Starting location
 * @param loc2 Destination location
 * @returns Bearing in degrees (0-360)
 */
export function calculateBearing(loc1: Location, loc2: Location): number {
    const dLon = toRadians(loc2.longitude - loc1.longitude);
    const lat1 = toRadians(loc1.latitude);
    const lat2 = toRadians(loc2.latitude);

    const y = Math.sin(dLon) * Math.cos(lat2);
    const x =
        Math.cos(lat1) * Math.sin(lat2) -
        Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

    const bearing = toDegrees(Math.atan2(y, x));
    return (bearing + 360) % 360;
}

/**
 * Estimate time based on distance and average speed
 * @param distance Distance in kilometers
 * @param averageSpeed Average speed in km/h (default 40 km/h)
 * @returns Estimated time in minutes
 */
export function estimateTime(distance: number, averageSpeed: number = 40): number {
    const hours = distance / averageSpeed;
    const minutes = hours * 60;
    return Math.ceil(minutes);
}

/**
 * Check if a location is within a certain radius of another location
 * @param center Center location
 * @param point Point to check
 * @param radius Radius in kilometers
 * @returns True if point is within radius
 */
export function isWithinRadius(
    center: Location,
    point: Location,
    radius: number
): boolean {
    const distance = calculateDistance(center, point);
    return distance <= radius;
}

/**
 * Format distance for display
 * @param distance Distance in kilometers
 * @returns Formatted string (e.g., "1.5 km" or "500 m")
 */
export function formatDistance(distance: number): string {
    if (distance < 1) {
        return `${Math.round(distance * 1000)} m`;
    }
    return `${distance.toFixed(1)} km`;
}

/**
 * Format duration for display
 * @param minutes Duration in minutes
 * @returns Formatted string (e.g., "5 min" or "1 hr 15 min")
 */
export function formatDuration(minutes: number): string {
    if (minutes < 60) {
        return `${Math.round(minutes)} min`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`;
}

/**
 * Get bounds for a set of locations (useful for map fitting)
 * @param locations Array of locations
 * @returns Bounds object with northeast and southwest corners
 */
export function getBounds(locations: Location[]) {
    if (locations.length === 0) return null;

    let minLat = locations[0].latitude;
    let maxLat = locations[0].latitude;
    let minLng = locations[0].longitude;
    let maxLng = locations[0].longitude;

    locations.forEach((loc) => {
        minLat = Math.min(minLat, loc.latitude);
        maxLat = Math.max(maxLat, loc.latitude);
        minLng = Math.min(minLng, loc.longitude);
        maxLng = Math.max(maxLng, loc.longitude);
    });

    return {
        northeast: { lat: maxLat, lng: maxLng },
        southwest: { lat: minLat, lng: minLng },
    };
}

/**
 * Find the closest location from an array of locations
 * @param target Target location
 * @param locations Array of locations to search
 * @returns Closest location and its distance
 */
export function findClosest(
    target: Location,
    locations: Location[]
): { location: Location; distance: number } | null {
    if (locations.length === 0) return null;

    let closest = locations[0];
    let minDistance = calculateDistance(target, closest);

    locations.forEach((loc) => {
        const distance = calculateDistance(target, loc);
        if (distance < minDistance) {
            minDistance = distance;
            closest = loc;
        }
    });

    return { location: closest, distance: minDistance };
}

// Helper functions
function toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
}

function toDegrees(radians: number): number {
    return radians * (180 / Math.PI);
}
