import type { UserLocation } from './store';

type LatLng = { lat: number; lng: number };

/** First address component of the given types, in priority order. */
function pick(result: google.maps.GeocoderResult, types: string[]) {
  for (const type of types) {
    const match = result.address_components.find((component) => component.types.includes(type));
    if (match) return match.long_name;
  }
  return undefined;
}

/**
 * Turns a geocoder result into the stored location. Angular only read
 * `locality`; rural points have none, so fall back to wider areas instead of
 * keeping the previous city by mistake.
 */
export function toUserLocation(result: google.maps.GeocoderResult, position: LatLng, previous: UserLocation): UserLocation {
  return {
    ...previous,
    lat: position.lat,
    lng: position.lng,
    city: pick(result, ['locality', 'postal_town', 'administrative_area_level_2', 'administrative_area_level_1']) ?? previous.city,
    country: pick(result, ['country']) ?? previous.country,
  };
}

/** Browser geolocation as a promise. Rejects if denied or unavailable. */
export function getCurrentPosition(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition((position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }), reject, {
      enableHighAccuracy: false,
      timeout: 15_000,
    });
  });
}
