'use client';

import { useEffect, useRef, useState } from 'react';

interface Location {
    latitude: number;
    longitude: number;
    address?: string;
}

interface RideMapProps {
    pickup: Location | null;
    dropoff: Location | null;
    driverLocation?: Location | null;
    onMapClick?: (location: Location) => void;
}

export default function RideMap({ pickup, dropoff, driverLocation, onMapClick }: RideMapProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<google.maps.Map | null>(null);
    const pickupMarkerRef = useRef<google.maps.Marker | null>(null);
    const dropoffMarkerRef = useRef<google.maps.Marker | null>(null);
    const driverMarkerRef = useRef<google.maps.Marker | null>(null);
    const routePolylineRef = useRef<google.maps.Polyline | null>(null);

    const [mapLoaded, setMapLoaded] = useState(false);

    useEffect(() => {
        if (!mapRef.current || mapInstanceRef.current) return;

        // Initialize map
        const map = new google.maps.Map(mapRef.current, {
            center: { lat: -1.286389, lng: 36.817223 }, // Nairobi default
            zoom: 13,
            disableDefaultUI: true,
            zoomControl: true,
            styles: [
                {
                    featureType: 'poi',
                    elementType: 'labels',
                    stylers: [{ visibility: 'off' }],
                },
            ],
        });

        mapInstanceRef.current = map;
        setMapLoaded(true);

        // Try to get user's current location
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    };
                    map.setCenter(userLocation);
                },
                () => {
                    console.log('Geolocation permission denied, using default location');
                }
            );
        }

        // Add click listener
        if (onMapClick) {
            map.addListener('click', async (e: google.maps.MapMouseEvent) => {
                if (e.latLng) {
                    const location: Location = {
                        latitude: e.latLng.lat(),
                        longitude: e.latLng.lng(),
                    };

                    // Reverse geocode to get address
                    const geocoder = new google.maps.Geocoder();
                    try {
                        const result = await geocoder.geocode({ location: e.latLng });
                        if (result.results[0]) {
                            location.address = result.results[0].formatted_address;
                        }
                    } catch (error) {
                        console.error('Geocoding error:', error);
                    }

                    onMapClick(location);
                }
            });
        }
    }, [onMapClick]);

    // Update pickup marker
    useEffect(() => {
        if (!mapInstanceRef.current || !mapLoaded) return;

        if (pickupMarkerRef.current) {
            pickupMarkerRef.current.setMap(null);
        }

        if (pickup) {
            pickupMarkerRef.current = new google.maps.Marker({
                position: { lat: pickup.latitude, lng: pickup.longitude },
                map: mapInstanceRef.current,
                title: 'Pickup',
                icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 10,
                    fillColor: '#0ea5e9',
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 3,
                },
            });
        }
    }, [pickup, mapLoaded]);

    // Update dropoff marker
    useEffect(() => {
        if (!mapInstanceRef.current || !mapLoaded) return;

        if (dropoffMarkerRef.current) {
            dropoffMarkerRef.current.setMap(null);
        }

        if (dropoff) {
            dropoffMarkerRef.current = new google.maps.Marker({
                position: { lat: dropoff.latitude, lng: dropoff.longitude },
                map: mapInstanceRef.current,
                title: 'Dropoff',
                icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 10,
                    fillColor: '#d946ef',
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 3,
                },
            });

            // Draw route if both pickup and dropoff exist
            if (pickup) {
                drawRoute();
            }
        }
    }, [dropoff, pickup, mapLoaded]);

    // Update driver location marker
    useEffect(() => {
        if (!mapInstanceRef.current || !mapLoaded) return;

        if (driverMarkerRef.current) {
            driverMarkerRef.current.setMap(null);
        }

        if (driverLocation) {
            driverMarkerRef.current = new google.maps.Marker({
                position: { lat: driverLocation.latitude, lng: driverLocation.longitude },
                map: mapInstanceRef.current,
                title: 'Driver',
                icon: {
                    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="#0ea5e9">
              <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
            </svg>
          `),
                    scaledSize: new google.maps.Size(40, 40),
                },
            });
        }
    }, [driverLocation, mapLoaded]);

    // Draw route between pickup and dropoff
    const drawRoute = async () => {
        if (!mapInstanceRef.current || !pickup || !dropoff) return;

        if (routePolylineRef.current) {
            routePolylineRef.current.setMap(null);
        }

        const directionsService = new google.maps.DirectionsService();

        try {
            const result = await directionsService.route({
                origin: { lat: pickup.latitude, lng: pickup.longitude },
                destination: { lat: dropoff.latitude, lng: dropoff.longitude },
                travelMode: google.maps.TravelMode.DRIVING,
            });

            if (result.routes[0]) {
                routePolylineRef.current = new google.maps.Polyline({
                    path: result.routes[0].overview_path,
                    strokeColor: '#0ea5e9',
                    strokeOpacity: 0.8,
                    strokeWeight: 5,
                    map: mapInstanceRef.current,
                });

                // Fit bounds to show entire route
                const bounds = new google.maps.LatLngBounds();
                bounds.extend({ lat: pickup.latitude, lng: pickup.longitude });
                bounds.extend({ lat: dropoff.latitude, lng: dropoff.longitude });
                mapInstanceRef.current.fitBounds(bounds, { padding: 100 });
            }
        } catch (error) {
            console.error('Error drawing route:', error);
        }
    };

    return (
        <div ref={mapRef} className="w-full h-full">
            {!mapLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <div className="spinner h-12 w-12"></div>
                </div>
            )}
        </div>
    );
}
