import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Flame, Shield, ArrowRight, UserPlus, LogIn } from 'lucide-react-native';
import { api } from '../api';
import { User } from '../types';

interface AuthScreenProps {
  onLoginSuccess: (user: User) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'LOGIN' | 'SIGNUP'>('LOGIN');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!username.trim()) {
      Alert.alert('Required', 'Please enter your username or email');
      return;
    }

    if (!password.trim()) {
      Alert.alert('Required', 'Please enter your password');
      return;
    }

    try {
      setLoading(true);
      if (mode === 'LOGIN') {
        const res = await api.login(username.trim(), password.trim());
        onLoginSuccess(res.user);
      } else {
        if (!email.trim()) {
          Alert.alert('Required', 'Please enter your email address');
          return;
        }
        const res = await api.register({
          username: username.trim().toLowerCase(),
          email: email.trim().toLowerCase(),
          password: password.trim(),
          displayName: displayName.trim() || username.trim(),
        });
        onLoginSuccess(res.user);
      }
    } catch (e: any) {
      Alert.alert('Authentication Failed', e.message || 'Could not log in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.card}>
        {/* Header / Logo */}
        <View style={styles.header}>
          <View style={styles.logoBadge}>
            <Flame size={28} color="#f59e0b" />
          </View>
          <Text style={styles.brandTitle}>FEELFREAK</Text>
          <Text style={styles.brandSubtitle}>HIGH-CONVICTION DEBATE & IDENTITY</Text>
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabSwitcher}>
          <TouchableOpacity
            onPress={() => setMode('LOGIN')}
            style={[styles.tabBtn, mode === 'LOGIN' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, mode === 'LOGIN' && styles.tabTextActive]}>
              LOGIN
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode('SIGNUP')}
            style={[styles.tabBtn, mode === 'SIGNUP' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, mode === 'SIGNUP' && styles.tabTextActive]}>
              SIGN UP
            </Text>
          </TouchableOpacity>
        </View>

        {/* Form Inputs */}
        <View style={styles.form}>
          <Text style={styles.inputLabel}>USERNAME OR EMAIL</Text>
          <TextInput
            value={username}
            onChangeText={setUsername}
            placeholder="e.g. akash or gautam@gmail.com"
            placeholderTextColor="#525252"
            autoCapitalize="none"
            style={styles.input}
          />

          <Text style={styles.inputLabel}>PASSWORD</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••••••"
            placeholderTextColor="#525252"
            secureTextEntry
            autoCapitalize="none"
            style={styles.input}
          />

          {mode === 'SIGNUP' && (
            <>
              <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="e.g. gautam@gmail.com"
                placeholderTextColor="#525252"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />

              <Text style={styles.inputLabel}>DISPLAY NAME (Optional)</Text>
              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="e.g. Gautam"
                placeholderTextColor="#525252"
                style={styles.input}
              />
            </>
          )}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            style={styles.submitBtn}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#000000" />
            ) : (
              <>
                <Text style={styles.submitBtnText}>
                  {mode === 'LOGIN' ? 'ENTER THE ARENA' : 'CREATE FREAK ACCOUNT'}
                </Text>
                <ArrowRight size={16} color="#000000" />
              </>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.footerNote}>
          🛡️ Anti-Sybil identity: 1 account per user with 90-day @handle cooldown.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#121212',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#262626',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    marginBottom: 10,
  },
  brandTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  brandSubtitle: {
    color: '#737373',
    fontSize: 9,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    letterSpacing: 1,
    marginTop: 2,
  },
  tabSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1f1f1f',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#f59e0b',
  },
  tabText: {
    color: '#737373',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  tabTextActive: {
    color: '#000000',
  },
  form: {
    gap: 10,
    marginBottom: 16,
  },
  inputLabel: {
    color: '#a3a3a3',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  input: {
    backgroundColor: '#0a0a0a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333333',
    color: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 4,
  },
  submitBtn: {
    backgroundColor: '#f59e0b',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  submitBtnText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  footerNote: {
    color: '#525252',
    fontSize: 10,
    textAlign: 'center',
    fontFamily: 'monospace',
  },
});
