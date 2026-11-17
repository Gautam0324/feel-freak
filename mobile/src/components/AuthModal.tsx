import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableWithoutFeedback,
} from 'react-native';
import { ArrowRight, Eye, EyeOff, X } from 'lucide-react-native';
import { api } from '../api';
import { User } from '../types';

interface AuthModalProps {
  visible: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ visible, onClose, onLoginSuccess }) => {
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
        onClose();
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
        onClose();
      }
    } catch (e: any) {
      Alert.alert('Authentication Failed', e.message || 'Could not log in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.modalContainer}
            >
              <View style={styles.card}>
                {/* Close Button */}
                <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                  <X size={18} color="#64748b" />
                </TouchableOpacity>

                {/* Header / Logo */}
                <View style={styles.header}>
                  <Image
                    source={require('../../assets/feel-freak-brand-logo.png')}
                    style={{ width: 64, height: 64, marginBottom: 4 }}
                    resizeMode="contain"
                  />
                  <Text style={{ color: '#00ADA5', fontSize: 24, fontWeight: '900', letterSpacing: -0.5 }}>
                    feel freak
                  </Text>
                  <Text style={styles.brandSubtitle}>JOIN THE ARENA TO VOTE & ENGAGE</Text>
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
                    placeholderTextColor="#94a3b8"
                    autoCapitalize="none"
                    style={styles.input}
                  />

                  <Text style={styles.inputLabel}>PASSWORD</Text>
                  <View style={styles.passwordContainer}>
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Enter your password"
                      placeholderTextColor="#94a3b8"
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
                        <EyeOff size={18} color="#64748b" />
                      ) : (
                        <Eye size={18} color="#64748b" />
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
                        placeholderTextColor="#94a3b8"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        style={styles.input}
                      />

                      <Text style={styles.inputLabel}>DISPLAY NAME (Optional)</Text>
                      <TextInput
                        value={displayName}
                        onChangeText={setDisplayName}
                        placeholder="Your display name"
                        placeholderTextColor="#94a3b8"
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
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <>
                        <Text style={styles.submitBtnText}>
                          {mode === 'LOGIN' ? 'CONTINUE TO ARENA' : 'CREATE ACCOUNT'}
                        </Text>
                        <ArrowRight size={16} color="#ffffff" />
                      </>
                    )}
                  </TouchableOpacity>
                </View>

                <Text style={styles.footerNote}>
                  🛡️ Sign in to vote on debates, drop hot takes, and earn Freak Points.
                </Text>
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 400,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: 18,
    right: 18,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logoBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(0, 173, 165, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 173, 165, 0.25)',
    marginBottom: 8,
  },
  brandTitle: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  brandSubtitle: {
    color: '#64748b',
    fontSize: 9,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  tabSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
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
    gap: 9,
    marginBottom: 14,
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
    paddingVertical: 9,
    fontSize: 13,
    marginBottom: 3,
  },
  passwordContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  passwordInput: {
    flex: 1,
    color: '#0f172a',
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  eyeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 9,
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
    marginTop: 6,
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
    lineHeight: 14,
  },
});

