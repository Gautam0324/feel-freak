import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { ArrowLeft, Send, Sparkles, Zap, Shield, Users } from 'lucide-react-native';
import { api } from '../api';
import { ChatMessage, User } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAuthModal } from '../context/AuthModalContext';

interface ChatScreenProps {
  route?: any;
  navigation: any;
  currentUser: User | null;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ route, navigation, currentUser }) => {
  const { theme } = useTheme();
  const { requireAuth } = useAuthModal();
  const recipient = route?.params?.recipient as User | undefined;
  const initialPrefill = route?.params?.prefill as string | undefined;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState(initialPrefill || '');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  const roomType = recipient ? 'GLOBAL' : 'GLOBAL';
  const roomId = recipient ? `dm_${[currentUser?.id, recipient.id].sort().join('_')}` : 'global';

  const loadMessages = async () => {
    try {
      const data = await api.getChatMessages(roomType, roomId);
      setMessages(data);
    } catch (e) {
      console.warn('Failed to load chat messages:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
    // Live polling every 3 seconds for active messaging
    const interval = setInterval(loadMessages, 3000);
    return () => clearInterval(interval);
  }, [roomId]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    requireAuth(async () => {
      const content = inputText.trim();
      setInputText('');
      setSending(true);
      try {
        const newMsg = await api.sendChatMessage(content, roomType, roomId);
        setMessages(prev => [...prev, newMsg]);
        flatListRef.current?.scrollToEnd({ animated: true });
      } catch (e: any) {
        console.error(e);
      } finally {
        setSending(false);
      }
    });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.bgPrimary }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Top Instagram-Style Header */}
      <View style={[styles.header, { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color={theme.textPrimary} />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <View style={styles.headerTitleRow}>
            <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
              {recipient ? `@${recipient.username}` : 'Arena Direct Lounge'}
            </Text>
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          </View>
          <Text style={[styles.headerSubtitle, { color: theme.textMuted }]}>
            {recipient ? `${recipient.title || 'Freak'} • Direct Message` : 'Active global chatter • Tap to debate & connect'}
          </Text>
        </View>
      </View>

      {/* Messages Stream */}
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#00ADA5" />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Sparkles size={28} color="#00ADA5" />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No messages yet</Text>
              <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
                Be the first freak to start the conversation in the arena!
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isMe = currentUser?.id === item.authorId || currentUser?.username === item.authorUsername;

            return (
              <View style={[styles.messageRow, isMe ? styles.messageRowMe : styles.messageRowOther]}>
                {!isMe && (
                  <Image
                    source={{
                      uri: item.authorAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${item.authorUsername}`,
                    }}
                    style={styles.avatar}
                  />
                )}

                <View style={styles.messageBubbleContainer}>
                  {!isMe && (
                    <View style={styles.authorHeader}>
                      <Text style={[styles.authorName, { color: theme.textPrimary }]}>
                        @{item.authorUsername}
                      </Text>
                      {item.authorLevel ? (
                        <View style={styles.levelBadge}>
                          <Text style={styles.levelText}>L{item.authorLevel}</Text>
                        </View>
                      ) : null}
                    </View>
                  )}

                  <View
                    style={[
                      styles.bubble,
                      isMe
                        ? [styles.bubbleMe, { backgroundColor: '#00ADA5' }]
                        : [styles.bubbleOther, { backgroundColor: theme.surfaceCard, borderColor: theme.border }],
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageText,
                        { color: isMe ? '#ffffff' : theme.textPrimary },
                      ]}
                    >
                      {item.content}
                    </Text>
                  </View>
                  <Text style={[styles.timestamp, { color: theme.textMuted }, isMe && { textAlign: 'right' }]}>
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Input Bar */}
      <View style={[styles.inputBar, { backgroundColor: theme.bgSecondary, borderTopColor: theme.border }]}>
        <TextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder="Message freaks in the arena..."
          placeholderTextColor={theme.textMuted}
          style={[styles.textInput, { backgroundColor: theme.pillBg, color: theme.textPrimary, borderColor: theme.border }]}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          onPress={handleSend}
          disabled={!inputText.trim() || sending}
          style={[
            styles.sendButton,
            { backgroundColor: inputText.trim() ? '#00ADA5' : 'rgba(0, 173, 165, 0.2)' },
          ]}
          activeOpacity={0.8}
        >
          {sending ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Send size={18} color="#ffffff" />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backButton: {
    padding: 6,
    marginLeft: -6,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  liveText: {
    color: '#10b981',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  headerSubtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageList: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    maxWidth: '85%',
  },
  messageRowMe: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  messageRowOther: {
    alignSelf: 'flex-start',
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: '#00ADA5',
    backgroundColor: '#e2e8f0',
    marginBottom: 16,
  },
  messageBubbleContainer: {
    maxWidth: '100%',
  },
  authorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
    marginLeft: 2,
  },
  authorName: {
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  levelBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
  },
  levelText: {
    color: '#d97706',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleMe: {
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    borderBottomLeftRadius: 4,
    borderWidth: 1,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 9,
    marginTop: 3,
    marginHorizontal: 4,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 10,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 173, 165, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 173, 165, 0.3)',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    maxWidth: 240,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

