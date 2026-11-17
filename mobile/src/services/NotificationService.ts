import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';

// Expo Go running in Android (SDK 53+) has native limitations for custom channels
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

// Configure how notifications appear when app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const NotificationService = {
  async registerForPushNotificationsAsync() {
    try {
      // Custom notification channels are only supported in standalone/development APK builds, not inside Expo Go
      if (Platform.OS === 'android' && !isExpoGo) {
        try {
          await Notifications.setNotificationChannelAsync('default', {
            name: 'FeelFreak Alerts',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#00ADA5',
          });
        } catch (channelErr) {
          // Soft fail for channel config
        }
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        return false;
      }

      return true;
    } catch (e) {
      // Fail gracefully without crashing Expo Go
      return false;
    }
  },

  async triggerLocalNotification(title: string, body: string, data: any = {}) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
        },
        trigger: null, // triggers immediately
      });
    } catch (e) {
      // Graceful fallback
    }
  },
};
