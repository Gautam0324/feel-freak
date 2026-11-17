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
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { ArrowLeft, Send, Sparkles, MessageCircle, Users, Search, Plus } from 'lucide-react-native';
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
  const initialRecipient = route?.params?.recipient as User | undefined;
  const initialPrefill = route?.params?.prefill as string | undefined;

  const [activeRecipient, setActiveRecipient] = useState<User | null>(initialRecipient || null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loadingConvos, setLoadingConvos] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState(initialPrefill || '');
  const [sending, setSending] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(Boolean(initialRecipient));
  const flatListRef = useRef<FlatList>(null);

  // If activeRecipient exists, we are in a 1v1 conversation.
  // Otherwise, we show the Instagram Direct inbox of conversations + Global Arena room option.
  const isDirectChat = Boolean(activeRecipient);
  const roomId = activeRecipient
    ? `dm_${[currentUser?.id, activeRecipient.id].sort().join('_')}`
    : 'global';

  // 1. Load active messages
  const loadMessages = async () => {
    if (!roomId) return;
    try {
      const data = await api.getChatMessages('GLOBAL', roomId);
      setMessages(data);
    } catch (e) {
      console.warn('Failed to load chat messages:', e);
    } finally {
      setLoadingMessages(false);
    }
  };

  // 2. Load Instagram-style recent conversations
  const loadConversations = async () => {
    if (!currentUser) return;
    try {
      setLoadingConvos(true);
      const data = await api.getConversations();
      setConversations(data);
    } catch (e) {
      console.warn('Failed to load conversations:', e);
    } finally {
      setLoadingConvos(false);
    }
  };

  useEffect(() => {
    if (isDirectChat) {
      loadMessages();
      const interval = setInterval(loadMessages, 3000);
      return () => clearInterval(interval);
    } else {
      loadConversations();
      const interval = setInterval(loadConversations, 5000);
      return () => clearInterval(interval);
    }
  }, [activeRecipient?.id, currentUser?.id]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    requireAuth(async () => {
      const content = inputText.trim();
      setInputText('');
      setSending(true);
      try {
        const newMsg = await api.sendChatMessage(content, 'GLOBAL', roomId);
        setMessages(prev => [...prev, newMsg]);
        flatListRef.current?.scrollToEnd({ animated: true });
        loadConversations();
      } catch (e: any) {
        console.error(e);
      } finally {
        setSending(false);
      }
    });
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgPrimary }]}>
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: theme.bgPrimary }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Top Header - Spacious with Status Bar Padding */}
        <View style={[styles.header, { backgroundColor: theme.surfaceCard, borderBottomColor: theme.border }]}>
          <TouchableOpacity
            onPress={() => {
              if (activeRecipient) {
                // Return to inbox list
                setActiveRecipient(null);
              } else {
                navigation.goBack();
              }
            }}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <ArrowLeft size={22} color={theme.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <View style={styles.headerTitleRow}>
              <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
                {activeRecipient ? `@${activeRecipient.username}` : 'Direct Messages'}
              </Text>
              {activeRecipient && (
                <View style={styles.liveIndicator}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE</Text>
                </View>
              )}
            </View>
            <Text style={[styles.headerSubtitle, { color: theme.textMuted }]}>
              {activeRecipient
                ? `${activeRecipient.title || 'Freak'} • Direct Message`
                : 'Direct chats & debate messages'}
            </Text>
          </View>

          {!activeRecipient && (
            <TouchableOpacity
              onPress={() => navigation.navigate('Search')}
              style={[styles.newChatBtn, { backgroundColor: 'rgba(0, 173, 165, 0.12)' }]}
              activeOpacity={0.8}
            >
              <Search size={16} color="#00ADA5" />
            </TouchableOpacity>
          )}
        </View>

        {/* 1. If viewing Direct Chat with specific user */}
        {isDirectChat ? (
          <>
            {loadingMessages ? (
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
                    <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
                      Direct chat with @{activeRecipient?.username}
                    </Text>
                    <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
                      Say hello or challenge stances in this 1v1 direct conversation!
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
                        <Text
                          style={[
                            styles.timestamp,
                            {
                              color: theme.textMuted,
                              textAlign: isMe ? 'right' : 'left',
                            },
                          ]}
                        >
                          {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                      </View>
                    </View>
                  );
                }}
              />
            )}

            {/* Input Bar */}
            <View style={[styles.inputBar, { backgroundColor: theme.surfaceCard, borderTopColor: theme.border }]}>
              <TextInput
                value={inputText}
                onChangeText={setInputText}
                placeholder={`Message @${activeRecipient?.username}...`}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.textInput,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: theme.inputBorder,
                    color: theme.textPrimary,
                  },
                ]}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                onPress={handleSend}
                disabled={sending || !inputText.trim()}
                style={[
                  styles.sendButton,
                  { backgroundColor: inputText.trim() ? '#00ADA5' : 'rgba(0, 173, 165, 0.3)' },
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
          </>
        ) : (
          /* 2. Instagram Direct Inbox View */
          <FlatList
            data={conversations}
            keyExtractor={item => item.userId}
            contentContainerStyle={styles.inboxList}
            refreshing={loadingConvos}
            onRefresh={loadConversations}
            ListHeaderComponent={
              <View style={styles.inboxHeader}>
                {/* Global Arena Direct Lounge Banner */}
                <TouchableOpacity
                  onPress={() => setActiveRecipient({ id: 'global', username: 'Arena Lounge', displayName: 'Global Arena', title: 'Public Lounge', avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=global' } as any)}
                  style={[styles.globalRoomCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}
                  activeOpacity={0.8}
                >
                  <View style={styles.globalRoomIcon}>
                    <Users size={22} color="#00ADA5" />
                  </View>
                  <View style={styles.convMeta}>
                    <View style={styles.convNameRow}>
                      <Text style={[styles.convUsername, { color: theme.textPrimary }]}>Global Arena Lounge</Text>
                      <View style={styles.publicBadge}>
                        <Text style={styles.publicBadgeText}>PUBLIC</Text>
                      </View>
                    </View>
                    <Text style={[styles.convLastMessage, { color: theme.textMuted }]} numberOfLines={1}>
                      Open discussion room with all active freaks • Tap to enter
                    </Text>
                  </View>
                </TouchableOpacity>

                <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>DIRECT MESSAGES</Text>
              </View>
            }
            ListEmptyComponent={
              <View style={styles.emptyInboxContainer}>
                <MessageCircle size={44} color="#00ADA5" style={{ opacity: 0.6, marginBottom: 12 }} />
                <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No direct messages yet</Text>
                <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
                  Find debaters via search or click "Message" on any profile to start a direct chat!
                </Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Search')}
                  style={styles.startChatBtn}
                  activeOpacity={0.8}
                >
                  <Search size={14} color="#ffffff" />
                  <Text style={styles.startChatBtnText}>Find People to Chat</Text>
                </TouchableOpacity>
              </View>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => setActiveRecipient(item as any)}
                style={[styles.convCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}
                activeOpacity={0.8}
              >
                <Image source={{ uri: item.avatar }} style={styles.convAvatar} />
                <View style={styles.convMeta}>
                  <View style={styles.convNameRow}>
                    <Text style={[styles.convUsername, { color: theme.textPrimary }]}>@{item.username}</Text>
                    <Text style={[styles.convTime, { color: theme.textMuted }]}>
                      {item.lastMessageAt ? new Date(item.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </Text>
                  </View>
                  <Text style={[styles.convLastMessage, { color: theme.textSecondary }]} numberOfLines={1}>
                    {item.lastMessage}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 0,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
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
  newChatBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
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
    marginTop: 2,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inboxList: {
    padding: 16,
    gap: 10,
  },
  inboxHeader: {
    marginBottom: 8,
  },
  globalRoomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    marginBottom: 16,
  },
  globalRoomIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(0, 173, 165, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  publicBadge: {
    backgroundColor: 'rgba(0, 173, 165, 0.12)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  publicBadgeText: {
    color: '#00ADA5',
    fontSize: 8,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    fontFamily: 'monospace',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  convCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
  },
  convAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 173, 165, 0.1)',
  },
  convMeta: {
    flex: 1,
    justifyContent: 'center',
  },
  convNameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  convUsername: {
    fontSize: 14,
    fontWeight: '800',
  },
  convTime: {
    fontSize: 10,
    fontFamily: 'monospace',
  },
  convLastMessage: {
    fontSize: 12,
    lineHeight: 16,
  },
  emptyInboxContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  startChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#00ADA5',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 18,
  },
  startChatBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
    fontFamily: 'monospace',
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
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    maxWidth: 260,
    lineHeight: 17,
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
