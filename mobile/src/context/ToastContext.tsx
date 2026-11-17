import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { Zap } from 'lucide-react-native';

interface ToastData {
  id: number;
  message: string;
  sub?: string;
  fp?: number;
}

interface ToastContextType {
  showFpToast: (message: string, sub?: string, fp?: number) => void;
}

const ToastContext = createContext<ToastContextType>({
  showFpToast: () => {},
});

export const useToast = () => useContext(ToastContext);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastData | null>(null);
  const translateY = useRef(new Animated.Value(-80)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;
  const hideTimeout = useRef<any>(null);

  const showFpToast = useCallback((message: string, sub?: string, fp?: number) => {
    if (hideTimeout.current) clearTimeout(hideTimeout.current);

    const newToast: ToastData = {
      id: Date.now(),
      message,
      sub,
      fp,
    };

    setToast(newToast);

    // Reset animations
    translateY.setValue(-80);
    opacity.setValue(0);
    scale.setValue(0.85);

    // Spring In Animation
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: Platform.OS === 'ios' ? 54 : 42,
        tension: 80,
        friction: 9,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        tension: 90,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto dismiss after 2.8s
    hideTimeout.current = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -80,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 0.9,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setToast(null);
      });
    }, 2800);
  }, [opacity, scale, translateY]);

  return (
    <ToastContext.Provider value={{ showFpToast }}>
      {children}
      {toast && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.floatingContainer,
            {
              transform: [{ translateY }, { scale }],
              opacity,
            },
          ]}
        >
          <View style={styles.toastCapsule}>
            <View style={styles.zapCircle}>
              <Zap size={14} color="#f59e0b" fill="#f59e0b" />
            </View>
            <View style={styles.textContainer}>
              <View style={styles.titleRow}>
                <Text style={styles.titleText}>{toast.message}</Text>
                {toast.fp !== undefined && toast.fp > 0 && (
                  <View style={styles.fpBadge}>
                    <Text style={styles.fpBadgeText}>+{toast.fp} FP</Text>
                  </View>
                )}
              </View>
              {toast.sub ? <Text style={styles.subText}>{toast.sub}</Text> : null}
            </View>
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
};

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 99999,
  },
  toastCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: '#0a0b12',
    borderWidth: 1.5,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 12,
    gap: 10,
    maxWidth: '90%',
  },
  zapCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.5)',
  },
  textContainer: {
    flexShrink: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  titleText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    letterSpacing: -0.2,
  },
  fpBadge: {
    backgroundColor: 'rgba(0, 173, 165, 0.25)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00ADA5',
  },
  fpBadgeText: {
    color: '#00ADA5',
    fontSize: 10,
    fontWeight: '900',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  subText: {
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 2,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
