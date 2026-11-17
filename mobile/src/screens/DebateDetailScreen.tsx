import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, Alert } from 'react-native';
import { Swords, ArrowLeft, ThumbsUp, Send } from 'lucide-react-native';
import { api } from '../api';
import { Debate, User } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAuthModal } from '../context/AuthModalContext';
import { useToast } from '../context/ToastContext';

interface DebateDetailScreenProps {
  route: any;
  navigation: any;
  currentUser: User | null;
}

export const DebateDetailScreen: React.FC<DebateDetailScreenProps> = ({
  route,
  navigation,
  currentUser,
}) => {
  const { theme } = useTheme();
  const { requireAuth, setCurrentUser } = useAuthModal();
  const { showFpToast } = useToast();
  const { debateId } = route.params;
  const [debate, setDebate] = useState<Debate | null>(null);
  const [argumentText, setArgumentText] = useState('');
  const [stance, setStance] = useState<'A' | 'B'>('A');

  const loadDebate = async () => {
    try {
      const res = await api.getDebateById(debateId);
      setDebate(res.debate);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadDebate();
  }, [debateId]);

  const handleVote = async (side: 'A' | 'B') => {
    requireAuth(async () => {
      try {
        const res = await api.voteDebate(debateId, side);
        setDebate(res.debate);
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

  const handleSubmitArgument = async () => {
    if (!argumentText.trim()) return;
    requireAuth(async () => {
      try {
        const res = await api.addArgument(debateId, argumentText, stance);
        setArgumentText('');
        loadDebate();
        const fp = res.xpResult?.fpAwarded || 25;
        showFpToast('Argument Published!', `Defending Side ${stance}`, fp);
        if (currentUser && res.xpResult?.newTotalFp) {
          setCurrentUser({ ...currentUser, fp: res.xpResult.newTotalFp });
        }
      } catch (e: any) {
        console.error(e);
        Alert.alert('Submission Failed', e.message || 'Unable to submit argument');
      }
    });
  };

  const handleUpvote = async (argId: string) => {
    requireAuth(async () => {
      try {
        const res = await api.upvoteArgument(debateId, argId);
        loadDebate();
        const fp = res.xpAwarded || 5;
        showFpToast('Argument Upvoted!', 'Reputation Contributed', fp);
      } catch (e: any) {
        console.error(e);
        Alert.alert('Upvote Failed', e.message || 'Unable to upvote argument');
      }
    });
  };

  if (!debate) return null;

  const total = debate.votesA + debate.votesB || 1;
  const pctA = Math.round((debate.votesA / total) * 100);

  const allArgs = [
    ...(debate.argumentsA || []),
    ...(debate.argumentsB || []),
  ].sort((a, b) => b.upvotes - a.upvotes);

  return (
    <View style={[styles.container, { backgroundColor: theme.bgPrimary }]}>
      {/* Header */}
      <View style={[styles.topNav, { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { backgroundColor: theme.pillBg }]}>
          <ArrowLeft size={18} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.topNavTitle, { color: theme.textPrimary }]}>DEBATE ARENA</Text>
      </View>

      <FlatList
        data={allArgs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={[styles.headerCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
            <Text style={[styles.category, { color: theme.primary }]}>#{debate.category}</Text>
            <Text style={[styles.title, { color: theme.textPrimary }]}>{debate.title}</Text>
            <Text style={[styles.description, { color: theme.textSecondary }]}>{debate.description}</Text>

            {/* Voting Cards (Spacious Clean Layout) */}
            <View style={styles.votingRow}>
              <TouchableOpacity
                onPress={() => handleVote('A')}
                style={[
                  styles.sideBtn,
                  { backgroundColor: theme.surfaceHover, borderColor: theme.border },
                  debate.userVote === 'A' && styles.sideBtnActive,
                ]}
                activeOpacity={0.8}
              >
                <View style={styles.sideBtnTop}>
                  <Text style={[styles.sideLabel, debate.userVote === 'A' && styles.sideLabelActive]}>
                    SIDE A
                  </Text>
                  <Text style={[styles.sideBtnPct, debate.userVote === 'A' && styles.sideBtnPctActive]}>
                    {pctA}%
                  </Text>
                </View>
                <Text style={[styles.sideBtnText, { color: theme.textPrimary }]} numberOfLines={2}>
                  {debate.sideA}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleVote('B')}
                style={[
                  styles.sideBtn,
                  { backgroundColor: theme.surfaceHover, borderColor: theme.border },
                  debate.userVote === 'B' && styles.sideBtnActive,
                ]}
                activeOpacity={0.8}
              >
                <View style={styles.sideBtnTop}>
                  <Text style={[styles.sideLabel, debate.userVote === 'B' && styles.sideLabelActive]}>
                    SIDE B
                  </Text>
                  <Text style={[styles.sideBtnPct, debate.userVote === 'B' && styles.sideBtnPctActive]}>
                    {100 - pctA}%
                  </Text>
                </View>
                <Text style={[styles.sideBtnText, { color: theme.textPrimary }]} numberOfLines={2}>
                  {debate.sideB}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Post Argument Section */}
            <View style={[styles.postArgContainer, { borderTopColor: theme.borderSubtle }]}>
              <Text style={[styles.subHeading, { color: theme.textMuted }]}>CHOOSE YOUR SIDE TO DEFEND</Text>
              <View style={styles.stanceToggle}>
                <TouchableOpacity
                  onPress={() => setStance('A')}
                  style={[
                    styles.stanceBtn,
                    { backgroundColor: theme.surfaceHover, borderColor: theme.border },
                    stance === 'A' && styles.stanceBtnActive,
                  ]}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.stanceText, stance === 'A' && styles.stanceTextActive]} numberOfLines={1}>
                    Defend {debate.sideA}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setStance('B')}
                  style={[
                    styles.stanceBtn,
                    { backgroundColor: theme.surfaceHover, borderColor: theme.border },
                    stance === 'B' && styles.stanceBtnActive,
                  ]}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.stanceText, stance === 'B' && styles.stanceTextActive]} numberOfLines={1}>
                    Defend {debate.sideB}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.inputRow}>
                <TextInput
                  value={argumentText}
                  onChangeText={setArgumentText}
                  style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary }]}
                  placeholder="Drop a steelmanned argument (+25 FP)..."
                  placeholderTextColor={theme.textMuted}
                />
                <TouchableOpacity onPress={handleSubmitArgument} style={[styles.sendBtn, { backgroundColor: theme.primary }]} activeOpacity={0.8}>
                  <Send size={15} color="#ffffff" />
                </TouchableOpacity>
              </View>
            </View>

            <Text style={[styles.argumentsHeader, { color: theme.textPrimary, borderTopColor: theme.borderSubtle }]}>
              Steelmanned Arguments ({allArgs.length})
            </Text>
          </View>
        }
        renderItem={({ item: arg }) => (
          <View style={[styles.argCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
            <View style={styles.argHeader}>
              <Text style={[styles.argAuthor, { color: theme.textPrimary }]}>@{arg.authorUsername}</Text>
              <View style={[styles.stancePill, { backgroundColor: theme.pillBg, borderColor: theme.borderSubtle }]}>
                <Text style={[styles.stancePillText, { color: theme.primary }]}>{arg.side === 'A' ? debate.sideA : debate.sideB}</Text>
              </View>
            </View>
            <Text style={[styles.argContent, { color: theme.textSecondary }]}>{arg.content}</Text>
            <TouchableOpacity onPress={() => handleUpvote(arg.id)} style={styles.upvoteBtn}>
              <ThumbsUp size={12} color={theme.primary} />
              <Text style={[styles.upvoteText, { color: theme.primary }]}>Upvote ({arg.upvotes})</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050508',
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1f1f28',
    backgroundColor: '#09090b',
    gap: 12,
  },
  backBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#18181f',
  },
  topNavTitle: {
    color: '#fafafa',
    fontSize: 14,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 1.5,
  },
  content: {
    padding: 16,
  },
  headerCard: {
    backgroundColor: '#0e0e12',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1f1f28',
    marginBottom: 16,
  },
  category: {
    color: '#00ADA5',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 6,
  },
  title: {
    color: '#fafafa',
    fontSize: 17,
    fontWeight: 'bold',
    lineHeight: 24,
    marginBottom: 8,
  },
  description: {
    color: '#a1a1aa',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 18,
  },
  votingRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  sideBtn: {
    flex: 1,
    backgroundColor: '#121216',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1f1f28',
    minHeight: 100,
    justifyContent: 'space-between',
  },
  sideBtnActive: {
    backgroundColor: 'rgba(0, 173, 165, 0.12)',
    borderColor: '#00ADA5',
  },
  sideBtnTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sideLabel: {
    color: '#71717a',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  sideLabelActive: {
    color: '#00ADA5',
  },
  sideBtnPct: {
    color: '#71717a',
    fontSize: 15,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  sideBtnPctActive: {
    color: '#00ADA5',
  },
  sideBtnText: {
    color: '#e4e4e7',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  postArgContainer: {
    borderTopWidth: 1,
    borderTopColor: '#171720',
    paddingTop: 16,
    marginBottom: 14,
  },
  subHeading: {
    color: '#71717a',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 1,
    marginBottom: 10,
  },
  stanceToggle: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  stanceBtn: {
    flex: 1,
    backgroundColor: '#121216',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1f1f28',
  },
  stanceBtnActive: {
    backgroundColor: 'rgba(0, 173, 165, 0.15)',
    borderColor: '#00ADA5',
  },
  stanceText: {
    color: '#71717a',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  stanceTextActive: {
    color: '#00ADA5',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#09090c',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#27272a',
    color: '#fafafa',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  sendBtn: {
    backgroundColor: '#00ADA5',
    borderRadius: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  argumentsHeader: {
    color: '#fafafa',
    fontSize: 13,
    fontWeight: '900',
    fontFamily: 'monospace',
    borderTopWidth: 1,
    borderTopColor: '#171720',
    paddingTop: 14,
  },
  argCard: {
    backgroundColor: '#0e0e12',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1f1f28',
    marginBottom: 10,
  },
  argHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  argAuthor: {
    color: '#fafafa',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stancePill: {
    backgroundColor: '#18181f',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2e2e3d',
  },
  stancePillText: {
    color: '#00ADA5',
    fontSize: 9,
    fontFamily: 'monospace',
  },
  argContent: {
    color: '#d4d4d8',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 8,
  },
  upvoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
  },
  upvoteText: {
    color: '#00ADA5',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
});
