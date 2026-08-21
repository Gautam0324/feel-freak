import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { User, Trophy, Flame, Shield, Edit3, Grid, Bookmark } from 'lucide-react-native';
import { api } from '../api';
import { User as UserType } from '../types';

interface ProfileScreenProps {
  currentUser: UserType | null;
  onUpdateUser: (user: UserType | null) => void;
  onLogout?: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  currentUser,
  onUpdateUser,
  onLogout,
}) => {
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [username, setUsername] = useState(currentUser?.username || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setBio(currentUser.bio || '');
      setUsername(currentUser.username || '');
    }
  }, [currentUser]);

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      const payload: Partial<UserType> = { bio };
      if (username && username !== currentUser?.username) {
        payload.username = username.toLowerCase();
      }
      const updated = await api.updateProfile(payload);
      onUpdateUser(updated);
      setEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (!currentUser) return null;
  const user = currentUser;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Hero Character Card */}
      <View style={styles.heroCard}>
        <View style={styles.avatarRow}>
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}` }}
              style={styles.avatar}
            />
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>LVL {user.level}</Text>
            </View>
          </View>

          <View style={styles.userInfo}>
            <View style={styles.idRow}>
              <Text style={styles.freakId}>{user.freakId}</Text>
              <Text style={styles.roleTag}>{user.role}</Text>
            </View>
            <Text style={styles.username}>@{user.username}</Text>
            <Text style={styles.title}>{user.title}</Text>
          </View>
        </View>

        {editing ? (
          <View style={styles.editSection}>
            <Text style={styles.inputLabel}>USERNAME (90-Day Cooldown)</Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              style={styles.input}
              placeholder="username"
              placeholderTextColor="#525252"
              autoCapitalize="none"
            />
            <Text style={styles.inputLabel}>BIO</Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              style={[styles.input, { height: 60 }]}
              multiline
              placeholder="Tell FeelFreak what you stand for..."
              placeholderTextColor="#525252"
            />
            <View style={styles.editBtns}>
              <TouchableOpacity onPress={() => setEditing(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveProfile} disabled={saving} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.bioSection}>
            <Text style={styles.bioText}>
              {user.bio || 'High-conviction debater & AI systems enthusiast on FeelFreak.'}
            </Text>
            <TouchableOpacity onPress={() => setEditing(true)} style={styles.editBioBtn}>
              <Edit3 size={12} color="#f59e0b" />
              <Text style={styles.editBioText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* METRICS ROW - EXACT FOLLOWERS & FOLLOWING COUNTERS */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricPill}>
            <Text style={styles.metricLabel}>FOLLOWERS</Text>
            <Text style={[styles.metricValue, { color: '#f59e0b' }]}>
              {user.followersCount ?? (user.followerIds?.length || 0)}
            </Text>
          </View>

          <View style={styles.metricPill}>
            <Text style={styles.metricLabel}>FOLLOWING</Text>
            <Text style={styles.metricValue}>
              {user.followingCount ?? (user.followingUserIds?.length || 0)}
            </Text>
          </View>

          <View style={styles.metricPill}>
            <Text style={styles.metricLabel}>REPUTATION</Text>
            <Text style={[styles.metricValue, { color: '#f59e0b' }]}>
              {user.reputation || 100}
            </Text>
          </View>

          <View style={styles.metricPill}>
            <Text style={styles.metricLabel}>GLOBAL RANK</Text>
            <Text style={styles.metricValue}>#{user.globalRank || 1}</Text>
          </View>
        </View>

        {/* Action Buttons: Log Out / Switch Account */}
        {onLogout && (
          <TouchableOpacity
            onPress={onLogout}
            style={styles.logoutBtn}
            activeOpacity={0.8}
          >
            <Text style={styles.logoutBtnText}>LOG OUT / SWITCH ACCOUNT</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  content: {
    padding: 16,
  },
  heroCard: {
    backgroundColor: '#121212',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262626',
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: '#f59e0b',
    backgroundColor: '#1c1c1c',
  },
  levelBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#f59e0b',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
  },
  levelText: {
    color: '#000',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  userInfo: {
    flex: 1,
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  freakId: {
    color: '#f59e0b',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  roleTag: {
    color: '#737373',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  username: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
  },
  title: {
    color: '#a3a3a3',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  bioSection: {
    marginBottom: 14,
  },
  bioText: {
    color: '#d4d4d4',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
  },
  editBioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
  },
  editBioText: {
    color: '#f59e0b',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  editSection: {
    marginBottom: 14,
    gap: 6,
  },
  inputLabel: {
    color: '#a3a3a3',
    fontSize: 9,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  input: {
    backgroundColor: '#0a0a0a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333333',
    color: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
  },
  editBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
  cancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  cancelBtnText: {
    color: '#737373',
    fontSize: 11,
  },
  saveBtn: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  saveBtnText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: 'bold',
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: '#1f1f1f',
    paddingTop: 12,
  },
  metricPill: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    borderRadius: 10,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1f1f1f',
  },
  metricLabel: {
    color: '#737373',
    fontSize: 8,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  metricValue: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  logoutBtn: {
    marginTop: 16,
    backgroundColor: '#1c1c1c',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333333',
  },
  logoutBtnText: {
    color: '#ef4444',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
});
