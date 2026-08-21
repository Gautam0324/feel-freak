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

interface FreakBattlesScreenProps {
  navigation: any;
  currentUser: User | null;
}

export const FreakBattlesScreen: React.FC<FreakBattlesScreenProps> = ({
  currentUser,
}) => {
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
    try {
      const res = await api.voteBattle(battleId, side);
      setBattles(prev => prev.map(b => b.id === battleId ? res.battle : b));
    } catch (e) {
      console.error(e);
    }
  };

  const handleRespond = async (battleId: string, action: 'ACCEPT' | 'REJECT') => {
    try {
      setActingId(battleId);
      const res = await api.respondToBattleChallenge(battleId, action);
      setBattles(prev => prev.map(b => b.id === battleId ? res.battle : b));
    } catch (e) {
      console.error(e);
    } finally {
      setActingId(null);
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={battles}
        keyExtractor={(b) => b.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadBattles} tintColor="#ef4444" />}
        contentContainerStyle={styles.listContent}
        renderItem={({ item: b }) => {
          const totalVotes = (b.userA?.votes || 0) + (b.userB?.votes || 0) || 1;
          const pctA = Math.round(((b.userA?.votes || 0) / totalVotes) * 100);
          const isChallengedHost = b.userB?.userId === currentUser?.id || b.userB?.username === currentUser?.username;

          return (
            <View style={styles.card}>
              {/* Matchup Announcement Header */}
              <View style={styles.matchupBanner}>
                <View style={styles.vsRow}>
                  <Text style={styles.combatantA}>@{b.userA?.username || 'Challenger'}</Text>
                  <View style={styles.vsBadge}>
                    <Text style={styles.vsText}>VS</Text>
                  </View>
                  <Text style={styles.combatantB}>@{b.userB?.username || 'Host'}</Text>
                </View>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{b.status}</Text>
                </View>
              </View>

              <Text style={styles.topic}>"{b.topic}"</Text>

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
                  style={[styles.voteButton, b.userVote === 'A' && styles.voteButtonActive]}
                >
                  <Text style={styles.voteSideText}>{b.userA?.stance || 'PRO'}</Text>
                  <Text style={styles.voteCountText}>{pctA}%</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleVote(b.id, 'B')}
                  style={[styles.voteButton, b.userVote === 'B' && styles.voteButtonActive]}
                >
                  <Text style={styles.voteSideText}>{b.userB?.stance || 'CON'}</Text>
                  <Text style={styles.voteCountText}>{100 - pctA}%</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {/* Floating (+) Host Battle Action Button */}
      <TouchableOpacity
        onPress={() => setShowHostModal(true)}
        style={styles.fab}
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
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Swords size={18} color="#ef4444" />
                <Text style={styles.modalTitle}>HOST 1v1 BATTLE</Text>
              </View>
              <TouchableOpacity onPress={() => setShowHostModal(false)} style={styles.closeBtn}>
                <X size={18} color="#737373" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>OPPONENT @USERNAME</Text>
            <TextInput
              value={opponentUsername}
              onChangeText={setOpponentUsername}
              placeholder="e.g. akash, elena, or rival"
              placeholderTextColor="#525252"
              autoCapitalize="none"
              style={styles.input}
            />

            <Text style={styles.inputLabel}>DEBATE TOPIC</Text>
            <TextInput
              value={topic}
              onChangeText={setTopic}
              placeholder="e.g. Is AGI possible with LLMs alone?"
              placeholderTextColor="#525252"
              multiline
              style={[styles.input, { height: 60 }]}
            />

            <View style={styles.stanceRow}>
              <View style={styles.stanceCol}>
                <Text style={styles.inputLabel}>YOUR STANCE</Text>
                <TextInput
                  value={userStance}
                  onChangeText={setUserStance}
                  style={styles.input}
                  placeholder="PRO"
                  placeholderTextColor="#525252"
                />
              </View>
              <View style={styles.stanceCol}>
                <Text style={styles.inputLabel}>THEIR STANCE</Text>
                <TextInput
                  value={opponentStance}
                  onChangeText={setOpponentStance}
                  style={styles.input}
                  placeholder="CON"
                  placeholderTextColor="#525252"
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
    backgroundColor: '#050505',
  },
  listContent: {
    padding: 16,
    gap: 14,
  },
  card: {
    backgroundColor: '#121212',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262626',
  },
  matchupBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  vsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  combatantA: {
    color: '#f59e0b',
    fontWeight: '900',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  vsBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  vsText: {
    color: '#ef4444',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  combatantB: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  statusBadge: {
    backgroundColor: '#1c1c1c',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#333333',
  },
  statusText: {
    color: '#a3a3a3',
    fontSize: 9,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  topic: {
    color: '#e5e5e5',
    fontSize: 16,
    fontWeight: 'bold',
    fontStyle: 'italic',
    marginBottom: 14,
  },
  respondContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    marginBottom: 12,
  },
  challengeAlert: {
    color: '#f87171',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 8,
    fontFamily: 'monospace',
  },
  respondButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptBtn: {
    flex: 1,
    backgroundColor: '#10b981',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptBtnText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: '#171717',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  rejectBtnText: {
    color: '#f87171',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  votingSection: {
    flexDirection: 'row',
    gap: 8,
  },
  voteButton: {
    flex: 1,
    backgroundColor: '#171717',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#262626',
  },
  voteButtonActive: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: '#f59e0b',
  },
  voteSideText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  voteCountText: {
    color: '#f59e0b',
    fontSize: 13,
    fontWeight: 'black',
    fontFamily: 'monospace',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#f59e0b',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 30,
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#121212',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#262626',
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
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  closeBtn: {
    padding: 4,
  },
  inputLabel: {
    color: '#a3a3a3',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 4,
    marginTop: 6,
  },
  input: {
    backgroundColor: '#0a0a0a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333333',
    color: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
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
