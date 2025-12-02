'use client';

import { useState, useEffect, useRef } from 'react';

interface Location {
    latitude: number;
    longitude: number;
    address?: string;
}

interface LocationSearchProps {
    label: string;
    value: string;
    onSelect: (location: Location) => void;
    placeholder: string;
}

export default function LocationSearch({ label, value, onSelect, placeholder }: LocationSearchProps) {
    const [inputValue, setInputValue] = useState(value);
    const [predictions, setPredictions] = useState<google.maps.places.AutocompletePrediction[]>([]);
    const [showPredictions, setShowPredictions] = useState(false);
    const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
    const placesService = useRef<google.maps.places.PlacesService | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined' && window.google) {
            autocompleteService.current = new google.maps.places.AutocompleteService();
            const div = document.createElement('div');
            placesService.current = new google.maps.places.PlacesService(div);
        }
    }, []);

    useEffect(() => {
        setInputValue(value);
    }, [value]);

    const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        setInputValue(newValue);

        if (!newValue || !autocompleteService.current) {
            setPredictions([]);
            return;
        }

        try {
            const results = await autocompleteService.current.getPlacePredictions({
                input: newValue,
            });

            setPredictions(results?.predictions || []);
            setShowPredictions(true);
        } catch (error) {
            console.error('Error fetching predictions:', error);
        }
    };

    const handleSelectPrediction = async (placeId: string, description: string) => {
        if (!placesService.current) return;

        setInputValue(description);
        setShowPredictions(false);

        placesService.current.getDetails(
            { placeId },
            (place, status) => {
                if (status === google.maps.places.PlacesServiceStatus.OK && place?.geometry?.location) {
                    const location: Location = {
                        latitude: place.geometry.location.lat(),
                        longitude: place.geometry.location.lng(),
                        address: description,
                    };
                    onSelect(location);
                }
            }
        );
    };

    return (
        <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">
                {label}
            </label>
            <div className="relative">
                <input
                    type="text"
                    value={inputValue}
                    onChange={handleInputChange}
                    onFocus={() => predictions.length > 0 && setShowPredictions(true)}
                    placeholder={placeholder}
                    className="input pr-10"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <svg
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                    </svg>
                </div>
            </div>

            {/* Predictions Dropdown */}
            {showPredictions && predictions.length > 0 && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setShowPredictions(false)}
                    />
                    <div className="absolute top-full left-0 right-0 mt-2 glass rounded-xl shadow-glass-lg z-20 max-h-60 overflow-auto">
                        {predictions.map((prediction) => (
                            <button
                                key={prediction.place_id}
                                onClick={() =>
                                    handleSelectPrediction(prediction.place_id, prediction.description)
                                }
                                className="w-full px-4 py-3 text-left hover:bg-primary-50 transition-colors border-b border-white/20 last:border-0"
                            >
                                <div className="flex items-start gap-3">
                                    <svg
                                        className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {prediction.structured_formatting.main_text}
                                        </p>
                                        <p className="text-xs text-gray-600 truncate">
                                            {prediction.structured_formatting.secondary_text}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
