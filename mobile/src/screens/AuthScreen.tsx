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
  Image,
} from 'react-native';
import { Flame, Shield, ArrowRight, UserPlus, LogIn, Eye, EyeOff } from 'lucide-react-native';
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
  const [showPassword, setShowPassword] = useState(false);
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
          <Image
            source={require('../../assets/feel-freak-brand-logo.png')}
            style={{ width: 68, height: 68, marginBottom: 4 }}
            resizeMode="contain"
          />
          <Text style={{ color: '#00ADA5', fontSize: 26, fontWeight: '900', letterSpacing: -0.5 }}>
            feel freak
          </Text>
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
            placeholder="Enter your username or email"
            placeholderTextColor="#525252"
            autoCapitalize="none"
            style={styles.input}
          />

          <Text style={styles.inputLabel}>PASSWORD</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="#525252"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              style={styles.passwordInput}
            />
            <TouchableOpacity
              onPress={() => setShowPassword((prev) => !prev)}
              style={styles.eyeBtn}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {showPassword ? (
                <EyeOff size={18} color="#9ca3af" />
              ) : (
                <Eye size={18} color="#9ca3af" />
              )}
            </TouchableOpacity>
          </View>

          {mode === 'SIGNUP' && (
            <>
              <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor="#525252"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />

              <Text style={styles.inputLabel}>DISPLAY NAME (Optional)</Text>
              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Your display name"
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
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0, 173, 165, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 173, 165, 0.25)',
    marginBottom: 10,
  },
  brandTitle: {
    color: '#0f172a',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  brandSubtitle: {
    color: '#64748b',
    fontSize: 9,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    letterSpacing: 1,
    marginTop: 2,
  },
  tabSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#00ADA5',
  },
  tabText: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  form: {
    gap: 10,
    marginBottom: 16,
  },
  inputLabel: {
    color: '#475569',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    color: '#0f172a',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 4,
  },
  passwordContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  passwordInput: {
    flex: 1,
    color: '#0f172a',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  eyeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitBtn: {
    backgroundColor: '#00ADA5',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  footerNote: {
    color: '#94a3b8',
    fontSize: 10,
    textAlign: 'center',
    fontFamily: 'monospace',
  },
});
