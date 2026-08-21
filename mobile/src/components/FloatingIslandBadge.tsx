import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Swords } from 'lucide-react-native';
import { Notification } from '../types';

interface FloatingIslandProps {
  notification: Notification;
  onAccept: (battleId: string) => void;
  onDismiss: (battleId: string) => void;
}

export const FloatingIslandBadge: React.FC<FloatingIslandProps> = ({
  notification,
  onAccept,
  onDismiss,
}) => {
  const battleId = (notification.meta?.battleId as string) || notification.link?.replace('/battles/', '') || '';

  return (
    <View style={styles.container}>
      <View style={styles.capsule}>
        <View style={styles.left}>
          <View style={styles.iconCircle}>
            <Swords size={18} color="#f87171" />
          </View>
          <View style={styles.textContainer}>
            <View style={styles.tagRow}>
              <View style={styles.tag}>
                <Text style={styles.tagText}>1v1 CHALLENGE</Text>
              </View>
              <Text style={styles.subText}>Live Callout</Text>
            </View>
            <Text style={styles.messageText} numberOfLines={1}>
              {notification.message}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => onAccept(battleId)}
            style={styles.acceptButton}
            activeOpacity={0.8}
          >
            <Text style={styles.acceptText}>ACCEPT</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onDismiss(battleId)}
            style={styles.dismissButton}
            activeOpacity={0.8}
          >
            <Text style={styles.dismissText}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    zIndex: 999,
  },
  capsule: {
    backgroundColor: '#171717',
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  textContainer: {
    flex: 1,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  tag: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  tagText: {
    color: '#000',
    fontSize: 8,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  subText: {
    color: '#a3a3a3',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  messageText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  acceptButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  acceptText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  dismissButton: {
    backgroundColor: '#262626',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 10,
  },
  dismissText: {
    color: '#a3a3a3',
    fontSize: 11,
    fontWeight: 'bold',
  },
});
