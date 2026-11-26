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
  ActivityIndicator,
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
  Camera,
  MapPin,
  ArrowLeft,
  UserPlus,
  UserCheck,
  MessageCircle,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { LocationService } from '../services/LocationService';
import { api } from '../api';
import { User as UserType, Debate, HotTake, Question } from '../types';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

interface ProfileScreenProps {
  route?: any;
  navigation?: any;
  currentUser: UserType | null;
  onUpdateUser: (user: UserType | null) => void;
  onLogout?: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  route,
  navigation,
  currentUser,
  onUpdateUser,
  onLogout,
}) => {
  const { theme } = useTheme();
  const rawUsername = route?.params?.username;
  const targetUsername = rawUsername ? String(rawUsername).trim().replace(/^@/, '') : undefined;
  const currentCleanUsername = currentUser?.username ? String(currentUser.username).trim().replace(/^@/, '').toLowerCase() : '';
  const isOtherUser = Boolean(targetUsername && targetUsername.toLowerCase() !== currentCleanUsername);

  const [viewedUser, setViewedUser] = useState<UserType | null>(isOtherUser ? null : currentUser);
  const [loadingOther, setLoadingOther] = useState(isOtherUser);
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState<'POSTS' | 'BADGES' | 'STATS' | 'SAVED' | 'APPEARANCE'>('POSTS');
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [username, setUsername] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [debates, setDebates] = useState<Debate[]>([]);
  const [hotTakes, setHotTakes] = useState<HotTake[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);

  useEffect(() => {
    if (isOtherUser && targetUsername) {
      setLoadingOther(true);
      api.getUserProfile(targetUsername)
        .then(res => {
          setViewedUser(res.user);
          setIsFollowing(currentUser?.followingUserIds?.includes(res.user.id) || false);
        })
        .catch(err => {
          Alert.alert('Error', err.message || 'User not found');
        })
        .finally(() => setLoadingOther(false));
    } else {
      setViewedUser(currentUser);
      if (currentUser) {
        setBio(currentUser.bio || '');
        setUsername(currentUser.username || '');
      }
    }
  }, [targetUsername, currentUser, isOtherUser]);

  const handleToggleFollow = async () => {
    if (!viewedUser || !currentUser) return;
    try {
      const res = await api.toggleFollowUser(viewedUser.id);
      setIsFollowing(res.isFollowing);
      onUpdateUser(res.currentUser);
      setViewedUser(res.targetUser);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to update follow status');
    }
  };

  const handleDetectLocation = async () => {
    try {
      setDetectingLocation(true);
      const loc = await LocationService.getCityAndCountry();
      if (loc) {
        const updated = await api.updateProfile({ location: loc, country: loc });
        onUpdateUser(updated);
        Alert.alert('Location Updated 📍', `Your arena region is now set to ${loc}.`);
      } else {
        Alert.alert('GPS Location Unavailable', 'Location permission is granted, but your device GPS did not return coordinates yet.\n\nMake sure Location toggle is ON in device quick settings.');
      }
    } catch (e: any) {
      Alert.alert('Location Error', e.message || 'Could not update location');
    } finally {
      setDetectingLocation(false);
    }
  };

  const handlePickAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Denied', 'Please allow camera roll access to upload your profile photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        setUploadingAvatar(true);

        const mimeType = asset.mimeType || (asset.uri?.endsWith('.png') ? 'image/png' : 'image/jpeg');
        const base64Data = asset.base64 ? `data:${mimeType};base64,${asset.base64}` : asset.uri;

        const uploaded = await api.uploadAvatar(base64Data, mimeType);
        const updated = await api.updateProfile({ avatar: uploaded.url });
        onUpdateUser(updated);
        Alert.alert('Success', 'Profile photo updated successfully!');
      }
    } catch (e: any) {
      Alert.alert('Upload Failed', e.message || 'Unable to upload profile photo');
    } finally {
      setUploadingAvatar(false);
    }
  };

  useEffect(() => {
    Promise.all([
      api.getDebates().catch(() => []),
      api.getHotTakes().catch(() => []),
      api.getQuestions().catch(() => ({ questions: [] })),
    ]).then(([debs, takes, qs]) => {
      setDebates(debs || []);
      setHotTakes(takes || []);
      setQuestions(qs?.questions || []);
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

  if (loadingOther) {
    return (
      <View style={[styles.container, styles.centerBox, { backgroundColor: theme.bgPrimary }]}>
        <ActivityIndicator size="large" color="#00ADA5" />
      </View>
    );
  }

  const user = viewedUser || currentUser;
  if (!user) return null;

  const cleanUsername = (user.username || '').toLowerCase().replace(/^@/, '');
  const activeUserId = user.id;

  const myDebates = debates.filter(d =>
    (d.authorUsername && d.authorUsername.toLowerCase().replace(/^@/, '') === cleanUsername) ||
    (activeUserId && d.authorId === activeUserId)
  );
  const myHotTakes = hotTakes.filter(h =>
    (h.authorUsername && h.authorUsername.toLowerCase().replace(/^@/, '') === cleanUsername) ||
    (activeUserId && h.authorId === activeUserId)
  );
  const myQuestions = questions.filter(q =>
    (q.authorUsername && q.authorUsername.toLowerCase().replace(/^@/, '') === cleanUsername) ||
    (activeUserId && q.authorId === activeUserId)
  );

  const allMyPosts = [
    ...myDebates.map(d => ({ ...d, postType: 'DEBATE' })),
    ...myHotTakes.map(h => ({ ...h, postType: 'HOT_TAKE' })),
    ...myQuestions.map(q => ({ ...q, postType: 'QUESTION' })),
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
    <ScrollView style={[styles.container, { backgroundColor: theme.bgPrimary }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Top back navigation if opened from stack */}
      {isOtherUser && (
        <View style={styles.topBackHeader}>
          <TouchableOpacity onPress={() => navigation?.goBack()} style={[styles.backIconBtn, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
            <ArrowLeft size={18} color={theme.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.topBackTitle, { color: theme.textPrimary }]}>@{user.username}</Text>
          <View style={{ width: 36 }} />
        </View>
      )}

      <View style={[styles.heroCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
        <View style={[styles.heroGlowBanner, { borderBottomColor: theme.borderSubtle }]}>
          <View style={styles.statusPill}>
            <View style={styles.onlineDot} />
            <Text style={styles.statusPillText}>LIVE FREAK</Text>
          </View>
          <Text style={styles.joinedDate}>Joined Feb 2026</Text>
        </View>

        <View style={styles.avatarRow}>
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={isOtherUser ? undefined : handlePickAvatar}
            disabled={uploadingAvatar || isOtherUser}
            activeOpacity={isOtherUser ? 1 : 0.8}
          >
            <Image
              source={{ uri: user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}` }}
              style={styles.avatar}
            />
            {!isOtherUser && (
              uploadingAvatar ? (
                <View style={styles.avatarOverlay}>
                  <ActivityIndicator size="small" color="#ffffff" />
                </View>
              ) : (
                <View style={styles.avatarCameraBadge}>
                  <Camera size={13} color="#ffffff" />
                </View>
              )
            )}
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>LVL {user.level}</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.userInfo}>
            <View style={styles.idRow}>
              <Text style={styles.freakId}>{user.freakId}</Text>
              <Text style={[styles.roleTag, { backgroundColor: theme.pillBg, color: theme.textMuted }]}>{user.role || 'FREAK'}</Text>
            </View>
            <Text style={[styles.username, { color: theme.textPrimary }]}>@{user.username}</Text>
            <Text style={styles.title}>{user.title || 'Opinionated Novice'}</Text>
            {!isOtherUser ? (
              <TouchableOpacity
                onPress={handleDetectLocation}
                disabled={detectingLocation}
                style={styles.locationPill}
                activeOpacity={0.7}
              >
                <MapPin size={11} color="#00ADA5" />
                <Text style={styles.locationText} numberOfLines={1}>
                  {detectingLocation ? 'Locating...' : (user.country && user.country !== 'Global' ? user.country : user.location || 'Set Region / City')}
                </Text>
              </TouchableOpacity>
            ) : user.location || user.country ? (
              <View style={styles.locationPill}>
                <MapPin size={11} color="#00ADA5" />
                <Text style={styles.locationText} numberOfLines={1}>
                  {user.country && user.country !== 'Global' ? user.country : user.location}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={[styles.levelBarContainer, { backgroundColor: theme.pillBg, borderColor: theme.border }]}>
          <View style={styles.levelInfoRow}>
            <View style={styles.levelLabelRow}>
              <Zap size={12} color="#f59e0b" />
              <Text style={[styles.levelProgressLabel, { color: theme.textSecondary }]}>LEVEL {user.level} PROGRESSION</Text>
            </View>
            <Text style={styles.fpCountText}>
              {user.fp || 0} / {(user.level || 1) * 500} FP
            </Text>
          </View>
          <View style={[styles.progressBarTrack, { backgroundColor: theme.border }]}>
            <View style={[styles.progressBarFill, { width: `${levelProgress}%` }]} />
          </View>
        </View>

        {isOtherUser ? (
          <View style={styles.otherUserActionRow}>
            <Text style={[styles.bioText, { flex: 1, marginRight: 12 }]}>
              {user.bio || 'High-conviction debater & AI systems enthusiast on FeelFreak.'}
            </Text>
            <View style={styles.otherUserBtnGroup}>
              <TouchableOpacity
                onPress={() => navigation?.navigate('Chat', { recipient: user })}
                style={[styles.profileMsgBtn, { borderColor: theme.border, backgroundColor: theme.surfaceCard }]}
                activeOpacity={0.8}
              >
                <MessageCircle size={15} color={theme.primary} />
                <Text style={[styles.profileMsgBtnText, { color: theme.primary }]}>Message</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleToggleFollow}
                style={[styles.profileFollowBtn, isFollowing && styles.profileFollowingBtn]}
                activeOpacity={0.8}
              >
                {isFollowing ? (
                  <>
                    <UserCheck size={14} color="#00ADA5" />
                    <Text style={styles.profileFollowingBtnText}>Following</Text>
                  </>
                ) : (
                  <>
                    <UserPlus size={14} color="#ffffff" />
                    <Text style={styles.profileFollowBtnText}>+ Follow</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : editing ? (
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
          <View style={[styles.metricPill, { backgroundColor: theme.pillBg, borderColor: theme.border }]}>
            <Text style={[styles.metricLabel, { color: theme.textMuted }]}>FOLLOWERS</Text>
            <Text style={[styles.metricValue, { color: '#d97706' }]}>
              {user.followersCount ?? (user.followerIds?.length || 0)}
            </Text>
          </View>
          <View style={[styles.metricPill, { backgroundColor: theme.pillBg, borderColor: theme.border }]}>
            <Text style={[styles.metricLabel, { color: theme.textMuted }]}>REPUTATION</Text>
            <Text style={[styles.metricValue, { color: '#10b981' }]}>
              {user.reputation || 100}
            </Text>
          </View>
          <View style={[styles.metricPill, { backgroundColor: theme.pillBg, borderColor: theme.border }]}>
            <Text style={[styles.metricLabel, { color: theme.textMuted }]}>GLOBAL RANK</Text>
            <Text style={[styles.metricValue, { color: theme.textPrimary }]}>
              #{user.globalRank || 1}
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.tabBar, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
        <TouchableOpacity
          onPress={() => setActiveTab('POSTS')}
          style={[styles.tabItem, activeTab === 'POSTS' && [styles.tabItemActive, { backgroundColor: theme.badgeBg }]]}
        >
          <Grid size={15} color={activeTab === 'POSTS' ? theme.primary : theme.textMuted} />
          <Text style={[styles.tabItemText, { color: theme.textMuted }, activeTab === 'POSTS' && { color: theme.primary }]}>
            POSTS ({allMyPosts.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('BADGES')}
          style={[styles.tabItem, activeTab === 'BADGES' && [styles.tabItemActive, { backgroundColor: theme.badgeBg }]]}
        >
          <Trophy size={15} color={activeTab === 'BADGES' ? theme.primary : theme.textMuted} />
          <Text style={[styles.tabItemText, { color: theme.textMuted }, activeTab === 'BADGES' && { color: theme.primary }]}>
            TROPHIES
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('STATS')}
          style={[styles.tabItem, activeTab === 'STATS' && [styles.tabItemActive, { backgroundColor: theme.badgeBg }]]}
        >
          <Swords size={15} color={activeTab === 'STATS' ? theme.primary : theme.textMuted} />
          <Text style={[styles.tabItemText, { color: theme.textMuted }, activeTab === 'STATS' && { color: theme.primary }]}>
            ARENA
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('APPEARANCE')}
          style={[styles.tabItem, activeTab === 'APPEARANCE' && [styles.tabItemActive, { backgroundColor: theme.badgeBg }]]}
        >
          <Palette size={15} color={activeTab === 'APPEARANCE' ? theme.primary : theme.textMuted} />
          <Text style={[styles.tabItemText, { color: theme.textMuted }, activeTab === 'APPEARANCE' && { color: theme.primary }]}>
            THEME
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'POSTS' && (
        <View style={styles.tabContent}>
          {allMyPosts.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
              <Text style={styles.emptyEmoji}>✍️</Text>
              <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>NO POSTS PUBLISHED YET</Text>
              <Text style={[styles.emptySub, { color: theme.textMuted }]}>
                Publish Hot Takes or initiate live Debates from the HQ Feed to showcase your stances here.
              </Text>
            </View>
          ) : (
            <View style={styles.postsGrid}>
              {allMyPosts.map((post: any) => (
                <View key={post.id} style={[styles.postCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
                  <View style={styles.postCardHeader}>
                    <Text style={styles.postTypeTag}>
                      {post.postType === 'DEBATE' ? '⚖️ DEBATE' : post.postType === 'QUESTION' ? '📊 POLL' : '🔥 HOT TAKE'}
                    </Text>
                    <Text style={[styles.postDate, { color: theme.textMuted }]}>
                      {new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                  <Text style={[styles.postTitle, { color: theme.textPrimary }]} numberOfLines={3}>
                    {post.title || post.content}
                  </Text>
                  <View style={styles.postFooter}>
                    <Text style={[styles.postTopic, { color: theme.textMuted }]}>#{post.category || post.topic || 'General'}</Text>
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
                style={[
                  styles.badgeItem,
                  { backgroundColor: theme.surfaceCard, borderColor: theme.border },
                  b.unlocked && { borderColor: 'rgba(245, 158, 11, 0.3)' },
                  !b.unlocked && styles.badgeItemLocked,
                ]}
              >
                <Text style={styles.badgeIcon}>{b.icon}</Text>
                <View style={styles.badgeInfo}>
                  <View style={styles.badgeHeaderRow}>
                    <Text style={[styles.badgeName, { color: theme.textPrimary }]}>{b.name}</Text>
                    {b.unlocked && (
                      <View style={styles.unlockedBadge}>
                        <CheckCircle2 size={10} color="#10b981" />
                        <Text style={styles.unlockedBadgeText}>UNLOCKED</Text>
                      </View>
                    )}
                  </View>
                  <Text style={[styles.badgeDesc, { color: theme.textSecondary }]}>{b.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {activeTab === 'STATS' && (
        <View style={styles.tabContent}>
          <View style={[styles.combatArenaCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
            <View style={styles.combatHeader}>
              <Swords size={18} color="#ef4444" />
              <Text style={[styles.combatTitle, { color: theme.textPrimary }]}>1v1 BATTLE RECORD</Text>
            </View>
            <View style={styles.combatStatsRow}>
              <View style={styles.combatStatCol}>
                <Text style={[styles.combatStatVal, { color: theme.textPrimary }]}>{user.stats?.debatesParticipated || 0}</Text>
                <Text style={[styles.combatStatLbl, { color: theme.textMuted }]}>BATTLES</Text>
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
          <View style={[styles.appearanceCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
            <View style={[styles.appearanceHeader, { borderBottomColor: theme.borderSubtle }]}>
              <Palette size={18} color="#f59e0b" />
              <View>
                <Text style={[styles.appearanceTitle, { color: theme.textPrimary }]}>APPEARANCE & THEME</Text>
                <Text style={[styles.appearanceSubtitle, { color: theme.textMuted }]}>Platform is optimized in clean Light Mode.</Text>
              </View>
            </View>

            {/* 1. Light Option Card */}
            <View
              style={[
                styles.themeOptionCard,
                { backgroundColor: theme.pillBg, borderColor: theme.primary },
              ]}
            >
              <View style={styles.themeOptionLeft}>
                <View style={[styles.themeOptionIcon, { backgroundColor: '#fef3c7' }]}>
                  <Sun size={20} color="#d97706" />
                </View>
                <View style={styles.themeOptionTextContainer}>
                  <Text style={[styles.themeOptionTitle, { color: theme.textPrimary }]}>☀️ Light (Default)</Text>
                  <Text style={[styles.themeOptionDesc, { color: theme.textSecondary }]}>High-contrast, clean FeelFreak light theme.</Text>
                </View>
              </View>
              <View style={styles.themeCheckedIndicator}>
                <CheckCircle2 size={18} color={theme.primary} />
              </View>
            </View>
          </View>
        </View>
      )}

      {!isOtherUser && onLogout && (
        <TouchableOpacity
          onPress={onLogout}
          style={[styles.logoutBtn, { backgroundColor: theme.surfaceCard, borderColor: 'rgba(239, 68, 68, 0.3)' }]}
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
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  heroCard: {
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroGlowBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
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
    borderColor: '#00ADA5',
    backgroundColor: '#e2e8f0',
  },
  avatarOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 36,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarCameraBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#00ADA5',
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
  levelBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#00ADA5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  levelText: {
    color: '#ffffff',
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
    color: '#00ADA5',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  roleTag: {
    fontSize: 10,
    fontFamily: 'monospace',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  username: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  title: {
    color: '#d97706',
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 173, 165, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0, 173, 165, 0.25)',
    alignSelf: 'flex-start',
  },
  locationText: {
    color: '#00ADA5',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  levelBarContainer: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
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
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  fpCountText: {
    color: '#d97706',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#00ADA5',
    borderRadius: 4,
  },
  bioSection: {
    marginBottom: 14,
  },
  bioText: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 8,
  },
  editBioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0, 173, 165, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 173, 165, 0.25)',
  },
  editBioText: {
    color: '#00ADA5',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  editSection: {
    marginBottom: 14,
    gap: 6,
  },
  inputLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  input: {
    borderRadius: 8,
    borderWidth: 1,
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
  },
  cancelBtnText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  saveBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#00ADA5',
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  metricPill: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  metricLabel: {
    fontSize: 8,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  tabBar: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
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
  tabItemActive: {},
  tabItemText: {
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  tabItemTextActive: {},
  tabContent: {
    marginTop: 4,
  },
  emptyCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  emptyEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
  postsGrid: {
    gap: 10,
  },
  postCard: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
  },
  postCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  postTypeTag: {
    color: '#00ADA5',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  postDate: {
    fontSize: 10,
    fontFamily: 'monospace',
  },
  postTitle: {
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
    fontSize: 10,
    fontFamily: 'monospace',
  },
  postEngagement: {
    color: '#00ADA5',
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
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
  },
  badgeItemUnlocked: {
    borderColor: 'rgba(0, 173, 165, 0.3)',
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
    fontSize: 11,
  },
  combatArenaCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  combatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  combatTitle: {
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
  },
  combatStatVal: {
    fontSize: 18,
    fontWeight: '900',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  combatStatLbl: {
    fontSize: 9,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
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
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  appearanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  appearanceTitle: {
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  appearanceSubtitle: {
    fontSize: 10,
    marginTop: 1,
  },
  themeOptionCard: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themeOptionCardSelected: {},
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
    fontSize: 13,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  themeOptionDesc: {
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
    borderColor: '#cbd5e1',
    marginLeft: 6,
  },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    marginBottom: 8,
  },
  backIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  topBackTitle: {
    fontSize: 16,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  otherUserActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  otherUserBtnGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileMsgBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  profileMsgBtnText: {
    fontSize: 12,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  profileFollowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#00ADA5',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
  },
  profileFollowingBtn: {
    backgroundColor: 'rgba(0, 173, 165, 0.1)',
    borderWidth: 1,
    borderColor: '#00ADA5',
  },
  profileFollowBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  profileFollowingBtnText: {
    color: '#00ADA5',
    fontSize: 12,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
});
