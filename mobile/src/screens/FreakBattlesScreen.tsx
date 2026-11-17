import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Swords, Plus, ShieldCheck, Flame, Trophy, X } from 'lucide-react-native';
import { api } from '../api';
import { FreakBattle, User } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAuthModal } from '../context/AuthModalContext';
import { useToast } from '../context/ToastContext';

interface FreakBattlesScreenProps {
  navigation: any;
  currentUser: User | null;
}

export const FreakBattlesScreen: React.FC<FreakBattlesScreenProps> = ({
  currentUser,
}) => {
  const { theme } = useTheme();
  const { requireAuth, setCurrentUser } = useAuthModal();
  const { showFpToast } = useToast();
  const [battles, setBattles] = useState<FreakBattle[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [actingId, setActingId] = useState<string | null>(null);

  // Host Battle Modal State
  const [showHostModal, setShowHostModal] = useState(false);
  const [opponentUsername, setOpponentUsername] = useState('');
  const [topic, setTopic] = useState('');
  const [userStance, setUserStance] = useState('PRO');
  const [opponentStance, setOpponentStance] = useState('CON');
  const [creating, setCreating] = useState(false);

  const loadBattles = async () => {
    try {
      setRefreshing(true);
      const data = await api.getBattles();
      setBattles(data);
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadBattles();
  }, []);

  const handleHostBattle = async () => {
    if (!opponentUsername.trim() || !topic.trim()) {
      Alert.alert('Required', 'Please enter opponent username and debate topic');
      return;
    }

    try {
      setCreating(true);
      const newBattle = await api.createBattle({
        opponentUsername: opponentUsername.trim().toLowerCase().replace('@', ''),
        topic: topic.trim(),
        userStance,
        opponentStance,
      });
      setBattles(prev => [newBattle, ...prev]);
      setShowHostModal(false);
      setOpponentUsername('');
      setTopic('');
      Alert.alert('Challenge Sent! ⚔️', `@${opponentUsername} has been notified.`);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to create battle');
    } finally {
      setCreating(false);
    }
  };

  const handleVote = async (battleId: string, side: 'A' | 'B') => {
    requireAuth(async () => {
      try {
        const res = await api.voteBattle(battleId, side);
        setBattles(prev => prev.map(b => b.id === battleId ? res.battle : b));
        const fp = res.xpResult?.fpAwarded || 10;
        showFpToast(`Arena Vote Cast: Side ${side}`, 'Freak Battle Stance Counted', fp);
        if (currentUser && res.xpResult?.newTotalFp) {
          setCurrentUser({ ...currentUser, fp: res.xpResult.newTotalFp });
        }
      } catch (e: any) {
        console.error(e);
        Alert.alert('Vote Failed', e.message || 'Unable to record battle vote');
      }
    });
  };

  const handleRespond = async (battleId: string, action: 'ACCEPT' | 'REJECT') => {
    requireAuth(async () => {
      try {
        setActingId(battleId);
        const res = await api.respondToBattleChallenge(battleId, action);
        setBattles(prev => prev.map(b => b.id === battleId ? res.battle : b));
        if (action === 'ACCEPT') {
          showFpToast('⚔️ 1v1 Battle Accepted!', 'Arena Combatant Bonus', 50);
          if (currentUser && res.xpResult?.newTotalFp) {
            setCurrentUser({ ...currentUser, fp: res.xpResult.newTotalFp });
          }
        } else {
          showFpToast('Challenge Declined', 'Battle invitation dismissed');
        }
      } catch (e: any) {
        console.error(e);
        Alert.alert('Action Failed', e.message || 'Unable to respond to challenge');
      } finally {
        setActingId(null);
      }
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bgPrimary }]}>
      <FlatList
        data={battles}
        keyExtractor={(b) => b.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadBattles} tintColor={theme.primary} />}
        contentContainerStyle={styles.listContent}
        renderItem={({ item: b }) => {
          const totalVotes = (b.userA?.votes || 0) + (b.userB?.votes || 0) || 1;
          const pctA = Math.round(((b.userA?.votes || 0) / totalVotes) * 100);
          const isChallengedHost = b.userB?.userId === currentUser?.id || b.userB?.username === currentUser?.username;

          return (
            <View style={[styles.card, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
              {/* Matchup Announcement Header */}
              <View style={styles.matchupBanner}>
                <View style={styles.vsRow}>
                  <Text style={styles.combatantA}>@{b.userA?.username || 'Challenger'}</Text>
                  <View style={styles.vsBadge}>
                    <Text style={styles.vsText}>VS</Text>
                  </View>
                  <Text style={[styles.combatantB, { color: theme.textPrimary }]}>@{b.userB?.username || 'Host'}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: theme.pillBg, borderColor: theme.border }]}>
                  <Text style={[styles.statusText, { color: theme.textMuted }]}>{b.status}</Text>
                </View>
              </View>

              <Text style={[styles.topic, { color: theme.textPrimary }]}>"{b.topic}"</Text>

              {/* Host Accept / Reject Bar if PENDING */}
              {isChallengedHost && b.status === 'PENDING' && (
                <View style={styles.respondContainer}>
                  <Text style={styles.challengeAlert}>⚔️ You were challenged to this 1v1 battle!</Text>
                  <View style={styles.respondButtons}>
                    <TouchableOpacity
                      disabled={actingId === b.id}
                      onPress={() => handleRespond(b.id, 'ACCEPT')}
                      style={styles.acceptBtn}
                    >
                      <Text style={styles.acceptBtnText}>✓ Accept Challenge</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={actingId === b.id}
                      onPress={() => handleRespond(b.id, 'REJECT')}
                      style={styles.rejectBtn}
                    >
                      <Text style={styles.rejectBtnText}>✕ Decline</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Voting Arena */}
              <View style={styles.votingSection}>
                <TouchableOpacity
                  onPress={() => handleVote(b.id, 'A')}
                  activeOpacity={0.75}
                  style={[
                    styles.voteButton,
                    { backgroundColor: theme.surfaceHover, borderColor: theme.border },
                    b.userVote === 'A' && styles.voteButtonActive,
                  ]}
                >
                  <Text style={[styles.voteSideText, { color: theme.textPrimary }]} numberOfLines={2}>
                    {b.userA?.stance || 'PRO'}
                  </Text>
                  <View style={styles.pctBadge}>
                    <Text style={styles.voteCountText}>{pctA}%</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleVote(b.id, 'B')}
                  activeOpacity={0.75}
                  style={[
                    styles.voteButton,
                    { backgroundColor: theme.surfaceHover, borderColor: theme.border },
                    b.userVote === 'B' && styles.voteButtonActive,
                  ]}
                >
                  <Text style={[styles.voteSideText, { color: theme.textPrimary }]} numberOfLines={2}>
                    {b.userB?.stance || 'CON'}
                  </Text>
                  <View style={styles.pctBadge}>
                    <Text style={styles.voteCountText}>{100 - pctA}%</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {/* Floating (+) Host Battle Action Button */}
      <TouchableOpacity
        onPress={() => requireAuth(() => setShowHostModal(true))}
        style={[styles.fab, { backgroundColor: '#f59e0b' }]}
        activeOpacity={0.85}
      >
        <Swords size={20} color="#000000" />
        <Text style={styles.fabText}>HOST BATTLE</Text>
      </TouchableOpacity>

      {/* Host 1v1 Battle Modal */}
      <Modal
        visible={showHostModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowHostModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Swords size={18} color="#ef4444" />
                <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>HOST 1v1 BATTLE</Text>
              </View>
              <TouchableOpacity onPress={() => setShowHostModal(false)} style={styles.closeBtn}>
                <X size={18} color={theme.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>OPPONENT @USERNAME</Text>
            <TextInput
              value={opponentUsername}
              onChangeText={setOpponentUsername}
              placeholder="e.g. username or opponent handle"
              placeholderTextColor={theme.textMuted}
              autoCapitalize="none"
              style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary }]}
            />

            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>DEBATE TOPIC</Text>
            <TextInput
              value={topic}
              onChangeText={setTopic}
              placeholder="e.g. Is AGI possible with LLMs alone?"
              placeholderTextColor={theme.textMuted}
              multiline
              style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary, height: 60 }]}
            />

            <View style={styles.stanceRow}>
              <View style={styles.stanceCol}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>YOUR STANCE</Text>
                <TextInput
                  value={userStance}
                  onChangeText={setUserStance}
                  style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary }]}
                  placeholder="PRO"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
              <View style={styles.stanceCol}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>THEIR STANCE</Text>
                <TextInput
                  value={opponentStance}
                  onChangeText={setOpponentStance}
                  style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary }]}
                  placeholder="CON"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            </View>

            <TouchableOpacity
              onPress={handleHostBattle}
              disabled={creating}
              style={styles.hostSubmitBtn}
              activeOpacity={0.8}
            >
              {creating ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <>
                  <Swords size={16} color="#000000" />
                  <Text style={styles.hostSubmitBtnText}>CHALLENGE TO 1v1</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 90,
  },
  card: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  matchupBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  vsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  combatantA: {
    color: '#d97706',
    fontWeight: '800',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  vsBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  vsText: {
    color: '#ef4444',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  combatantB: {
    fontWeight: '800',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  topic: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
    lineHeight: 24,
  },
  respondContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    marginBottom: 14,
  },
  challengeAlert: {
    color: '#ef4444',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 10,
    fontFamily: 'monospace',
  },
  respondButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  acceptBtn: {
    flex: 1,
    backgroundColor: '#10b981',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  acceptBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  rejectBtnText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  votingSection: {
    flexDirection: 'row',
    gap: 12,
  },
  voteButton: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    minHeight: 90,
    justifyContent: 'space-between',
  },
  voteButtonActive: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderColor: '#f59e0b',
  },
  voteSideText: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
    marginBottom: 8,
  },
  pctBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  voteCountText: {
    color: '#b45309',
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    backgroundColor: '#f59e0b',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 30,
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  closeBtn: {
    padding: 4,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 4,
    marginTop: 6,
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  stanceRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  stanceCol: {
    flex: 1,
  },
  hostSubmitBtn: {
    backgroundColor: '#ef4444',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
  },
  hostSubmitBtnText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
});
