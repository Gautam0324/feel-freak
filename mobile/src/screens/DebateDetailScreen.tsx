import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { Swords, ArrowLeft, ThumbsUp, Send } from 'lucide-react-native';
import { api } from '../api';
import { Debate, User } from '../types';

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
    try {
      const res = await api.voteDebate(debateId, side);
      setDebate(res.debate);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmitArgument = async () => {
    if (!argumentText.trim()) return;
    try {
      await api.addArgument(debateId, argumentText, stance);
      setArgumentText('');
      loadDebate();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpvote = async (argId: string) => {
    try {
      await api.upvoteArgument(debateId, argId);
      loadDebate();
    } catch (e) {
      console.error(e);
    }
  };

  if (!debate) return null;

  const total = debate.votesA + debate.votesB || 1;
  const pctA = Math.round((debate.votesA / total) * 100);

  const allArgs = [
    ...(debate.argumentsA || []),
    ...(debate.argumentsB || []),
  ].sort((a, b) => b.upvotes - a.upvotes);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.topNav}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={18} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.topNavTitle}>DEBATE ARENA</Text>
      </View>

      <FlatList
        data={allArgs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.headerCard}>
            <Text style={styles.category}>#{debate.category}</Text>
            <Text style={styles.title}>{debate.title}</Text>
            <Text style={styles.description}>{debate.description}</Text>

            {/* Voting Bar */}
            <View style={styles.votingRow}>
              <TouchableOpacity
                onPress={() => handleVote('A')}
                style={[styles.sideBtn, debate.userVote === 'A' && styles.sideBtnActive]}
              >
                <Text style={styles.sideBtnText}>{debate.sideA}</Text>
                <Text style={styles.sideBtnPct}>{pctA}%</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleVote('B')}
                style={[styles.sideBtn, debate.userVote === 'B' && styles.sideBtnActive]}
              >
                <Text style={styles.sideBtnText}>{debate.sideB}</Text>
                <Text style={styles.sideBtnPct}>{100 - pctA}%</Text>
              </TouchableOpacity>
            </View>

            {/* Post Argument Section */}
            <View style={styles.postArgContainer}>
              <View style={styles.stanceToggle}>
                <TouchableOpacity
                  onPress={() => setStance('A')}
                  style={[styles.stanceBtn, stance === 'A' && styles.stanceBtnActive]}
                >
                  <Text style={[styles.stanceText, stance === 'A' && styles.stanceTextActive]}>
                    Defend {debate.sideA}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setStance('B')}
                  style={[styles.stanceBtn, stance === 'B' && styles.stanceBtnActive]}
                >
                  <Text style={[styles.stanceText, stance === 'B' && styles.stanceTextActive]}>
                    Defend {debate.sideB}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.inputRow}>
                <TextInput
                  value={argumentText}
                  onChangeText={setArgumentText}
                  style={styles.input}
                  placeholder="Drop a steelmanned argument (+25 FP)..."
                  placeholderTextColor="#525252"
                />
                <TouchableOpacity onPress={handleSubmitArgument} style={styles.sendBtn}>
                  <Send size={14} color="#000000" />
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.argumentsHeader}>Steelmanned Arguments ({allArgs.length})</Text>
          </View>
        }
        renderItem={({ item: arg }) => (
          <View style={styles.argCard}>
            <View style={styles.argHeader}>
              <Text style={styles.argAuthor}>@{arg.authorUsername}</Text>
              <View style={styles.stancePill}>
                <Text style={styles.stancePillText}>{arg.side === 'A' ? debate.sideA : debate.sideB}</Text>
              </View>
            </View>
            <Text style={styles.argContent}>{arg.content}</Text>
            <TouchableOpacity onPress={() => handleUpvote(arg.id)} style={styles.upvoteBtn}>
              <ThumbsUp size={12} color="#f59e0b" />
              <Text style={styles.upvoteText}>Upvote ({arg.upvotes})</Text>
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
    backgroundColor: '#050505',
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1f1f1f',
    gap: 12,
  },
  backBtn: {
    padding: 6,
  },
  topNavTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  content: {
    padding: 16,
  },
  headerCard: {
    backgroundColor: '#121212',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262626',
    marginBottom: 16,
  },
  category: {
    color: '#f59e0b',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  title: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    color: '#a3a3a3',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  votingRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  sideBtn: {
    flex: 1,
    backgroundColor: '#171717',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#262626',
  },
  sideBtnActive: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: '#f59e0b',
  },
  sideBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  sideBtnPct: {
    color: '#f59e0b',
    fontSize: 13,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  postArgContainer: {
    borderTopWidth: 1,
    borderTopColor: '#1f1f1f',
    paddingTop: 14,
    marginBottom: 12,
  },
  stanceToggle: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  stanceBtn: {
    flex: 1,
    backgroundColor: '#171717',
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  stanceBtnActive: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderWidth: 1,
    borderColor: '#f59e0b',
  },
  stanceText: {
    color: '#737373',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  stanceTextActive: {
    color: '#f59e0b',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333333',
    color: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
  },
  sendBtn: {
    backgroundColor: '#f59e0b',
    borderRadius: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  argumentsHeader: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
    fontFamily: 'monospace',
    borderTopWidth: 1,
    borderTopColor: '#1f1f1f',
    paddingTop: 12,
  },
  argCard: {
    backgroundColor: '#121212',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#262626',
    marginBottom: 10,
  },
  argHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  argAuthor: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stancePill: {
    backgroundColor: '#1c1c1c',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  stancePillText: {
    color: '#f59e0b',
    fontSize: 9,
    fontFamily: 'monospace',
  },
  argContent: {
    color: '#d4d4d4',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
  },
  upvoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  upvoteText: {
    color: '#f59e0b',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
});
