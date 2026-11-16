import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Users, Plus, Shield, Check } from 'lucide-react-native';
import { api } from '../api';
import { Community, User } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAuthModal } from '../context/AuthModalContext';

interface TribesScreenProps {
  currentUser: User | null;
  onUpdateUser: (user: User) => void;
}

export const TribesScreen: React.FC<TribesScreenProps> = ({
  currentUser,
  onUpdateUser,
}) => {
  const { theme } = useTheme();
  const { requireAuth } = useAuthModal();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadCommunities = async () => {
    try {
      setRefreshing(true);
      const data = await api.getCommunities();
      setCommunities(data);
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCommunities();
  }, []);

  const handleToggleJoin = async (communityId: string) => {
    requireAuth(async () => {
      try {
        const res = await api.toggleJoinCommunity(communityId);
        setCommunities(prev => prev.map(c => c.id === communityId ? res.community : c));
        if (currentUser) {
          const nextFollowing = res.isJoined
            ? [...(currentUser.followingCommunityIds || []).filter(id => id !== communityId), communityId]
            : (currentUser.followingCommunityIds || []).filter(id => id !== communityId);
          onUpdateUser({ ...currentUser, followingCommunityIds: nextFollowing });
        }
      } catch (e) {
        console.error(e);
      }
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bgPrimary }]}>
      <FlatList
        data={communities}
        keyExtractor={(c) => c.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadCommunities} tintColor={theme.primary} />}
        contentContainerStyle={styles.content}
        renderItem={({ item: c }) => {
          const isJoined = currentUser?.followingCommunityIds?.includes(c.id);

          return (
            <View style={[styles.card, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
              <View style={styles.header}>
                <View style={[styles.iconBox, { backgroundColor: theme.pillBg }]}>
                  <Text style={styles.iconText}>{c.icon || '🔥'}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={[styles.name, { color: theme.textPrimary }]}>{c.name}</Text>
                  <Text style={[styles.tagline, { color: '#d97706' }]}>{c.tagline}</Text>
                </View>
              </View>

              <Text style={[styles.desc, { color: theme.textSecondary }]}>{c.description}</Text>

              <View style={[styles.footer, { borderTopColor: theme.borderSubtle }]}>
                <View style={styles.memberBadge}>
                  <Users size={12} color={theme.textMuted} />
                  <Text style={[styles.memberText, { color: theme.textMuted }]}>{c.memberCount} Members</Text>
                </View>

                <TouchableOpacity
                  onPress={() => handleToggleJoin(c.id)}
                  style={[
                    styles.joinBtn,
                    isJoined && [styles.joinBtnActive, { backgroundColor: theme.pillBg, borderColor: theme.border }],
                  ]}
                >
                  <Text style={[styles.joinBtnText, isJoined && { color: theme.textMuted }]}>
                    {isJoined ? 'Joined' : '+ Join Tribe'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  card: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 22,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  tagline: {
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginTop: 2,
  },
  desc: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  memberText: {
    fontSize: 11,
    fontFamily: 'monospace',
  },
  joinBtn: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  joinBtnActive: {
    borderWidth: 1,
  },
  joinBtnText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
});
