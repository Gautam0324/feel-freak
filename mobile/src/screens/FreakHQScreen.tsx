import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Image,
  Platform,
  Alert,
} from 'react-native';
import { Flame, Swords, MessageSquare, Plus, CheckCircle2, Heart, Share2, Bookmark, Search } from 'lucide-react-native';
import { api } from '../api';
import { Debate, HotTake, Question, Community, User } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAuthModal } from '../context/AuthModalContext';
import { useToast } from '../context/ToastContext';
import { InFeedAdCard, AD_CREATIVES_LIST } from '../components/InFeedAdCard';
import { CreatePostModal } from '../components/CreatePostModal';

interface FreakHQScreenProps {
  navigation: any;
  currentUser: User | null;
  onFollowToggle?: (userId: string) => void;
}

export const FreakHQScreen: React.FC<FreakHQScreenProps> = ({
  navigation,
  currentUser,
  onFollowToggle,
}) => {
  const { theme } = useTheme();
  const { requireAuth, setCurrentUser } = useAuthModal();
  const { showFpToast } = useToast();
  const [filter, setFilter] = useState<'ALL' | 'HOT_TAKES' | 'DEBATES' | 'POLLS'>('ALL');
  const [debates, setDebates] = useState<Debate[]>([]);
  const [hotTakes, setHotTakes] = useState<HotTake[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);

  const loadFeed = async () => {
    try {
      setRefreshing(true);
      const [debs, takes, qs] = await Promise.all([
        api.getDebates().catch(() => []),
        api.getHotTakes().catch(() => []),
        api.getQuestions().catch(() => ({ questions: [] })),
      ]);
      setDebates(debs);
      setHotTakes(takes);
      setQuestions(qs.questions || []);
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadFeed();
  }, []);

  const handleReactHotTake = async (takeId: string, reaction: 'AGREE' | 'MAYBE' | 'DISAGREE') => {
    requireAuth(async () => {
      try {
        const res = await api.reactHotTake(takeId, reaction);
        setHotTakes(prev => prev.map(t => t.id === takeId ? res.hotTake : t));
        const fp = res.xpResult?.fpAwarded || 5;
        showFpToast(`Reacted ${reaction === 'AGREE' ? '🔥 Agree' : reaction === 'DISAGREE' ? '💀 Disagree' : '🤔 Maybe'}`, 'Hot Take Stance Registered', fp);
        if (currentUser && res.xpResult?.newTotalFp) {
          setCurrentUser({ ...currentUser, fp: res.xpResult.newTotalFp });
        }
      } catch (e: any) {
        console.error(e);
        Alert.alert('Action Failed', e.message || 'Unable to submit reaction');
      }
    });
  };

  const handleVoteDebate = async (debateId: string, side: 'A' | 'B') => {
    requireAuth(async () => {
      try {
        const res = await api.voteDebate(debateId, side);
        setDebates(prev => prev.map(d => d.id === debateId ? res.debate : d));
        const fp = res.xpResult?.fpAwarded || 15;
        const sideText = side === 'A' ? res.debate.sideA : res.debate.sideB;
        showFpToast(`Voted for ${sideText || 'Side ' + side}`, 'Debate Stance Recorded', fp);
        if (currentUser && res.xpResult?.newTotalFp) {
          setCurrentUser({ ...currentUser, fp: res.xpResult.newTotalFp });
        }
      } catch (e: any) {
        console.error(e);
        Alert.alert('Vote Failed', e.message || 'Unable to record vote');
      }
    });
  };

  const handleChallengeHost = async (hostUsername: string, topic: string) => {
    requireAuth(async () => {
      try {
        await api.createBattle({
          opponentUsername: hostUsername,
          topic,
          userStance: 'CON',
          opponentStance: 'PRO',
        });
        navigation.navigate('Battles');
      } catch (e: any) {
        console.error(e);
        Alert.alert('Challenge Failed', e.message || 'Unable to challenge host');
      }
    });
  };

  // Merge items chronologically
  const allItems = [
    ...debates.map(d => ({ ...d, feedType: 'DEBATE' })),
    ...hotTakes.map(h => ({ ...h, feedType: 'HOT_TAKE' })),
    ...questions.map(q => ({ ...q, feedType: 'QUESTION' })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const filteredItems = allItems.filter(item => {
    if (filter === 'HOT_TAKES') return item.feedType === 'HOT_TAKE';
    if (filter === 'DEBATES') return item.feedType === 'DEBATE';
    if (filter === 'POLLS') return item.feedType === 'QUESTION';
    return true;
  });

  // Dynamically assign varied, non-repetitive ads per feed session
  // Creates an organic, authentic ad distribution (not every 3 items in static sequence)
  const feedAdMap = React.useMemo(() => {
    const map = new Map<number, typeof AD_CREATIVES_LIST[0]>();
    if (!AD_CREATIVES_LIST.length) return map;

    // Shuffle ads so each session has a fresh non-repetitive rotation
    const shuffledAds = [...AD_CREATIVES_LIST].sort(() => Math.random() - 0.5);
    
    // Natural intervals: e.g. item 3, item 7, item 12, item 17, item 22 (realistic feed rhythm like Reddit)
    const adPositions = [2, 6, 11, 16, 21, 27, 33, 40, 48, 56];
    
    adPositions.forEach((pos, idx) => {
      map.set(pos, shuffledAds[idx % shuffledAds.length]);
    });

    return map;
  }, [allItems.length]);

  return (
    <View style={[styles.container, { backgroundColor: theme.bgPrimary }]}>
      {/* Prominent Search Bar directly at the top of HQ Feed */}
      <View style={[styles.topSearchBarContainer, { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border }]}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Search')}
          style={[styles.searchPillInput, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}
          activeOpacity={0.85}
        >
          <Search size={16} color={theme.primary} />
          <Text style={[styles.searchPillPlaceholder, { color: theme.textMuted }]}>
            Search users, topics, freaks & debates...
          </Text>
        </TouchableOpacity>
      </View>

      {/* Feed Filters */}
      <View style={[styles.filterBar, { borderBottomColor: theme.border }]}>
        {(['ALL', 'HOT_TAKES', 'DEBATES', 'POLLS'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setFilter(tab)}
            style={[
              styles.filterChip,
              { backgroundColor: theme.surfaceCard, borderColor: theme.border },
              filter === tab && { backgroundColor: theme.badgeBg, borderColor: theme.primary },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                { color: theme.textMuted },
                filter === tab && { color: theme.primary },
              ]}
            >
              {tab.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => `${item.feedType}_${item.id}`}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadFeed} tintColor={theme.primary} />}
        contentContainerStyle={styles.listContent}
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        showsVerticalScrollIndicator={false}
        decelerationRate="normal"
        renderItem={({ item, index }) => {
          // Dynamic diversified ad creative per slot
          const adItem = feedAdMap.get(index);

          let cardElement = null;

          if (item.feedType === 'HOT_TAKE') {
            const take = item as HotTake & { feedType: string };
            const isAuthor = take.authorId === currentUser?.id || take.authorUsername === currentUser?.username;
            const isFollowing = currentUser?.followingUserIds?.includes(take.authorId);

            cardElement = (
              <View style={[styles.card, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
                {/* 1. Header with Author Avatar, Username, Badge, and Follow Button */}
                <View style={styles.cardHeader}>
                  <TouchableOpacity
                    style={styles.authorRow}
                    onPress={() => navigation.navigate('UserProfile', { username: take.authorUsername })}
                    activeOpacity={0.8}
                  >
                    <Image
                      source={{ uri: take.authorAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${take.authorUsername}` }}
                      style={styles.authorAvatar}
                    />
                    <View style={styles.authorMeta}>
                      <View style={styles.authorNameRow}>
                        <Text style={[styles.authorName, { color: theme.textPrimary }]}>@{take.authorUsername}</Text>
                        <View style={styles.typeBadge}>
                          <Flame size={10} color="#f97316" />
                          <Text style={styles.typeText}>HOT TAKE</Text>
                        </View>
                      </View>
                      <Text style={[styles.topicTag, { color: theme.textMuted }]}>#{take.topic} • LVL {take.authorLevel || 1}</Text>
                    </View>
                  </TouchableOpacity>

                  {!isAuthor && (
                    <View style={styles.authorHeaderActions}>
                      {onFollowToggle && (
                        <TouchableOpacity
                          onPress={() => onFollowToggle(take.authorId)}
                          style={[styles.followBtn, isFollowing && styles.followBtnActive]}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.followBtnText, isFollowing && styles.followBtnTextActive]}>
                            {isFollowing ? 'Following' : '+ Follow'}
                          </Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        onPress={() => navigation.navigate('Chat', { recipient: { id: take.authorId, username: take.authorUsername, avatar: take.authorAvatar } })}
                        style={[styles.headerChatBtn, { backgroundColor: theme.pillBg, borderColor: theme.border }]}
                        activeOpacity={0.7}
                      >
                        <MessageSquare size={12} color="#00ADA5" />
                        <Text style={styles.headerChatBtnText}>Chat</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>

                {/* 2. Clear, Spacious Content Body */}
                <View style={styles.contentContainer}>
                  <Text style={[styles.contentQuote, { color: theme.textPrimary }]}>"{take.content}"</Text>
                </View>

                {/* 3. Social Interaction / Reaction Bar */}
                <View style={[styles.actionsRow, { borderTopColor: theme.borderSubtle }]}>
                  <View style={styles.reactionGroup}>
                    <TouchableOpacity
                      onPress={() => handleReactHotTake(take.id, 'AGREE')}
                      style={[
                        styles.reactBtn,
                        { backgroundColor: theme.pillBg, borderColor: theme.border },
                        take.userReaction === 'AGREE' && styles.reactBtnActive,
                      ]}
                    >
                      <Text style={[styles.reactBtnText, { color: theme.textSecondary }, take.userReaction === 'AGREE' && styles.reactBtnTextActive]}>
                        🔥 {take.reactions.agree}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleReactHotTake(take.id, 'MAYBE')}
                      style={[
                        styles.reactBtn,
                        { backgroundColor: theme.pillBg, borderColor: theme.border },
                        take.userReaction === 'MAYBE' && styles.reactBtnActive,
                      ]}
                    >
                      <Text style={[styles.reactBtnText, { color: theme.textSecondary }, take.userReaction === 'MAYBE' && styles.reactBtnTextActive]}>
                        🤔 {take.reactions.maybe}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleReactHotTake(take.id, 'DISAGREE')}
                      style={[
                        styles.reactBtn,
                        { backgroundColor: theme.pillBg, borderColor: theme.border },
                        take.userReaction === 'DISAGREE' && styles.reactBtnActive,
                      ]}
                    >
                      <Text style={[styles.reactBtnText, { color: theme.textSecondary }, take.userReaction === 'DISAGREE' && styles.reactBtnTextActive]}>
                        💀 {take.reactions.disagree}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.cardActionsRight}>
                    <TouchableOpacity
                      onPress={() => navigation.navigate('Chat', { prefill: `Debating your take: "${take.content.slice(0, 50)}..."` })}
                      style={[styles.chatIconBtn, { backgroundColor: theme.pillBg, borderColor: theme.border }]}
                      activeOpacity={0.7}
                    >
                      <MessageSquare size={13} color={theme.textPrimary} />
                    </TouchableOpacity>

                    {!isAuthor && (
                      <TouchableOpacity
                        onPress={() => handleChallengeHost(take.authorUsername, take.content)}
                        style={styles.challengeBtn}
                      >
                        <Swords size={12} color="#f87171" />
                        <Text style={styles.challengeBtnText}>Challenge</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            );
          } else if (item.feedType === 'DEBATE') {
            const debate = item as Debate & { feedType: string };
            const total = debate.votesA + debate.votesB || 1;
            const pctA = Math.round((debate.votesA / total) * 100);

            cardElement = (
              <TouchableOpacity
                onPress={() => navigation.navigate('DebateDetail', { debateId: debate.id })}
                style={[styles.card, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}
                activeOpacity={0.92}
              >
                {/* 1. Header with Avatar & Meta */}
                <View style={styles.cardHeader}>
                  <TouchableOpacity
                    style={styles.authorRow}
                    onPress={() => navigation.navigate('UserProfile', { username: debate.authorUsername })}
                    activeOpacity={0.8}
                  >
                    <Image
                      source={{ uri: `https://api.dicebear.com/7.x/bottts/svg?seed=${debate.authorUsername}` }}
                      style={styles.authorAvatar}
                    />
                    <View style={styles.authorMeta}>
                      <View style={styles.authorNameRow}>
                        <Text style={[styles.authorName, { color: theme.textPrimary }]}>@{debate.authorUsername}</Text>
                        <View style={[styles.typeBadge, { backgroundColor: theme.badgeBg, borderColor: 'rgba(0, 173, 165, 0.25)' }]}>
                          <Swords size={10} color={theme.primary} />
                          <Text style={[styles.typeText, { color: theme.primary }]}>DEBATE</Text>
                        </View>
                      </View>
                      <Text style={[styles.topicTag, { color: theme.textMuted }]}>#{debate.category}</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                {/* 2. Spacious Debate Title */}
                <View style={styles.contentContainer}>
                  <Text style={[styles.debateTitle, { color: theme.textPrimary }]}>{debate.title}</Text>
                </View>

                {/* 3. Vote Progress Bar */}
                <View style={[styles.voteBarBg, { backgroundColor: theme.borderSubtle }]}>
                  <View style={[styles.voteBarFill, { width: `${pctA}%`, backgroundColor: theme.primary }]} />
                </View>

                {/* 4. Sides Stance Overview */}
                <View style={styles.sidesRow}>
                  <View style={styles.sideOptionLeft}>
                    <Text style={[styles.sideName, { color: theme.textSecondary }]} numberOfLines={1}>
                      {debate.sideA}
                    </Text>
                    <Text style={[styles.sidePercentA, { color: theme.primary }]}>{pctA}%</Text>
                  </View>
                  <View style={styles.sideOptionRight}>
                    <Text style={[styles.sidePercentB, { color: theme.textMuted }]}>{100 - pctA}%</Text>
                    <Text style={[styles.sideName, { color: theme.textSecondary, textAlign: 'right' }]} numberOfLines={1}>
                      {debate.sideB}
                    </Text>
                  </View>
                </View>

                {/* 5. Engagement Footer */}
                <View style={[styles.debateFooter, { borderTopColor: theme.borderSubtle }]}>
                  <View style={styles.debateFooterStats}>
                    <Text style={[styles.debateFooterText, { color: theme.textMuted }]}>
                      🔥 {(debate.votesA || 0) + (debate.votesB || 0)} Total Votes
                    </Text>
                    <Text style={[styles.debateFooterText, { color: theme.textMuted }]}>•</Text>
                    <Text style={[styles.debateFooterText, { color: theme.primary }]}>
                      Tap to Vote & Defend
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          } else if (item.feedType === 'QUESTION') {
            const question = item as Question & { feedType: string };
            const totalVotes = question.totalVotes || (question.votesYes + question.votesNo) || 1;
            const pctYes = Math.round((question.votesYes / totalVotes) * 100);

            cardElement = (
              <View style={[styles.card, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
                {/* 1. Header with Avatar & Meta */}
                <View style={styles.cardHeader}>
                  <TouchableOpacity
                    style={styles.authorRow}
                    onPress={() => navigation.navigate('UserProfile', { username: question.authorUsername })}
                    activeOpacity={0.8}
                  >
                    <Image
                      source={{ uri: question.authorAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${question.authorUsername}` }}
                      style={styles.authorAvatar}
                    />
                    <View style={styles.authorMeta}>
                      <View style={styles.authorNameRow}>
                        <Text style={[styles.authorName, { color: theme.textPrimary }]}>@{question.authorUsername}</Text>
                        <View style={[styles.typeBadge, { backgroundColor: theme.badgeBg, borderColor: 'rgba(0, 173, 165, 0.25)' }]}>
                          <Text style={[styles.typeText, { color: theme.primary }]}>POLL</Text>
                        </View>
                      </View>
                      <Text style={[styles.topicTag, { color: theme.textMuted }]}>#{question.category || 'Opinion'}</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                {/* 2. Poll Title */}
                <View style={styles.contentContainer}>
                  <Text style={[styles.debateTitle, { color: theme.textPrimary }]}>{question.title}</Text>
                  {question.description ? (
                    <Text style={[styles.contentQuote, { color: theme.textSecondary, marginTop: 4, fontStyle: 'normal' }]}>
                      {question.description}
                    </Text>
                  ) : null}
                </View>

                {/* 3. Vote Progress Bar */}
                <View style={[styles.voteBarBg, { backgroundColor: theme.borderSubtle, marginTop: 12 }]}>
                  <View style={[styles.voteBarFill, { width: `${pctYes}%`, backgroundColor: theme.primary }]} />
                </View>

                {/* 4. Sides Stance Overview */}
                <View style={styles.sidesRow}>
                  <View style={styles.sideOptionLeft}>
                    <Text style={[styles.sideName, { color: theme.textSecondary }]} numberOfLines={1}>
                      YES
                    </Text>
                    <Text style={[styles.sidePercentA, { color: theme.primary }]}>{pctYes}%</Text>
                  </View>
                  <View style={styles.sideOptionRight}>
                    <Text style={[styles.sidePercentB, { color: theme.textMuted }]}>{100 - pctYes}%</Text>
                    <Text style={[styles.sideName, { color: theme.textSecondary, textAlign: 'right' }]} numberOfLines={1}>
                      NO
                    </Text>
                  </View>
                </View>

                {/* 5. Engagement Footer */}
                <View style={[styles.debateFooter, { borderTopColor: theme.borderSubtle }]}>
                  <View style={styles.debateFooterStats}>
                    <Text style={[styles.debateFooterText, { color: theme.textMuted }]}>
                      📊 {question.totalVotes || (question.votesYes + question.votesNo)} Total Votes
                    </Text>
                    <Text style={[styles.debateFooterText, { color: theme.textMuted }]}>•</Text>
                    <Text style={[styles.debateFooterText, { color: theme.textMuted }]}>
                      💬 {question.commentsCount || 0} Comments
                    </Text>
                  </View>
                </View>
              </View>
            );
          }

          return (
            <View>
              {cardElement}
              {adItem && (
                <InFeedAdCard ad={adItem} />
              )}
            </View>
          );
        }}
      />

      {/* Floating Action Button (FAB) to Add Post / Question / Debate */}
      <TouchableOpacity
        onPress={() => requireAuth(() => navigation.navigate('CreatePost'))}
        style={[styles.fabBtn, { backgroundColor: theme.primary }]}
        activeOpacity={0.85}
      >
        <Plus size={22} color="#ffffff" strokeWidth={3} />
        <Text style={styles.fabText}>POST</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050508',
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1f1f28',
    gap: 8,
  },
  topSearchBarContainer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
  },
  searchPillInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 22,
    borderWidth: 1,
  },
  searchPillPlaceholder: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#0e0e12',
    borderWidth: 1,
    borderColor: '#1f1f28',
  },
  filterChipActive: {
    backgroundColor: 'rgba(0, 173, 165, 0.15)',
    borderColor: '#00ADA5',
  },
  filterText: {
    color: '#71717a',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  filterTextActive: {
    color: '#00ADA5',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  card: {
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    marginBottom: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  authorAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0, 173, 165, 0.1)',
  },
  authorMeta: {
    flex: 1,
    justifyContent: 'center',
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  authorName: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 173, 165, 0.12)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(0, 173, 165, 0.25)',
  },
  typeText: {
    color: '#00ADA5',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  authorHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 8,
  },
  followBtn: {
    backgroundColor: 'rgba(0, 173, 165, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 173, 165, 0.3)',
  },
  headerChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  headerChatBtnText: {
    color: '#00ADA5',
    fontSize: 10,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  followBtnActive: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderColor: 'rgba(0,0,0,0.1)',
  },
  followBtnText: {
    color: '#00ADA5',
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  followBtnTextActive: {
    color: '#71717a',
  },
  topicTag: {
    fontSize: 10,
    fontFamily: 'monospace',
    marginTop: 2,
  },
  contentContainer: {
    marginVertical: 4,
  },
  contentQuote: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 23,
    marginBottom: 14,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 14,
    marginTop: 4,
  },
  reactionGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  reactBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  reactBtnActive: {
    backgroundColor: '#00ADA5',
    borderColor: '#00ADA5',
  },
  reactBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  reactBtnTextActive: {
    color: '#ffffff',
  },
  cardActionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chatIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  challengeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  challengeBtnText: {
    color: '#ef4444',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  debateTitle: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 24,
    marginBottom: 14,
  },
  voteBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  voteBarFill: {
    height: '100%',
  },
  sidesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  sideOptionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sideOptionRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  sideName: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  sidePercentA: {
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  sidePercentB: {
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  debateFooter: {
    borderTopWidth: 1,
    paddingTop: 10,
    marginTop: 6,
  },
  debateFooterStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  debateFooterText: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  fabBtn: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 28,
    shadowColor: '#00ADA5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  fabText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
});
