import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Search, ArrowLeft, X, User, Flame, Swords, UserPlus, UserCheck, MessageCircle } from 'lucide-react-native';
import { api } from '../api';
import { User as UserType } from '../types';
import { useTheme } from '../context/ThemeContext';

interface SearchScreenProps {
  navigation: any;
  currentUser: UserType | null;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({ navigation, currentUser }) => {
  const { theme } = useTheme();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<UserType[]>([]);
  const inputRef = useRef<any>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setUsers([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const delayDebounce = setTimeout(async () => {
      try {
        const results = await api.searchUsers(query);
        setUsers(results);
      } catch (err) {
        console.warn('Search error', err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  return (
    <View style={[styles.container, { backgroundColor: theme.bgPrimary }]}>
      {/* Search Header Bar */}
      <View style={[styles.header, { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { backgroundColor: theme.pillBg }]}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color={theme.textPrimary} />
        </TouchableOpacity>

        <View style={[styles.searchBar, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
          <Search size={18} color={theme.textMuted} />
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={setQuery}
            placeholder="Search username, freaks or creators..."
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.textPrimary }]}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn} activeOpacity={0.7}>
              <X size={15} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Results Content */}
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#00ADA5" />
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            query.trim().length > 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyEmoji}>🔍</Text>
                <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Freaks Found</Text>
                <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
                  We couldn't find any user matching "@{query}". Try another username.
                </Text>
              </View>
            ) : (
              <View style={styles.hintContainer}>
                <Text style={styles.hintEmoji}>⚡</Text>
                <Text style={[styles.hintTitle, { color: theme.textPrimary }]}>Search FeelFreak</Text>
                <Text style={[styles.hintSubtitle, { color: theme.textMuted }]}>
                  Find opinions, creators, debate rivals and friends across the global arena.
                </Text>
              </View>
            )
          }
          renderItem={({ item }) => {
            const isMe = currentUser?.id === item.id || currentUser?.username === item.username;

            return (
              <TouchableOpacity
                onPress={() => navigation.navigate('UserProfile', { username: item.username })}
                style={[styles.userCard, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}
                activeOpacity={0.8}
              >
                <Image
                  source={{ uri: item.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${item.username}` }}
                  style={styles.avatar}
                />
                <View style={styles.userInfo}>
                  <View style={styles.nameRow}>
                    <Text style={[styles.username, { color: theme.textPrimary }]}>@{item.username}</Text>
                    <View style={styles.levelBadge}>
                      <Text style={styles.levelText}>L{item.level || 1}</Text>
                    </View>
                  </View>
                  <Text style={[styles.titleText, { color: theme.textMuted }]} numberOfLines={1}>
                    {item.title || item.displayName || 'Freak Debater'}
                  </Text>
                  <Text style={styles.fpText}>
                    ⚡ {item.fp || 0} FP
                  </Text>
                </View>

                {!isMe && (
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Chat', { recipient: item })}
                    style={styles.actionMsgBtn}
                    activeOpacity={0.8}
                  >
                    <MessageCircle size={14} color="#00ADA5" />
                    <Text style={styles.actionMsgText}>Chat</Text>
                  </TouchableOpacity>
                )}

                <View style={styles.arrowPill}>
                  <Text style={styles.arrowText}>View →</Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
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
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  clearBtn: {
    padding: 4,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 30,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    fontFamily: 'monospace',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  hintContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  hintEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  hintTitle: {
    fontSize: 18,
    fontWeight: '900',
    fontFamily: 'monospace',
    marginBottom: 8,
  },
  hintSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(0, 173, 165, 0.1)',
  },
  userInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  username: {
    fontSize: 14,
    fontWeight: '800',
  },
  levelBadge: {
    backgroundColor: 'rgba(0, 173, 165, 0.12)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  levelText: {
    color: '#00ADA5',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  titleText: {
    fontSize: 11,
    fontFamily: 'monospace',
    marginTop: 2,
  },
  fpText: {
    fontSize: 11,
    color: '#d97706',
    fontWeight: '800',
    fontFamily: 'monospace',
    marginTop: 3,
  },
  actionMsgBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 173, 165, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 173, 165, 0.3)',
  },
  actionMsgText: {
    color: '#00ADA5',
    fontSize: 11,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  arrowPill: {
    backgroundColor: 'rgba(0,0,0,0.04)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
  },
  arrowText: {
    color: '#71717a',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
});
