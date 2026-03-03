'use client';

import { useState, useCallback, useRef } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import ErrorBoundary from './ErrorBoundary';

const DEFAULT_CENTER = { lat: 12.9716, lng: 77.5946 }; // Bangalore
const MAPS_API_KEY = process.env.NEXT_PUBLIC_MAPS_API_KEY ?? '';
const LIBRARIES: ('places' | 'geocoding')[] = ['places'];

interface MapPickerProps {
  apiKey?: string; // kept for backward-compat — not used
  initialLat?: number;
  initialLng?: number;
  onLocationSelect: (lat: number, lng: number) => void;
  onAddressSelect?: (address: string) => void;
}

function MapPickerContent({ initialLat, initialLng, onLocationSelect, onAddressSelect }: MapPickerProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: MAPS_API_KEY,
    libraries: LIBRARIES,
  });

  const mapRef = useRef<google.maps.Map | null>(null);

  const initialPos =
    initialLat && initialLng ? { lat: initialLat, lng: initialLng } : null;

  const [markerPos, setMarkerPos] = useState<{ lat: number; lng: number } | null>(initialPos);
  const [locationError, setLocationError] = useState('');
  const [isLocating, setIsLocating] = useState(false);

  const onMapLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  // Reverse geocode using Google Geocoding API
  const fetchAddress = useCallback(async (lat: number, lng: number) => {
    if (!onAddressSelect) return;
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${MAPS_API_KEY}`
      );
      const data = await res.json();
      if (data.status === 'OK' && data.results[0]) {
        onAddressSelect(data.results[0].formatted_address);
        setLocationError('');
      } else {
        setLocationError('Could not detect address. Please type it manually below.');
      }
    } catch {
      setLocationError('Could not auto-detect address. Please type it manually below.');
    }
  }, [onAddressSelect]);

  const handleMapClick = useCallback((e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return;
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setMarkerPos({ lat, lng });
    setLocationError('');
    onLocationSelect(lat, lng);
    fetchAddress(lat, lng);
  }, [onLocationSelect, fetchAddress]);

  const handleMarkerDragEnd = useCallback((e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return;
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setMarkerPos({ lat, lng });
    onLocationSelect(lat, lng);
    fetchAddress(lat, lng);
  }, [onLocationSelect, fetchAddress]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const pos = { lat: latitude, lng: longitude };
        setMarkerPos(pos);
        onLocationSelect(latitude, longitude);
        fetchAddress(latitude, longitude);
        mapRef.current?.panTo(pos);
        mapRef.current?.setZoom(17);
        setIsLocating(false);
      },
      (err) => {
        let msg = 'Unable to retrieve your location.';
        if (err.code === 1) msg = 'Location permission denied. Please allow location access.';
        setLocationError(msg);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  if (loadError) {
    return (
      <div className="p-4 bg-red-50 text-red-600 rounded-lg border border-red-100 text-sm">
        ⚠️ Failed to load Google Maps. Please check your API key.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-[400px] bg-gray-100 animate-pulse rounded-lg flex items-center justify-center text-gray-500">
        Loading Map…
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <GoogleMap
          mapContainerStyle={{ width: '100%', height: '400px', borderRadius: '0.5rem' }}
          center={markerPos ?? DEFAULT_CENTER}
          zoom={15}
          onClick={handleMapClick}
          onLoad={onMapLoad}
          options={{
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: false,
          }}
        >
          {markerPos && (
            <Marker
              position={markerPos}
              draggable
              onDragEnd={handleMarkerDragEnd}
            />
          )}
        </GoogleMap>

        {/* Detect Location button */}
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={isLocating}
          className="absolute bottom-6 right-4 bg-white px-4 py-2 rounded-full shadow-lg text-gray-700 hover:text-primary hover:bg-gray-50 transition-all font-semibold text-sm flex items-center gap-2 border border-gray-200"
          style={{ zIndex: 1000 }}
        >
          {isLocating ? (
            <>
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Locating…</span>
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Detect Location</span>
            </>
          )}
        </button>
      </div>

      <p className="text-gray-500 text-xs text-center">
        {markerPos ? 'Drag the marker or click to adjust location.' : 'Click on the map to set your location.'}
      </p>

      {markerPos && (
        <p className="text-gray-400 text-xs text-center">
          📍 Coordinates: {markerPos.lat.toFixed(6)}, {markerPos.lng.toFixed(6)}
        </p>
      )}

      {locationError && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm border border-red-100 flex items-start gap-2">
          <span className="mt-0.5">⚠️</span>
          <span>{locationError}</span>
        </div>
      )}
    </div>
  );
}

export default function MapPicker(props: MapPickerProps) {
  return (
    <ErrorBoundary fallback={<div className="p-4 bg-red-50 text-red-600 rounded">Something went wrong loading the map. Please refresh.</div>}>
      <MapPickerContent {...props} />
    </ErrorBoundary>
  );
}
