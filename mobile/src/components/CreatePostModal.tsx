import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
} from 'react-native';
import { X, Flame, Swords, MessageCircleQuestion, BarChart2, Sparkles, ArrowRight } from 'lucide-react-native';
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

interface CreatePostModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  visible,
  onClose,
  onSuccess,
}) => {
  const { theme } = useTheme();
  const [contentType, setContentType] = useState<TabType>('HOT_TAKE');
  const [selectedTopic, setSelectedTopic] = useState('Technology');
  const [loading, setLoading] = useState(false);

  // Hot Take fields
  const [takeContent, setTakeContent] = useState('');

  // Debate fields
  const [debateTitle, setDebateTitle] = useState('');
  const [debateDesc, setDebateDesc] = useState('');
  const [sideA, setSideA] = useState('PRO');
  const [sideB, setSideB] = useState('CON');

  // Question & Poll fields
  const [questionTitle, setQuestionTitle] = useState('');
  const [questionDesc, setQuestionDesc] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['Option 1', 'Option 2']);

  const getRewardFp = () => {
    switch (contentType) {
      case 'DEBATE': return 25;
      case 'QUESTION': return 20;
      case 'POLL': return 15;
      case 'HOT_TAKE': return 10;
    }
  };

  const resetForm = () => {
    setTakeContent('');
    setDebateTitle('');
    setDebateDesc('');
    setSideA('PRO');
    setSideB('CON');
    setQuestionTitle('');
    setQuestionDesc('');
    setPollOptions(['Option 1', 'Option 2']);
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
          Alert.alert('Required', 'Please enter the debate motion / title.');
          return;
        }
        if (!sideA.trim() || !sideB.trim()) {
          Alert.alert('Required', 'Please enter both Side A and Side B positions.');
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
          Alert.alert('Required', 'Please enter your question / poll title.');
          return;
        }
        await api.createQuestion({
          title: questionTitle.trim(),
          category: selectedTopic,
        });
      }

      resetForm();
      onSuccess();
      onClose();
    } catch (e: any) {
      Alert.alert('Publish Error', e.message || 'Failed to submit post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.sheetContainer}
            >
              <View style={[styles.modalCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
                {/* Header with Reward Badge */}
                <View style={[styles.header, { borderBottomColor: theme.borderSubtle }]}>
                  <View style={styles.headerLeft}>
                    <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>CREATE POST</Text>
                    <View style={styles.rewardBadge}>
                      <Sparkles size={11} color="#f59e0b" />
                      <Text style={styles.rewardText}>+{getRewardFp()} FP</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.pillBg }]}>
                    <X size={16} color={theme.textMuted} />
                  </TouchableOpacity>
                </View>

                {/* 4 Primary Creation Tabs */}
                <View style={styles.tabBar}>
                  <TouchableOpacity
                    onPress={() => setContentType('HOT_TAKE')}
                    style={[
                      styles.tabItem,
                      { backgroundColor: theme.pillBg, borderColor: theme.borderSubtle },
                      contentType === 'HOT_TAKE' && styles.tabItemActive,
                    ]}
                  >
                    <Flame size={13} color={contentType === 'HOT_TAKE' ? '#ffffff' : '#f97316'} />
                    <Text style={[styles.tabText, contentType === 'HOT_TAKE' && styles.tabTextActive]}>
                      Hot Take
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setContentType('DEBATE')}
                    style={[
                      styles.tabItem,
                      { backgroundColor: theme.pillBg, borderColor: theme.borderSubtle },
                      contentType === 'DEBATE' && styles.tabItemActive,
                    ]}
                  >
                    <Swords size={13} color={contentType === 'DEBATE' ? '#ffffff' : '#00ADA5'} />
                    <Text style={[styles.tabText, contentType === 'DEBATE' && styles.tabTextActive]}>
                      Debate
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setContentType('QUESTION')}
                    style={[
                      styles.tabItem,
                      { backgroundColor: theme.pillBg, borderColor: theme.borderSubtle },
                      contentType === 'QUESTION' && styles.tabItemActive,
                    ]}
                  >
                    <MessageCircleQuestion size={13} color={contentType === 'QUESTION' ? '#ffffff' : '#3b82f6'} />
                    <Text style={[styles.tabText, contentType === 'QUESTION' && styles.tabTextActive]}>
                      Q&A
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setContentType('POLL')}
                    style={[
                      styles.tabItem,
                      { backgroundColor: theme.pillBg, borderColor: theme.borderSubtle },
                      contentType === 'POLL' && styles.tabItemActive,
                    ]}
                  >
                    <BarChart2 size={13} color={contentType === 'POLL' ? '#ffffff' : '#8b5cf6'} />
                    <Text style={[styles.tabText, contentType === 'POLL' && styles.tabTextActive]}>
                      Poll
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Scrollable Form Body */}
                <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
                  {/* Topic Chips Selector */}
                  <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>SELECT CATEGORY / TOPIC</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topicScroll}>
                    {PRESET_TOPICS.map((top) => (
                      <TouchableOpacity
                        key={top}
                        onPress={() => setSelectedTopic(top)}
                        style={[
                          styles.topicChip,
                          { backgroundColor: theme.pillBg, borderColor: theme.border },
                          selectedTopic === top && styles.topicChipActive,
                        ]}
                      >
                        <Text style={[styles.topicText, selectedTopic === top && styles.topicTextActive]}>
                          #{top}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  {/* FORM FIELDS BY TAB */}

                  {/* 1. HOT TAKE */}
                  {contentType === 'HOT_TAKE' && (
                    <View style={styles.formGroup}>
                      <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>DROP YOUR CONTROVERSIAL TRUTH BOMB</Text>
                      <TextInput
                        value={takeContent}
                        onChangeText={setTakeContent}
                        placeholder="Say something bold that sparks a 50/50 division..."
                        placeholderTextColor={theme.textMuted}
                        multiline
                        numberOfLines={4}
                        style={[
                          styles.inputTextArea,
                          { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                        ]}
                      />
                    </View>
                  )}

                  {/* 2. DEBATE ARENA */}
                  {contentType === 'DEBATE' && (
                    <View style={styles.formGroup}>
                      <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>DEBATE TITLE / THESIS</Text>
                      <TextInput
                        value={debateTitle}
                        onChangeText={setDebateTitle}
                        placeholder="e.g. Remote Work is superior to In-Office for long-term career growth"
                        placeholderTextColor={theme.textMuted}
                        style={[
                          styles.inputField,
                          { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                        ]}
                      />

                      <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>BACKGROUND CONTEXT (OPTIONAL)</Text>
                      <TextInput
                        value={debateDesc}
                        onChangeText={setDebateDesc}
                        placeholder="Provide details, facts, or context for voters..."
                        placeholderTextColor={theme.textMuted}
                        multiline
                        numberOfLines={2}
                        style={[
                          styles.inputTextAreaSmall,
                          { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                        ]}
                      />

                      {/* Side A vs Side B Clash */}
                      <View style={styles.sidesContainer}>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>SIDE A (PRO)</Text>
                          <TextInput
                            value={sideA}
                            onChangeText={setSideA}
                            placeholder="e.g. Remote Work"
                            placeholderTextColor={theme.textMuted}
                            style={[
                              styles.inputField,
                              { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                            ]}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>SIDE B (CON)</Text>
                          <TextInput
                            value={sideB}
                            onChangeText={setSideB}
                            placeholder="e.g. In-Office"
                            placeholderTextColor={theme.textMuted}
                            style={[
                              styles.inputField,
                              { backgroundColor: theme.inputBorder, borderColor: theme.inputBorder, color: theme.textPrimary },
                            ]}
                          />
                        </View>
                      </View>
                    </View>
                  )}

                  {/* 3. QUESTION / INQUIRY */}
                  {contentType === 'QUESTION' && (
                    <View style={styles.formGroup}>
                      <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>YOUR QUESTION OR DISCUSSION TOPIC</Text>
                      <TextInput
                        value={questionTitle}
                        onChangeText={setQuestionTitle}
                        placeholder="What would you like to ask the high-conviction community?"
                        placeholderTextColor={theme.textMuted}
                        style={[
                          styles.inputField,
                          { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                        ]}
                      />

                      <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>ADDITIONAL CONTEXT (OPTIONAL)</Text>
                      <TextInput
                        value={questionDesc}
                        onChangeText={setQuestionDesc}
                        placeholder="Add constraints or why you are asking..."
                        placeholderTextColor={theme.textMuted}
                        multiline
                        numberOfLines={3}
                        style={[
                          styles.inputTextArea,
                          { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                        ]}
                      />
                    </View>
                  )}

                  {/* 4. POLL */}
                  {contentType === 'POLL' && (
                    <View style={styles.formGroup}>
                      <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>POLL QUESTION</Text>
                      <TextInput
                        value={questionTitle}
                        onChangeText={setQuestionTitle}
                        placeholder="e.g. Will AI replace software engineers in the next 3 years?"
                        placeholderTextColor={theme.textMuted}
                        style={[
                          styles.inputField,
                          { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                        ]}
                      />

                      <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>VOTING OPTIONS</Text>
                      <View style={{ gap: 8 }}>
                        <TextInput
                          value={pollOptions[0]}
                          onChangeText={(t) => setPollOptions([t, pollOptions[1]])}
                          placeholder="Option 1 (e.g. Yes definitely)"
                          placeholderTextColor={theme.textMuted}
                          style={[
                            styles.inputField,
                            { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                          ]}
                        />
                        <TextInput
                          value={pollOptions[1]}
                          onChangeText={(t) => setPollOptions([pollOptions[0], t])}
                          placeholder="Option 2 (e.g. No, engineers will adapt)"
                          placeholderTextColor={theme.textMuted}
                          style={[
                            styles.inputField,
                            { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary },
                          ]}
                        />
                      </View>
                    </View>
                  )}
                </ScrollView>

                {/* Footer Submit Button */}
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
                      <ArrowRight size={16} color="#ffffff" />
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    width: '100%',
  },
  modalCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderWidth: 1,
    maxHeight: '90%',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 1.2,
  },
  rewardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  rewardText: {
    color: '#d97706',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 14,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  tabItemActive: {
    backgroundColor: '#00ADA5',
    borderColor: '#00ADA5',
  },
  tabText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#64748b',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  scrollBody: {
    maxHeight: 330,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  topicScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 12,
  },
  topicChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  topicChipActive: {
    backgroundColor: 'rgba(0, 173, 165, 0.15)',
    borderColor: '#00ADA5',
  },
  topicText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
  },
  topicTextActive: {
    color: '#00ADA5',
    fontWeight: 'bold',
  },
  formGroup: {
    gap: 10,
    marginTop: 4,
  },
  inputField: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  inputTextArea: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    minHeight: 95,
    textAlignVertical: 'top',
  },
  inputTextAreaSmall: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    minHeight: 55,
    textAlignVertical: 'top',
  },
  sidesContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  publishBtn: {
    backgroundColor: '#00ADA5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 14,
    shadowColor: '#00ADA5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  publishBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
});
