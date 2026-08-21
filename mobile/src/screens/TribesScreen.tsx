import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Users, Plus, Shield, Check } from 'lucide-react-native';
import { api } from '../api';
import { Community, User } from '../types';

interface TribesScreenProps {
  currentUser: User | null;
  onUpdateUser: (user: User) => void;
}

export const TribesScreen: React.FC<TribesScreenProps> = ({
  currentUser,
  onUpdateUser,
}) => {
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
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={communities}
        keyExtractor={(c) => c.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadCommunities} tintColor="#f59e0b" />}
        contentContainerStyle={styles.content}
        renderItem={({ item: c }) => {
          const isJoined = currentUser?.followingCommunityIds?.includes(c.id);

          return (
            <View style={styles.card}>
              <View style={styles.header}>
                <View style={styles.iconBox}>
                  <Text style={styles.iconText}>{c.icon || '🔥'}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.name}>{c.name}</Text>
                  <Text style={styles.tagline}>{c.tagline}</Text>
                </View>
              </View>

              <Text style={styles.desc}>{c.description}</Text>

              <View style={styles.footer}>
                <View style={styles.memberBadge}>
                  <Users size={12} color="#737373" />
                  <Text style={styles.memberText}>{c.memberCount} Members</Text>
                </View>

                <TouchableOpacity
                  onPress={() => handleToggleJoin(c.id)}
                  style={[styles.joinBtn, isJoined && styles.joinBtnActive]}
                >
                  <Text style={[styles.joinBtnText, isJoined && styles.joinBtnTextActive]}>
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
    backgroundColor: '#050505',
  },
  content: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#121212',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262626',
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
    backgroundColor: '#1c1c1c',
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
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tagline: {
    color: '#f59e0b',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  desc: {
    color: '#a3a3a3',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#1f1f1f',
    paddingTop: 12,
  },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  memberText: {
    color: '#737373',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  joinBtn: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  joinBtnActive: {
    backgroundColor: '#1c1c1c',
    borderWidth: 1,
    borderColor: '#333333',
  },
  joinBtnText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  joinBtnTextActive: {
    color: '#a3a3a3',
  },
});
