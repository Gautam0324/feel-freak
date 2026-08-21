import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Flame, Swords, Users, User, Zap } from 'lucide-react-native';

import { api } from './src/api';
import { User as UserType, Notification } from './src/types';
import { FreakHQScreen } from './src/screens/FreakHQScreen';
import { FreakBattlesScreen } from './src/screens/FreakBattlesScreen';
import { TribesScreen } from './src/screens/TribesScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { DebateDetailScreen } from './src/screens/DebateDetailScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { FloatingIslandBadge } from './src/components/FloatingIslandBadge';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeTabs({
  currentUser,
  onUpdateUser,
  onLogout,
}: {
  currentUser: UserType | null;
  onUpdateUser: (u: UserType | null) => void;
  onLogout: () => void;
}) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#0a0a0a', borderBottomColor: '#1f1f1f' },
        headerTintColor: '#ffffff',
        headerTitleStyle: { fontWeight: '900', fontFamily: 'monospace', fontSize: 14 },
        tabBarStyle: {
          backgroundColor: '#0a0a0a',
          borderTopColor: '#1f1f1f',
          paddingBottom: 6,
          paddingTop: 6,
          height: 60,
        },
        tabBarActiveTintColor: '#f59e0b',
        tabBarInactiveTintColor: '#737373',
        tabBarLabelStyle: { fontSize: 10, fontWeight: 'bold', fontFamily: 'monospace' },
      }}
    >
      <Tab.Screen
        name="HQ"
        options={{
          tabBarLabel: 'HQ FEED',
          tabBarIcon: ({ color, size }) => <Flame color={color} size={size} />,
          title: 'FEELFREAK HQ',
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

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) return;

    // Live background notification sync every 4s when logged in
    const interval = setInterval(async () => {
      try {
        const meData = await api.getMe();
        if (meData?.user) {
          setCurrentUser(prev => prev ? { ...prev, ...meData.user } : meData.user);
          if (meData.notifications) setNotifications(meData.notifications);
        }
      } catch (err) {
        // silent sync
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [currentUser]);

  const handleLogout = () => {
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
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Direct Login & Sign Up Screen Gate if not logged in */}
      {!currentUser ? (
        <AuthScreen
          onLoginSuccess={(user) => {
            setCurrentUser(user);
          }}
        />
      ) : (
        <>
          {/* Vivo-Style Dynamic Island Floating Notification Capsule */}
          {pendingChallenge && (
            <FloatingIslandBadge
              notification={pendingChallenge}
              onAccept={handleAcceptChallenge}
              onDismiss={handleDismissChallenge}
            />
          )}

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
            </Stack.Navigator>
          </NavigationContainer>
        </>
      )}
    </View>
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
