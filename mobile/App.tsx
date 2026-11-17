import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Image, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { enableScreens } from 'react-native-screens';

// Enable native hardware accelerated view hierarchy
enableScreens(true);
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Flame, Swords, Users, User, Zap, Sun, Moon, LogIn, Gift, MessageCircle, Search } from 'lucide-react-native';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { TouchableOpacity } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';

import { api } from './src/api';
import { User as UserType, Notification } from './src/types';
import { FreakHQScreen } from './src/screens/FreakHQScreen';
import { FreakBattlesScreen } from './src/screens/FreakBattlesScreen';
import { TribesScreen } from './src/screens/TribesScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { RewardsScreen } from './src/screens/RewardsScreen';
import { DebateDetailScreen } from './src/screens/DebateDetailScreen';
import { CreatePostScreen } from './src/screens/CreatePostScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { AuthModal } from './src/components/AuthModal';
import { AuthModalProvider, useAuthModal } from './src/context/AuthModalContext';
import { ToastProvider } from './src/context/ToastContext';
import { FloatingIslandBadge } from './src/components/FloatingIslandBadge';
import { NotificationService } from './src/services/NotificationService';
import { LocationService } from './src/services/LocationService';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeTabs({
  navigation,
  currentUser,
  onUpdateUser,
  onLogout,
}: {
  navigation: any;
  currentUser: UserType | null;
  onUpdateUser: (u: UserType | null) => void;
  onLogout: () => void;
}) {
  const { theme, mode, toggleTheme } = useTheme();
  const { openAuthModal } = useAuthModal();

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border },
        headerTintColor: theme.textPrimary,
        headerTitleStyle: { fontWeight: '900', fontFamily: 'monospace', fontSize: 14 },
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginRight: 16 }}>
            {currentUser && (
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 16,
                backgroundColor: 'rgba(245, 158, 11, 0.12)',
                borderWidth: 1,
                borderColor: 'rgba(245, 158, 11, 0.3)',
              }}>
                <Zap size={12} color="#f59e0b" />
                <Text style={{ color: '#d97706', fontSize: 11, fontWeight: '900', fontFamily: 'monospace' }}>
                  {currentUser.fp || 0} FP
                </Text>
              </View>
            )}

            {/* Search Button in Top Header */}
            <TouchableOpacity
              onPress={() => navigation.navigate('Search')}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: 'rgba(0, 173, 165, 0.12)',
                borderWidth: 1,
                borderColor: 'rgba(0, 173, 165, 0.3)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              activeOpacity={0.8}
            >
              <Search size={18} color="#00ADA5" />
            </TouchableOpacity>

            {/* Instagram-style Direct Chat Icon button in top header */}
            <TouchableOpacity
              onPress={() => {
                if (currentUser) {
                  navigation.navigate('Chat');
                } else {
                  openAuthModal();
                }
              }}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: 'rgba(0, 173, 165, 0.12)',
                borderWidth: 1,
                borderColor: 'rgba(0, 173, 165, 0.3)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              activeOpacity={0.8}
            >
              <MessageCircle size={18} color="#00ADA5" />
            </TouchableOpacity>

            {!currentUser && (
              <TouchableOpacity
                onPress={openAuthModal}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 20,
                  backgroundColor: 'rgba(0, 173, 165, 0.12)',
                  borderWidth: 1,
                  borderColor: 'rgba(0, 173, 165, 0.3)',
                }}
                activeOpacity={0.8}
              >
                <LogIn size={13} color="#00ADA5" />
                <Text style={{ color: '#00ADA5', fontSize: 11, fontWeight: '900', fontFamily: 'monospace' }}>
                  SIGN IN
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ),
        tabBarStyle: {
          backgroundColor: theme.bgSecondary,
          borderTopColor: theme.border,
          paddingBottom: 6,
          paddingTop: 6,
          height: 60,
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarLabelStyle: { fontSize: 10, fontWeight: 'bold', fontFamily: 'monospace' },
      }}
    >
      <Tab.Screen
        name="HQ"
        options={{
          tabBarLabel: 'HQ FEED',
          tabBarIcon: ({ color, size }) => <Flame color={color} size={size} />,
          headerTitle: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Image
                source={require('./assets/feel-freak-brand-logo.png')}
                style={{ width: 42, height: 42 }}
                resizeMode="contain"
              />
              <View>
                <Text style={{ color: '#00ADA5', fontWeight: '900', fontSize: 18, letterSpacing: -0.5 }}>
                  feel freak
                </Text>
              </View>
              <View style={{
                backgroundColor: 'rgba(0, 173, 165, 0.1)',
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: 'rgba(0, 173, 165, 0.25)'
              }}>
                <Text style={{ color: '#00ADA5', fontSize: 10, fontWeight: '900', fontFamily: 'monospace' }}>
                  HQ
                </Text>
              </View>
            </View>
          ),
        }}
      >
        {(props) => (
          <FreakHQScreen
            {...props}
            currentUser={currentUser}
            onFollowToggle={async (targetUserId) => {
              try {
                const res = await api.toggleFollowUser(targetUserId);
                onUpdateUser(res.currentUser);
              } catch (e) {
                console.error(e);
              }
            }}
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="Battles"
        options={{
          tabBarLabel: '1v1 ARENA',
          tabBarIcon: ({ color, size }) => <Swords color={color} size={size} />,
          title: '1v1 BATTLE ARENA',
        }}
      >
        {(props) => <FreakBattlesScreen {...props} currentUser={currentUser} />}
      </Tab.Screen>

      <Tab.Screen
        name="Tribes"
        options={{
          tabBarLabel: 'TRIBES',
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
          title: 'FACTIONS & TRIBES',
        }}
      >
        {(props) => <TribesScreen {...props} currentUser={currentUser} onUpdateUser={onUpdateUser} />}
      </Tab.Screen>

      <Tab.Screen
        name="Rewards"
        options={{
          tabBarLabel: 'REWARDS',
          tabBarIcon: ({ color, size }) => <Gift color={color} size={size} />,
          title: 'VAULT REWARDS & PERKS',
        }}
      >
        {(props) => <RewardsScreen {...props} currentUser={currentUser} onUpdateUser={onUpdateUser} />}
      </Tab.Screen>

      <Tab.Screen
        name="Profile"
        options={{
          tabBarLabel: 'PROFILE',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
          title: 'MY FREAK PROFILE',
        }}
      >
        {(props) => (
          <ProfileScreen
            {...props}
            currentUser={currentUser}
            onUpdateUser={onUpdateUser}
            onLogout={onLogout}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

function MainApp() {
  const { theme, mode } = useTheme();
  const { isAuthModalVisible, closeAuthModal, currentUser, setCurrentUser } = useAuthModal();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  // Enable full auto-rotation (Portrait & Landscape), register push notifications, ask location, and restore saved login session
  useEffect(() => {
    (async () => {
      try {
        // Unlock all orientations for dynamic auto-rotate
        await ScreenOrientation.unlockAsync();

        // Ask for native notification permissions and configure Android channel
        await NotificationService.registerForPushNotificationsAsync();

        // Check & request location on app start to localize user's feed & region
        LocationService.getCityAndCountry().then(async (loc) => {
          if (loc) {
            try {
              await api.updateProfile({ location: loc });
            } catch (_) {}
          }
        });

        const { user } = await api.loadSavedSession();
        if (user) {
          setCurrentUser(user);
        }
      } catch (e) {
        console.warn('Init error on launch', e);
      }
    })();
  }, []);

  const seenNotifIds = React.useRef(new Set<string>());

  useEffect(() => {
    if (!currentUser) return;

    // Live background notification sync every 4s when logged in
    const interval = setInterval(async () => {
      try {
        const meData = await api.getMe();
        if (meData?.user) {
          setCurrentUser(currentUser ? { ...currentUser, ...meData.user } : meData.user);
          if (meData.notifications && meData.notifications.length > 0) {
            // Trigger native notification for any new unread notification
            meData.notifications.forEach(n => {
              if (!n.read && !seenNotifIds.current.has(n.id)) {
                seenNotifIds.current.add(n.id);
                NotificationService.triggerLocalNotification(
                  n.title || 'FeelFreak Arena Alert',
                  n.message || 'You have a new update in FeelFreak.',
                  n.meta
                );
              }
            });
            setNotifications(meData.notifications);
          }
        }
      } catch (err) {
        // silent sync
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [currentUser]);

  const handleLogout = async () => {
    await api.clearSession();
    setCurrentUser(null);
    setNotifications([]);
  };

  const pendingChallenge = notifications.find(n => n.type === 'CHALLENGE_RECEIVED' && !n.read);

  const handleAcceptChallenge = async (battleId: string) => {
    try {
      if (pendingChallenge) {
        pendingChallenge.read = true;
        setNotifications(prev => prev.map(n => n.id === pendingChallenge.id ? { ...n, read: true } : n));
      }
      await api.respondToBattleChallenge(battleId, 'ACCEPT');
    } catch (e) {
      console.error(e);
    }
  };

  const handleDismissChallenge = async (battleId: string) => {
    try {
      if (pendingChallenge) {
        pendingChallenge.read = true;
        setNotifications(prev => prev.map(n => n.id === pendingChallenge.id ? { ...n, read: true } : n));
      }
      await api.respondToBattleChallenge(battleId, 'REJECT');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bgPrimary }]}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />

      {/* Floating Notification Capsule */}
      {pendingChallenge && (
        <FloatingIslandBadge
          notification={pendingChallenge}
          onAccept={handleAcceptChallenge}
          onDismiss={handleDismissChallenge}
        />
      )}

      {/* Main Navigation (Always accessible like Reddit / Quora feed) */}
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs">
            {(props) => (
              <HomeTabs
                {...props}
                currentUser={currentUser}
                onUpdateUser={setCurrentUser}
                onLogout={handleLogout}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name="DebateDetail">
            {(props) => <DebateDetailScreen {...props} currentUser={currentUser} />}
          </Stack.Screen>
          <Stack.Screen name="CreatePost">
            {(props) => <CreatePostScreen {...props} />}
          </Stack.Screen>
          <Stack.Screen name="Chat">
            {(props) => <ChatScreen {...props} currentUser={currentUser} />}
          </Stack.Screen>
          <Stack.Screen name="Search">
            {(props) => <SearchScreen {...props} currentUser={currentUser} />}
          </Stack.Screen>
          <Stack.Screen name="UserProfile">
            {(props) => (
              <ProfileScreen
                {...props}
                currentUser={currentUser}
                onUpdateUser={setCurrentUser}
              />
            )}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>

      {/* Reddit/Quora style Action Popup Modal */}
      <AuthModal
        visible={isAuthModalVisible}
        onClose={closeAuthModal}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
        }}
      />
    </View>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);

  return (
    <ThemeProvider>
      <AuthModalProvider currentUser={currentUser} setCurrentUser={setCurrentUser}>
        <ToastProvider>
          <MainApp />
        </ToastProvider>
      </AuthModalProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#050505',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
