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
  FlatList,
  Dimensions,
} from 'react-native';
import {
  Trophy,
  Flame,
  Shield,
  Edit3,
  Grid,
  Bookmark,
  Swords,
  Award,
  Zap,
  CheckCircle2,
  Share2,
  LogOut,
  Target,
  Sparkles,
  Palette,
  Sun,
  Moon,
  Laptop,
} from 'lucide-react-native';
import { api } from '../api';
import { User as UserType, Debate, HotTake } from '../types';

const { width } = Dimensions.get('window');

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
  const [activeTab, setActiveTab] = useState<'POSTS' | 'BADGES' | 'STATS' | 'SAVED' | 'APPEARANCE'>('POSTS');
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [username, setUsername] = useState(currentUser?.username || '');
  const [saving, setSaving] = useState(false);
  const [debates, setDebates] = useState<Debate[]>([]);
  const [hotTakes, setHotTakes] = useState<HotTake[]>([]);

  useEffect(() => {
    if (currentUser) {
      setBio(currentUser.bio || '');
      setUsername(currentUser.username || '');
    }
  }, [currentUser]);

  useEffect(() => {
    Promise.all([
      api.getDebates().catch(() => []),
      api.getHotTakes().catch(() => []),
    ]).then(([debs, takes]) => {
      setDebates(debs || []);
      setHotTakes(takes || []);
    });
  }, []);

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

  const myDebates = debates.filter(d => d.authorId === user.id || d.authorUsername === user.username);
  const myHotTakes = hotTakes.filter(h => h.authorId === user.id || h.authorUsername === user.username);
  const allMyPosts = [
    ...myDebates.map(d => ({ ...d, postType: 'DEBATE' })),
    ...myHotTakes.map(h => ({ ...h, postType: 'HOT_TAKE' })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const levelProgress = Math.min(100, Math.max(12, ((user.fp || 0) % 500) / 5));

  const ALL_BADGES = [
    { id: 'ach_first_vote', name: 'First Blood', desc: 'Cast your first stance vote', icon: '⚔️', unlocked: true },
    { id: 'ach_streak_3', name: 'On Fire', desc: 'Maintain a 3-day active debate streak', icon: '🔥', unlocked: (user.streakDays || 1) >= 3 },
    { id: 'ach_high_conviction', name: 'Iron Conviction', desc: 'Hold 100% stance on 5+ debates', icon: '🛡️', unlocked: (user.fp || 0) >= 200 },
    { id: 'ach_arena_victor', name: 'Arena Victor', desc: 'Win a 1v1 battle challenge', icon: '👑', unlocked: (user.stats?.debatesWon || 0) > 0 },
    { id: 'ach_century_freak', name: 'Centurion', desc: 'Earn over 500 total Freak Points', icon: '⚡', unlocked: (user.fp || 0) >= 500 },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.heroCard}>
        <View style={styles.heroGlowBanner}>
          <View style={styles.statusPill}>
            <View style={styles.onlineDot} />
            <Text style={styles.statusPillText}>LIVE FREAK</Text>
          </View>
          <Text style={styles.joinedDate}>Joined Feb 2026</Text>
        </View>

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
              <Text style={styles.roleTag}>{user.role || 'FREAK'}</Text>
            </View>
            <Text style={styles.username}>@{user.username}</Text>
            <Text style={styles.title}>{user.title || 'Opinionated Novice'}</Text>
          </View>
        </View>

        <View style={styles.levelBarContainer}>
          <View style={styles.levelInfoRow}>
            <View style={styles.levelLabelRow}>
              <Zap size={12} color="#f59e0b" />
              <Text style={styles.levelProgressLabel}>LEVEL {user.level} PROGRESSION</Text>
            </View>
            <Text style={styles.fpCountText}>
              {user.fp || 0} / {(user.level || 1) * 500} FP
            </Text>
          </View>
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${levelProgress}%` }]} />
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
              <Edit3 size={11} color="#f59e0b" />
              <Text style={styles.editBioText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.metricsGrid}>
          <View style={styles.metricPill}>
            <Text style={styles.metricLabel}>FOLLOWERS</Text>
            <Text style={[styles.metricValue, { color: '#f59e0b' }]}>
              {user.followersCount ?? (user.followerIds?.length || 0)}
            </Text>
          </View>
          <View style={styles.metricPill}>
            <Text style={styles.metricLabel}>REPUTATION</Text>
            <Text style={[styles.metricValue, { color: '#10b981' }]}>
              {user.reputation || 100}
            </Text>
          </View>
          <View style={styles.metricPill}>
            <Text style={styles.metricLabel}>GLOBAL RANK</Text>
            <Text style={[styles.metricValue, { color: '#e5e5e5' }]}>
              #{user.globalRank || 1}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => setActiveTab('POSTS')}
          style={[styles.tabItem, activeTab === 'POSTS' && styles.tabItemActive]}
        >
          <Grid size={15} color={activeTab === 'POSTS' ? '#f59e0b' : '#737373'} />
          <Text style={[styles.tabItemText, activeTab === 'POSTS' && styles.tabItemTextActive]}>
            POSTS ({allMyPosts.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('BADGES')}
          style={[styles.tabItem, activeTab === 'BADGES' && styles.tabItemActive]}
        >
          <Trophy size={15} color={activeTab === 'BADGES' ? '#f59e0b' : '#737373'} />
          <Text style={[styles.tabItemText, activeTab === 'BADGES' && styles.tabItemTextActive]}>
            TROPHIES
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('STATS')}
          style={[styles.tabItem, activeTab === 'STATS' && styles.tabItemActive]}
        >
          <Swords size={15} color={activeTab === 'STATS' ? '#f59e0b' : '#737373'} />
          <Text style={[styles.tabItemText, activeTab === 'STATS' && styles.tabItemTextActive]}>
            ARENA
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('APPEARANCE')}
          style={[styles.tabItem, activeTab === 'APPEARANCE' && styles.tabItemActive]}
        >
          <Palette size={15} color={activeTab === 'APPEARANCE' ? '#f59e0b' : '#737373'} />
          <Text style={[styles.tabItemText, activeTab === 'APPEARANCE' && styles.tabItemTextActive]}>
            THEME
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'POSTS' && (
        <View style={styles.tabContent}>
          {allMyPosts.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>✍️</Text>
              <Text style={styles.emptyTitle}>NO POSTS PUBLISHED YET</Text>
              <Text style={styles.emptySub}>
                Publish Hot Takes or initiate live Debates from the HQ Feed to showcase your stances here.
              </Text>
            </View>
          ) : (
            <View style={styles.postsGrid}>
              {allMyPosts.map((post: any) => (
                <View key={post.id} style={styles.postCard}>
                  <View style={styles.postCardHeader}>
                    <Text style={styles.postTypeTag}>
                      {post.postType === 'DEBATE' ? '⚖️ DEBATE' : '🔥 HOT TAKE'}
                    </Text>
                    <Text style={styles.postDate}>
                      {new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                  <Text style={styles.postTitle} numberOfLines={3}>
                    {post.title || post.content}
                  </Text>
                  <View style={styles.postFooter}>
                    <Text style={styles.postTopic}>#{post.category || post.topic || 'General'}</Text>
                    <Text style={styles.postEngagement}>
                      🔥 {(post.reactions?.agree || 0) + (post.reactions?.disagree || 0) + (post.totalVotes || 0)} votes
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {activeTab === 'BADGES' && (
        <View style={styles.tabContent}>
          <View style={styles.badgesList}>
            {ALL_BADGES.map((b) => (
              <View
                key={b.id}
                style={[styles.badgeItem, b.unlocked ? styles.badgeItemUnlocked : styles.badgeItemLocked]}
              >
                <Text style={styles.badgeIcon}>{b.icon}</Text>
                <View style={styles.badgeInfo}>
                  <View style={styles.badgeHeaderRow}>
                    <Text style={[styles.badgeName, b.unlocked && { color: '#ffffff' }]}>{b.name}</Text>
                    {b.unlocked && (
                      <View style={styles.unlockedBadge}>
                        <CheckCircle2 size={10} color="#10b981" />
                        <Text style={styles.unlockedBadgeText}>UNLOCKED</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.badgeDesc}>{b.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {activeTab === 'STATS' && (
        <View style={styles.tabContent}>
          <View style={styles.combatArenaCard}>
            <View style={styles.combatHeader}>
              <Swords size={18} color="#ef4444" />
              <Text style={styles.combatTitle}>1v1 BATTLE RECORD</Text>
            </View>
            <View style={styles.combatStatsRow}>
              <View style={styles.combatStatCol}>
                <Text style={styles.combatStatVal}>{user.stats?.debatesParticipated || 0}</Text>
                <Text style={styles.combatStatLbl}>BATTLES</Text>
              </View>
              <View style={styles.combatDivider} />
              <View style={styles.combatStatCol}>
                <Text style={[styles.combatStatVal, { color: '#10b981' }]}>
                  {user.stats?.debatesWon || 0}
                </Text>
                <Text style={styles.combatStatLbl}>VICTORIES</Text>
              </View>
              <View style={styles.combatDivider} />
              <View style={styles.combatStatCol}>
                <Text style={[styles.combatStatVal, { color: '#f59e0b' }]}>
                  {user.streakDays || 1} 🔥
                </Text>
                <Text style={styles.combatStatLbl}>DAY STREAK</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {activeTab === 'APPEARANCE' && (
        <View style={styles.tabContent}>
          <View style={styles.appearanceCard}>
            <View style={styles.appearanceHeader}>
              <Palette size={18} color="#f59e0b" />
              <View>
                <Text style={styles.appearanceTitle}>APPEARANCE & THEME</Text>
                <Text style={styles.appearanceSubtitle}>Customize how the application looks and feels.</Text>
              </View>
            </View>

            {/* 1. Light Option Card */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={async () => {
                try {
                  const updated = await api.updateProfile({ themePreference: 'light' });
                  onUpdateUser(updated);
                  Alert.alert('Theme Updated', 'Light mode preference saved!');
                } catch (e: any) {
                  Alert.alert('Error', e.message);
                }
              }}
              style={[
                styles.themeOptionCard,
                (user.themePreference === 'light' || !user.themePreference) && styles.themeOptionCardSelected,
              ]}
            >
              <View style={styles.themeOptionLeft}>
                <View style={[styles.themeOptionIcon, { backgroundColor: '#fef3c7' }]}>
                  <Sun size={20} color="#d97706" />
                </View>
                <View style={styles.themeOptionTextContainer}>
                  <Text style={styles.themeOptionTitle}>☀️ Light</Text>
                  <Text style={styles.themeOptionDesc}>Use the application's clean, bright appearance.</Text>
                </View>
              </View>
              {(user.themePreference === 'light' || !user.themePreference) ? (
                <View style={styles.themeCheckedIndicator}>
                  <CheckCircle2 size={18} color="#f59e0b" />
                </View>
              ) : (
                <View style={styles.themeUncheckedCircle} />
              )}
            </TouchableOpacity>

            {/* 2. Dark Option Card */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={async () => {
                try {
                  const updated = await api.updateProfile({ themePreference: 'dark' });
                  onUpdateUser(updated);
                  Alert.alert('Theme Updated', 'Dark mode preference saved!');
                } catch (e: any) {
                  Alert.alert('Error', e.message);
                }
              }}
              style={[
                styles.themeOptionCard,
                user.themePreference === 'dark' && styles.themeOptionCardSelected,
              ]}
            >
              <View style={styles.themeOptionLeft}>
                <View style={[styles.themeOptionIcon, { backgroundColor: '#18181b' }]}>
                  <Moon size={20} color="#f59e0b" />
                </View>
                <View style={styles.themeOptionTextContainer}>
                  <Text style={styles.themeOptionTitle}>🌙 Dark</Text>
                  <Text style={styles.themeOptionDesc}>Use the application's sleek dark appearance.</Text>
                </View>
              </View>
              {user.themePreference === 'dark' ? (
                <View style={styles.themeCheckedIndicator}>
                  <CheckCircle2 size={18} color="#f59e0b" />
                </View>
              ) : (
                <View style={styles.themeUncheckedCircle} />
              )}
            </TouchableOpacity>

            {/* 3. System Option Card */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={async () => {
                try {
                  const updated = await api.updateProfile({ themePreference: 'system' });
                  onUpdateUser(updated);
                  Alert.alert('Theme Updated', 'System default preference saved!');
                } catch (e: any) {
                  Alert.alert('Error', e.message);
                }
              }}
              style={[
                styles.themeOptionCard,
                user.themePreference === 'system' && styles.themeOptionCardSelected,
              ]}
            >
              <View style={styles.themeOptionLeft}>
                <View style={[styles.themeOptionIcon, { backgroundColor: '#312e81' }]}>
                  <Laptop size={20} color="#a5b4fc" />
                </View>
                <View style={styles.themeOptionTextContainer}>
                  <Text style={styles.themeOptionTitle}>⚙️ System</Text>
                  <Text style={styles.themeOptionDesc}>Automatically match your device's appearance settings.</Text>
                </View>
              </View>
              {user.themePreference === 'system' ? (
                <View style={styles.themeCheckedIndicator}>
                  <CheckCircle2 size={18} color="#f59e0b" />
                </View>
              ) : (
                <View style={styles.themeUncheckedCircle} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {onLogout && (
        <TouchableOpacity
          onPress={onLogout}
          style={styles.logoutBtn}
          activeOpacity={0.8}
        >
          <LogOut size={16} color="#ef4444" />
          <Text style={styles.logoutBtnText}>LOG OUT / SWITCH ACCOUNT</Text>
        </TouchableOpacity>
      )}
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
    paddingBottom: 40,
    gap: 16,
  },
  heroCard: {
    backgroundColor: '#121212',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#262626',
    overflow: 'hidden',
  },
  heroGlowBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1f1f1f',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  statusPillText: {
    color: '#10b981',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  joinedDate: {
    color: '#525252',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2.5,
    borderColor: '#f59e0b',
    backgroundColor: '#1c1c1c',
  },
  levelBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#f59e0b',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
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
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  username: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  title: {
    color: '#f59e0b',
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  levelBarContainer: {
    backgroundColor: '#0a0a0a',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#262626',
    marginBottom: 14,
  },
  levelInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  levelLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  levelProgressLabel: {
    color: '#a3a3a3',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  fpCountText: {
    color: '#f59e0b',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#1f1f1f',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#f59e0b',
    borderRadius: 4,
  },
  bioSection: {
    marginBottom: 14,
  },
  bioText: {
    color: '#d4d4d4',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 8,
  },
  editBioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.25)',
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
    paddingVertical: 8,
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
    borderRadius: 6,
    backgroundColor: '#262626',
  },
  cancelBtnText: {
    color: '#a3a3a3',
    fontSize: 11,
    fontWeight: 'bold',
  },
  saveBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#f59e0b',
  },
  saveBtnText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: 'bold',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  metricPill: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#262626',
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
    fontSize: 15,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#121212',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: '#262626',
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  tabItemActive: {
    backgroundColor: '#1f1f1f',
  },
  tabItemText: {
    color: '#737373',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  tabItemTextActive: {
    color: '#f59e0b',
  },
  tabContent: {
    marginTop: 4,
  },
  emptyCard: {
    backgroundColor: '#121212',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#262626',
    borderStyle: 'dashed',
  },
  emptyEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTitle: {
    color: '#e5e5e5',
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  emptySub: {
    color: '#737373',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
  postsGrid: {
    gap: 10,
  },
  postCard: {
    backgroundColor: '#121212',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#262626',
  },
  postCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  postTypeTag: {
    color: '#f59e0b',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  postDate: {
    color: '#525252',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  postTitle: {
    color: '#e5e5e5',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    marginBottom: 10,
  },
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  postTopic: {
    color: '#737373',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  postEngagement: {
    color: '#f59e0b',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  badgesList: {
    gap: 10,
  },
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#121212',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#262626',
  },
  badgeItemUnlocked: {
    borderColor: 'rgba(245, 158, 11, 0.3)',
    backgroundColor: '#141414',
  },
  badgeItemLocked: {
    opacity: 0.5,
  },
  badgeIcon: {
    fontSize: 26,
  },
  badgeInfo: {
    flex: 1,
  },
  badgeHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  badgeName: {
    color: '#a3a3a3',
    fontSize: 13,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  unlockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  unlockedBadgeText: {
    color: '#10b981',
    fontSize: 8,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  badgeDesc: {
    color: '#737373',
    fontSize: 11,
  },
  combatArenaCard: {
    backgroundColor: '#121212',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262626',
  },
  combatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  combatTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  combatStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  combatStatCol: {
    flex: 1,
    alignItems: 'center',
  },
  combatDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#262626',
  },
  combatStatVal: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  combatStatLbl: {
    color: '#737373',
    fontSize: 9,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#121212',
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    marginTop: 8,
  },
  logoutBtnText: {
    color: '#ef4444',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  appearanceCard: {
    backgroundColor: '#121212',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262626',
    gap: 12,
  },
  appearanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1f1f1f',
  },
  appearanceTitle: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  appearanceSubtitle: {
    color: '#737373',
    fontSize: 10,
    marginTop: 1,
  },
  themeOptionCard: {
    backgroundColor: '#0a0a0a',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#262626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themeOptionCardSelected: {
    borderColor: '#f59e0b',
    backgroundColor: '#17140f',
  },
  themeOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 10,
  },
  themeOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeOptionTextContainer: {
    flex: 1,
  },
  themeOptionTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  themeOptionDesc: {
    color: '#737373',
    fontSize: 10,
    lineHeight: 14,
  },
  themeCheckedIndicator: {
    marginLeft: 6,
  },
  themeUncheckedCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#404040',
    marginLeft: 6,
  },
});
