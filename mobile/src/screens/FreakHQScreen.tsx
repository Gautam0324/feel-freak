import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Image,
} from 'react-native';
import { Flame, Swords, MessageSquare, Plus, CheckCircle2 } from 'lucide-react-native';
import { api } from '../api';
import { Debate, HotTake, Question, Community, User } from '../types';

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
  const [filter, setFilter] = useState<'ALL' | 'HOT_TAKES' | 'DEBATES' | 'POLLS'>('ALL');
  const [debates, setDebates] = useState<Debate[]>([]);
  const [hotTakes, setHotTakes] = useState<HotTake[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [refreshing, setRefreshing] = useState(false);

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
    try {
      const res = await api.reactHotTake(takeId, reaction);
      setHotTakes(prev => prev.map(t => t.id === takeId ? res.hotTake : t));
    } catch (e) {
      console.error(e);
    }
  };

  const handleVoteDebate = async (debateId: string, side: 'A' | 'B') => {
    try {
      const res = await api.voteDebate(debateId, side);
      setDebates(prev => prev.map(d => d.id === debateId ? res.debate : d));
    } catch (e) {
      console.error(e);
    }
  };

  const handleChallengeHost = async (hostUsername: string, topic: string) => {
    try {
      await api.createBattle({
        opponentUsername: hostUsername,
        topic,
        userStance: 'CON',
        opponentStance: 'PRO',
      });
      navigation.navigate('Battles');
    } catch (e) {
      console.error(e);
    }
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

  return (
    <View style={styles.container}>
      {/* Feed Filters */}
      <View style={styles.filterBar}>
        {(['ALL', 'HOT_TAKES', 'DEBATES', 'POLLS'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setFilter(tab)}
            style={[styles.filterChip, filter === tab && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === tab && styles.filterTextActive]}>
              {tab.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => `${item.feedType}_${item.id}`}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadFeed} tintColor="#f59e0b" />}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          if (item.feedType === 'HOT_TAKE') {
            const take = item as HotTake & { feedType: string };
            const isAuthor = take.authorId === currentUser?.id || take.authorUsername === currentUser?.username;

            const isFollowing = currentUser?.followingUserIds?.includes(take.authorId);

            return (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.authorRow}>
                    <View style={styles.typeBadge}>
                      <Flame size={10} color="#f97316" />
                      <Text style={styles.typeText}>HOT TAKE</Text>
                    </View>
                    <Text style={styles.authorName}>@{take.authorUsername}</Text>
                    <Text style={styles.levelTag}>LVL {take.authorLevel}</Text>

                    {!isAuthor && onFollowToggle && (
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
                  </View>
                  <Text style={styles.topicTag}>#{take.topic}</Text>
                </View>

                <Text style={styles.contentQuote}>"{take.content}"</Text>

                <View style={styles.actionsRow}>
                  <View style={styles.reactionGroup}>
                    <TouchableOpacity
                      onPress={() => handleReactHotTake(take.id, 'AGREE')}
                      style={[styles.reactBtn, take.userReaction === 'AGREE' && styles.reactBtnActive]}
                    >
                      <Text style={[styles.reactBtnText, take.userReaction === 'AGREE' && styles.reactBtnTextActive]}>
                        🔥 {take.reactions.agree}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleReactHotTake(take.id, 'MAYBE')}
                      style={[styles.reactBtn, take.userReaction === 'MAYBE' && styles.reactBtnActive]}
                    >
                      <Text style={[styles.reactBtnText, take.userReaction === 'MAYBE' && styles.reactBtnTextActive]}>
                        🤔 {take.reactions.maybe}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleReactHotTake(take.id, 'DISAGREE')}
                      style={[styles.reactBtn, take.userReaction === 'DISAGREE' && styles.reactBtnActive]}
                    >
                      <Text style={[styles.reactBtnText, take.userReaction === 'DISAGREE' && styles.reactBtnTextActive]}>
                        💀 {take.reactions.disagree}
                      </Text>
                    </TouchableOpacity>
                  </View>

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
            );
          }

          if (item.feedType === 'DEBATE') {
            const debate = item as Debate & { feedType: string };
            const total = debate.votesA + debate.votesB || 1;
            const pctA = Math.round((debate.votesA / total) * 100);

            return (
              <TouchableOpacity
                onPress={() => navigation.navigate('DebateDetail', { debateId: debate.id })}
                style={styles.card}
                activeOpacity={0.9}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.authorRow}>
                    <View style={[styles.typeBadge, { backgroundColor: 'rgba(59, 130, 246, 0.15)', borderColor: 'rgba(59, 130, 246, 0.3)' }]}>
                      <Swords size={10} color="#60a5fa" />
                      <Text style={[styles.typeText, { color: '#60a5fa' }]}>DEBATE</Text>
                    </View>
                    <Text style={styles.authorName}>@{debate.authorUsername}</Text>
                  </View>
                  <Text style={styles.topicTag}>#{debate.category}</Text>
                </View>

                <Text style={styles.debateTitle}>{debate.title}</Text>

                {/* Vote Progress Bar */}
                <View style={styles.voteBarBg}>
                  <View style={[styles.voteBarFill, { width: `${pctA}%` }]} />
                </View>
                <View style={styles.sidesRow}>
                  <Text style={styles.sideText}>{debate.sideA} ({pctA}%)</Text>
                  <Text style={styles.sideText}>{debate.sideB} ({100 - pctA}%)</Text>
                </View>
              </TouchableOpacity>
            );
          }

          return null;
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
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1f1f1f',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#171717',
    borderWidth: 1,
    borderColor: '#262626',
  },
  filterChipActive: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: '#f59e0b',
  },
  filterText: {
    color: '#737373',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  filterTextActive: {
    color: '#f59e0b',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#121212',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262626',
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(249, 115, 22, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(249, 115, 22, 0.3)',
  },
  typeText: {
    color: '#f97316',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  authorName: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  levelTag: {
    color: '#f59e0b',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  followBtn: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    marginLeft: 4,
  },
  followBtnActive: {
    backgroundColor: '#1f1f1f',
    borderColor: '#333333',
  },
  followBtnText: {
    color: '#f59e0b',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  followBtnTextActive: {
    color: '#737373',
  },
  topicTag: {
    color: '#737373',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  contentQuote: {
    color: '#e5e5e5',
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
    marginBottom: 14,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#1f1f1f',
    paddingTop: 12,
  },
  reactionGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  reactBtn: {
    backgroundColor: '#1c1c1c',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#262626',
  },
  reactBtnActive: {
    backgroundColor: '#f59e0b',
    borderColor: '#f59e0b',
  },
  reactBtnText: {
    color: '#a3a3a3',
    fontSize: 11,
    fontWeight: 'bold',
  },
  reactBtnTextActive: {
    color: '#000000',
  },
  challengeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  challengeBtnText: {
    color: '#f87171',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  debateTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  voteBarBg: {
    height: 6,
    backgroundColor: '#262626',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  voteBarFill: {
    height: '100%',
    backgroundColor: '#f59e0b',
  },
  sidesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sideText: {
    color: '#a3a3a3',
    fontSize: 10,
    fontFamily: 'monospace',
  },
});
