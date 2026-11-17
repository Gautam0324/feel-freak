import * as Location from 'expo-location';

export const LocationService = {
  async getCityAndCountry(): Promise<string | null> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return null;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const addresses = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (addresses && addresses.length > 0) {
        const addr = addresses[0];
        const city = addr.city || addr.subregion || addr.region || '';
        const country = addr.country || '';
        if (city && country) {
          return `${city}, ${country}`;
        }
        return country || city || null;
      }
      return null;
    } catch (e) {
      console.warn('[LocationService] Failed to get location:', e);
      return null;
    }
  },
};
