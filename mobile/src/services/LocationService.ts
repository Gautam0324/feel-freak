import * as Location from 'expo-location';

export const LocationService = {
  async getCityAndCountry(): Promise<string | null> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return null;
      }

      // Check if device location services (GPS) is turned on
      const isEnabled = await Location.hasServicesEnabledAsync();
      if (!isEnabled) {
        return null;
      }

      let loc: Location.LocationObject | null = null;
      try {
        loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Low, // Low accuracy is much faster and reliable on emulators
        });
      } catch (posErr) {
        // Fallback to last known position if current GPS fix times out
        loc = await Location.getLastKnownPositionAsync();
      }

      if (!loc) {
        return null;
      }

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
      // Graceful fail without warning spam
      return null;
    }
  },
};

