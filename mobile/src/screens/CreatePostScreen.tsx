import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import {
  ArrowLeft,
  Flame,
  Swords,
  MessageCircleQuestion,
  BarChart2,
  Sparkles,
  ArrowRight,
  Plus,
  Trash2,
  Check,
} from 'lucide-react-native';
import { api } from '../api';
import { useTheme } from '../context/ThemeContext';

export type TabType = 'HOT_TAKE' | 'DEBATE' | 'QUESTION' | 'POLL';

const PRESET_TOPICS = [
  'Technology',
  'Business',
  'Finance',
  'AI',
  'Sports',
  'Shoes',
  'Lifestyle',
  'Entertainment',
  'Reading',
  'Food & Drinks',
];

interface CreatePostScreenProps {
  navigation: any;
}

export const CreatePostScreen: React.FC<CreatePostScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const [contentType, setContentType] = useState<TabType>('HOT_TAKE');
  const [selectedTopic, setSelectedTopic] = useState('Technology');
  const [loading, setLoading] = useState(false);

  // Hot Take fields
  const [takeContent, setTakeContent] = useState('');

  // Debate fields
  const [debateTitle, setDebateTitle] = useState('');
  const [debateDesc, setDebateDesc] = useState('');
  const [sideA, setSideA] = useState('');
  const [sideB, setSideB] = useState('');

  // Question & Poll fields
  const [questionTitle, setQuestionTitle] = useState('');
  const [questionDesc, setQuestionDesc] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);

  const getRewardFp = () => {
    switch (contentType) {
      case 'DEBATE': return 25;
      case 'QUESTION': return 20;
      case 'POLL': return 15;
      case 'HOT_TAKE': return 10;
    }
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handleRemovePollOption = (idx: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== idx));
    }
  };

  const handlePublish = async () => {
    try {
      setLoading(true);

      if (contentType === 'HOT_TAKE') {
        if (!takeContent.trim()) {
          Alert.alert('Required', 'Please enter your controversial hot take.');
          return;
        }
        await api.createHotTake(takeContent.trim(), selectedTopic);
      } else if (contentType === 'DEBATE') {
        if (!debateTitle.trim()) {
          Alert.alert('Required', 'Please enter the debate topic / thesis.');
          return;
        }
        if (!sideA.trim() || !sideB.trim()) {
          Alert.alert('Required', 'Please specify both Side A and Side B clash positions.');
          return;
        }
        await api.createDebate({
          title: debateTitle.trim(),
          description: debateDesc.trim() || debateTitle.trim(),
          sideA: sideA.trim(),
          sideB: sideB.trim(),
          category: selectedTopic,
        });
      } else if (contentType === 'QUESTION' || contentType === 'POLL') {
        if (!questionTitle.trim()) {
          Alert.alert('Required', 'Please enter the title / inquiry.');
          return;
        }
        await api.createQuestion({
          title: questionTitle.trim(),
          category: selectedTopic,
        });
      }

      Alert.alert('Success 🎉', `Your ${contentType.replace('_', ' ')} has been published! (+${getRewardFp()} FP)`);
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Publish Error', e.message || 'Failed to submit post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgPrimary }]}>
      {/* Top Header */}
      <View style={[styles.topHeader, { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
          <ArrowLeft size={20} color={theme.textPrimary} />
        </TouchableOpacity>

        <View style={styles.titleWrap}>
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>CREATE ARENA POST</Text>
        </View>

        <View style={styles.rewardPill}>
          <Sparkles size={11} color="#f59e0b" />
          <Text style={styles.rewardText}>+{getRewardFp()} FP</Text>
        </View>
      </View>

      <ScrollView style={styles.bodyScroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.bodyContent}>
        {/* Type Selection Segment */}
        <Text style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>SELECT POST FORMAT</Text>
        <View style={[styles.segmentedTabs, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <TouchableOpacity
            onPress={() => setContentType('HOT_TAKE')}
            style={[styles.tabSegment, contentType === 'HOT_TAKE' && styles.tabSegmentActive]}
          >
            <Flame size={14} color={contentType === 'HOT_TAKE' ? '#ffffff' : '#f97316'} />
            <Text style={[styles.tabSegmentText, contentType === 'HOT_TAKE' && styles.tabSegmentTextActive]}>
              Hot Take
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setContentType('DEBATE')}
            style={[styles.tabSegment, contentType === 'DEBATE' && styles.tabSegmentActive]}
          >
            <Swords size={14} color={contentType === 'DEBATE' ? '#ffffff' : '#00ADA5'} />
            <Text style={[styles.tabSegmentText, contentType === 'DEBATE' && styles.tabSegmentTextActive]}>
              Debate
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setContentType('QUESTION')}
            style={[styles.tabSegment, contentType === 'QUESTION' && styles.tabSegmentActive]}
          >
            <MessageCircleQuestion size={14} color={contentType === 'QUESTION' ? '#ffffff' : '#3b82f6'} />
            <Text style={[styles.tabSegmentText, contentType === 'QUESTION' && styles.tabSegmentTextActive]}>
              Q&A
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setContentType('POLL')}
            style={[styles.tabSegment, contentType === 'POLL' && styles.tabSegmentActive]}
          >
            <BarChart2 size={14} color={contentType === 'POLL' ? '#ffffff' : '#8b5cf6'} />
            <Text style={[styles.tabSegmentText, contentType === 'POLL' && styles.tabSegmentTextActive]}>
              Poll
            </Text>
          </TouchableOpacity>
        </View>

        {/* Category Picker */}
        <Text style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>CHOOSE TOPIC CATEGORY</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topicsRow}>
          {PRESET_TOPICS.map((top) => (
            <TouchableOpacity
              key={top}
              onPress={() => setSelectedTopic(top)}
              style={[
                styles.topicChip,
                { backgroundColor: theme.surfaceCard, borderColor: theme.border },
                selectedTopic === top && styles.topicChipActive,
              ]}
              activeOpacity={0.7}
            >
              <Text style={[styles.topicChipText, selectedTopic === top && styles.topicChipTextActive]}>
                #{top}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* DYNAMIC POST FORM CARD */}
        <View style={[styles.formCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
          {/* 1. HOT TAKE FORM */}
          {contentType === 'HOT_TAKE' && (
            <View style={styles.formStack}>
              <View style={styles.bannerRow}>
                <Flame size={16} color="#f97316" />
                <Text style={styles.bannerTitle}>SPICY STATEMENT / HOT TAKE</Text>
              </View>

              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>YOUR TRUTH BOMB</Text>
              <TextInput
                value={takeContent}
                onChangeText={setTakeContent}
                placeholder="Drop a thesis so high-conviction it splits the room 50/50..."
                placeholderTextColor={theme.textMuted}
                multiline
                numberOfLines={5}
                style={[
                  styles.textAreaInput,
                  { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                ]}
              />
              <Text style={[styles.helperText, { color: theme.textMuted }]}>
                Tip: Keep it bold, concise, and unapologetic for maximum debate engagement.
              </Text>
            </View>
          )}

          {/* 2. DEBATE ARENA FORM */}
          {contentType === 'DEBATE' && (
            <View style={styles.formStack}>
              <View style={styles.bannerRow}>
                <Swords size={16} color="#00ADA5" />
                <Text style={styles.bannerTitle}>ARENA CLASH SETUP</Text>
              </View>

              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>DEBATE TITLE / MOTION</Text>
              <TextInput
                value={debateTitle}
                onChangeText={setDebateTitle}
                placeholder="e.g. Remote Work is superior to In-Office for innovation"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.singleInput,
                  { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                ]}
              />

              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>CONTEXT & EVIDENCE (OPTIONAL)</Text>
              <TextInput
                value={debateDesc}
                onChangeText={setDebateDesc}
                placeholder="Add background details, context or constraints for voters..."
                placeholderTextColor={theme.textMuted}
                multiline
                numberOfLines={3}
                style={[
                  styles.textAreaSmall,
                  { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                ]}
              />

              <View style={styles.versusContainer}>
                <View style={styles.sideCol}>
                  <Text style={[styles.sideHeaderA]}>SIDE A (PRO)</Text>
                  <TextInput
                    value={sideA}
                    onChangeText={setSideA}
                    placeholder="e.g. Remote First"
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.singleInput,
                      { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                    ]}
                  />
                </View>

                <View style={styles.vsBadge}>
                  <Text style={styles.vsText}>VS</Text>
                </View>

                <View style={styles.sideCol}>
                  <Text style={[styles.sideHeaderB]}>SIDE B (CON)</Text>
                  <TextInput
                    value={sideB}
                    onChangeText={setSideB}
                    placeholder="e.g. In-Office First"
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.singleInput,
                      { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                    ]}
                  />
                </View>
              </View>
            </View>
          )}

          {/* 3. QUESTION FORM */}
          {contentType === 'QUESTION' && (
            <View style={styles.formStack}>
              <View style={styles.bannerRow}>
                <MessageCircleQuestion size={16} color="#3b82f6" />
                <Text style={styles.bannerTitle}>COMMUNITY INQUIRY</Text>
              </View>

              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>QUESTION PROMPT</Text>
              <TextInput
                value={questionTitle}
                onChangeText={setQuestionTitle}
                placeholder="What high-stakes question would you like answered?"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.singleInput,
                  { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                ]}
              />

              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>BACKGROUND OR EXPLANATION</Text>
              <TextInput
                value={questionDesc}
                onChangeText={setQuestionDesc}
                placeholder="Provide context on why this question matters..."
                placeholderTextColor={theme.textMuted}
                multiline
                numberOfLines={4}
                style={[
                  styles.textAreaInput,
                  { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                ]}
              />
            </View>
          )}

          {/* 4. POLL FORM */}
          {contentType === 'POLL' && (
            <View style={styles.formStack}>
              <View style={styles.bannerRow}>
                <BarChart2 size={16} color="#8b5cf6" />
                <Text style={styles.bannerTitle}>COMMUNITY SENTIMENT POLL</Text>
              </View>

              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>POLL QUESTION</Text>
              <TextInput
                value={questionTitle}
                onChangeText={setQuestionTitle}
                placeholder="e.g. Will Ethereum outperform Solana in 2026?"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.singleInput,
                  { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                ]}
              />

              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>POLL OPTIONS</Text>
              {pollOptions.map((opt, idx) => (
                <View key={idx} style={styles.pollOptionRow}>
                  <TextInput
                    value={opt}
                    onChangeText={(val) => {
                      const next = [...pollOptions];
                      next[idx] = val;
                      setPollOptions(next);
                    }}
                    placeholder={`Option ${idx + 1}`}
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.singleInput,
                      { flex: 1, backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                    ]}
                  />
                  {pollOptions.length > 2 && (
                    <TouchableOpacity onPress={() => handleRemovePollOption(idx)} style={styles.deleteOptionBtn}>
                      <Trash2 size={16} color="#ef4444" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              {pollOptions.length < 5 && (
                <TouchableOpacity onPress={handleAddPollOption} style={styles.addOptionBtn} activeOpacity={0.7}>
                  <Plus size={14} color="#00ADA5" />
                  <Text style={styles.addOptionText}>Add Another Option</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Big Action Publish Button */}
        <TouchableOpacity
          onPress={handlePublish}
          disabled={loading}
          style={styles.publishBtn}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <>
              <Text style={styles.publishBtnText}>PUBLISH TO FEED (+{getRewardFp()} FP)</Text>
              <ArrowRight size={18} color="#ffffff" />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 45 : 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    padding: 6,
    borderRadius: 8,
  },
  titleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 1.5,
  },
  rewardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  rewardText: {
    color: '#d97706',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  bodyScroll: {
    flex: 1,
  },
  bodyContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  segmentedTabs: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    marginBottom: 18,
    gap: 4,
  },
  tabSegment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  tabSegmentActive: {
    backgroundColor: '#00ADA5',
  },
  tabSegmentText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#64748b',
  },
  tabSegmentTextActive: {
    color: '#ffffff',
  },
  topicsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 18,
  },
  topicChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  topicChipActive: {
    backgroundColor: 'rgba(0, 173, 165, 0.15)',
    borderColor: '#00ADA5',
  },
  topicChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  topicChipTextActive: {
    color: '#00ADA5',
    fontWeight: 'bold',
  },
  formCard: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    marginBottom: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  formStack: {
    gap: 12,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  bannerTitle: {
    color: '#00ADA5',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.8,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  singleInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  textAreaInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    minHeight: 110,
    textAlignVertical: 'top',
  },
  textAreaSmall: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    minHeight: 70,
    textAlignVertical: 'top',
  },
  helperText: {
    fontSize: 11,
    fontStyle: 'italic',
  },
  versusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  sideCol: {
    flex: 1,
    gap: 6,
  },
  sideHeaderA: {
    color: '#00ADA5',
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  sideHeaderB: {
    color: '#f97316',
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  vsBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  vsText: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  pollOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteOptionBtn: {
    padding: 8,
  },
  addOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  addOptionText: {
    color: '#00ADA5',
    fontSize: 12,
    fontWeight: 'bold',
  },
  publishBtn: {
    backgroundColor: '#00ADA5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#00ADA5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  publishBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
});

