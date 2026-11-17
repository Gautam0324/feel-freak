import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Share,
} from 'react-native';
import { Gift, Zap, Ticket, CheckCircle2, Copy, Sparkles, Lock, ExternalLink } from 'lucide-react-native';
import { api } from '../api';
import { Coupon, UserRedemption, User } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAuthModal } from '../context/AuthModalContext';
import { useToast } from '../context/ToastContext';

interface RewardsScreenProps {
  currentUser: User | null;
  onUpdateUser?: (user: User | null) => void;
}

export const RewardsScreen: React.FC<RewardsScreenProps> = ({
  currentUser,
  onUpdateUser,
}) => {
  const { theme } = useTheme();
  const { requireAuth, setCurrentUser } = useAuthModal();
  const { showFpToast } = useToast();

  const [activeTab, setActiveTab] = useState<'REWARDS' | 'MY_COUPONS'>('REWARDS');
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [myRedemptions, setMyRedemptions] = useState<UserRedemption[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [redeemingId, setRedeemingId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setRefreshing(true);
      const [allCoupons, redemptions] = await Promise.all([
        api.getCoupons().catch(() => []),
        currentUser ? api.getMyRedemptions().catch(() => []) : Promise.resolve([]),
      ]);
      setCoupons(allCoupons);
      setMyRedemptions(redemptions);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const handleRedeem = (coupon: Coupon) => {
    requireAuth(async () => {
      if (!currentUser) return;

      if ((currentUser.fp || 0) < coupon.costFp) {
        Alert.alert(
          'Insufficient FP',
          `You need ${coupon.costFp} FP to redeem this reward. You currently have ${currentUser.fp || 0} FP.`
        );
        return;
      }

      if ((currentUser.level || 1) < coupon.minLevel) {
        Alert.alert(
          'Level Locked',
          `You must reach Level ${coupon.minLevel} to unlock this reward. (Current Level: ${currentUser.level || 1})`
        );
        return;
      }

      Alert.alert(
        'Confirm Redemption',
        `Redeem "${coupon.title}" for ${coupon.costFp} FP?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Redeem Now',
            onPress: async () => {
              try {
                setRedeemingId(coupon.id);
                const res = await api.redeemCoupon(coupon.id);
                showFpToast('Reward Claimed! 🎁', coupon.title);

                const updatedUser = { ...currentUser, fp: res.newFp };
                setCurrentUser(updatedUser);
                if (onUpdateUser) onUpdateUser(updatedUser);

                setMyRedemptions(prev => [res.redemption, ...prev]);
                setCoupons(prev =>
                  prev.map(c => (c.id === coupon.id ? { ...c, isRedeemed: true } : c))
                );

                Alert.alert(
                  'Coupon Code Unlocked! 🎉',
                  `Your promo code: ${res.redemption.couponCode}\n\nView all your unlocked codes anytime in the "My Codes" tab.`
                );
              } catch (e: any) {
                Alert.alert('Redemption Failed', e.message || 'Unable to claim reward');
              } finally {
                setRedeemingId(null);
              }
            },
          },
        ]
      );
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bgPrimary }]}>
      {/* Top FP Balance Banner */}
      <View style={[styles.balanceBanner, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
        <View style={styles.balanceInfo}>
          <Text style={[styles.balanceSub, { color: theme.textMuted }]}>AVAILABLE TO SPEND</Text>
          <View style={styles.balanceRow}>
            <Zap size={22} color="#f59e0b" fill="#f59e0b" />
            <Text style={[styles.balanceValue, { color: theme.textPrimary }]}>
              {currentUser?.fp || 0}
            </Text>
            <Text style={styles.fpUnit}>FP</Text>
          </View>
        </View>

        <View style={[styles.levelTag, { backgroundColor: 'rgba(0, 173, 165, 0.12)', borderColor: 'rgba(0, 173, 165, 0.3)' }]}>
          <Sparkles size={13} color="#00ADA5" />
          <Text style={styles.levelTagText}>LVL {currentUser?.level || 1} PERKS</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={[styles.tabBar, { borderBottomColor: theme.border }]}>
        <TouchableOpacity
          onPress={() => setActiveTab('REWARDS')}
          style={[styles.tabButton, activeTab === 'REWARDS' && styles.tabButtonActive]}
        >
          <Gift size={15} color={activeTab === 'REWARDS' ? '#00ADA5' : theme.textMuted} />
          <Text style={[styles.tabText, { color: activeTab === 'REWARDS' ? '#00ADA5' : theme.textMuted }]}>
            VAULT REWARDS ({coupons.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('MY_COUPONS')}
          style={[styles.tabButton, activeTab === 'MY_COUPONS' && styles.tabButtonActive]}
        >
          <Ticket size={15} color={activeTab === 'MY_COUPONS' ? '#00ADA5' : theme.textMuted} />
          <Text style={[styles.tabText, { color: activeTab === 'MY_COUPONS' ? '#00ADA5' : theme.textMuted }]}>
            MY CODES ({myRedemptions.length})
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#00ADA5" />
        </View>
      ) : activeTab === 'REWARDS' ? (
        <FlatList
          data={coupons}
          keyExtractor={item => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor="#00ADA5" />}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Gift size={40} color={theme.textMuted} />
              <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Rewards Available Yet</Text>
              <Text style={[styles.emptySub, { color: theme.textMuted }]}>Check back soon for new partner perks and discounts!</Text>
            </View>
          }
          renderItem={({ item }) => {
            const isAffordable = (currentUser?.fp || 0) >= item.costFp;
            const isLevelMet = (currentUser?.level || 1) >= item.minLevel;
            const isLocked = !isLevelMet;

            return (
              <View style={[styles.card, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
                <View style={styles.cardHeader}>
                  <View style={styles.badgeRow}>
                    <View style={styles.partnerBadge}>
                      <Text style={styles.partnerText}>{item.partnerName || 'PARTNER PERK'}</Text>
                    </View>
                    <View style={[styles.costPill, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                      <Zap size={11} color="#f59e0b" fill="#f59e0b" />
                      <Text style={styles.costText}>{item.costFp} FP</Text>
                    </View>
                  </View>
                  <Text style={[styles.discountValue, { color: '#00ADA5' }]}>{item.discountValue}</Text>
                </View>

                <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>{item.title}</Text>
                <Text style={[styles.cardDesc, { color: theme.textSecondary }]} numberOfLines={2}>
                  {item.description}
                </Text>

                <View style={[styles.cardFooter, { borderTopColor: theme.borderSubtle }]}>
                  {item.minLevel > 1 && (
                    <View style={styles.minLevelInfo}>
                      <Lock size={12} color={isLevelMet ? '#10b981' : '#f59e0b'} />
                      <Text style={[styles.minLevelText, { color: isLevelMet ? '#10b981' : '#f59e0b' }]}>
                        Req. Lvl {item.minLevel}
                      </Text>
                    </View>
                  )}

                  <TouchableOpacity
                    onPress={() => handleRedeem(item)}
                    disabled={redeemingId === item.id}
                    style={[
                      styles.redeemBtn,
                      {
                        backgroundColor: isAffordable && !isLocked ? '#00ADA5' : 'rgba(255,255,255,0.06)',
                        borderColor: isAffordable && !isLocked ? '#00ADA5' : theme.border,
                      },
                    ]}
                  >
                    {redeemingId === item.id ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Text
                        style={[
                          styles.redeemBtnText,
                          { color: isAffordable && !isLocked ? '#ffffff' : theme.textMuted },
                        ]}
                      >
                        {isLocked ? `LOCKED (LVL ${item.minLevel})` : isAffordable ? 'CLAIM REWARD' : 'NEED MORE FP'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      ) : (
        <FlatList
          data={myRedemptions}
          keyExtractor={item => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor="#00ADA5" />}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ticket size={40} color={theme.textMuted} />
              <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Claimed Codes</Text>
              <Text style={[styles.emptySub, { color: theme.textMuted }]}>
                Earn FP by voting and debating to redeem exclusive promo codes!
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.card, { backgroundColor: theme.surfaceCard, borderColor: '#00ADA5' }]}>
              <View style={styles.claimedHeader}>
                <CheckCircle2 size={16} color="#00ADA5" />
                <Text style={styles.claimedTag}>UNLOCKED COUPON</Text>
              </View>

              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>{item.couponTitle}</Text>
              <Text style={[styles.discountValue, { color: '#00ADA5', marginVertical: 4 }]}>
                {item.discountValue}
              </Text>

              <View style={[styles.codeBox, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
                <Text style={styles.codeText}>{item.couponCode}</Text>
                <TouchableOpacity
                  onPress={() => {
                    Share.share({
                      message: `FeelFreak Promo Code for ${item.couponTitle}: ${item.couponCode}`,
                    });
                  }}
                  style={styles.shareCodeBtn}
                >
                  <Copy size={14} color="#00ADA5" />
                  <Text style={styles.shareCodeText}>Copy / Share</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  balanceBanner: {
    margin: 16,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceInfo: {
    gap: 4,
  },
  balanceSub: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  balanceValue: {
    fontSize: 26,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  fpUnit: {
    fontSize: 12,
    fontWeight: '900',
    color: '#f59e0b',
    fontFamily: 'monospace',
  },
  levelTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  levelTagText: {
    color: '#00ADA5',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: 16,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    marginRight: 20,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#00ADA5',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  listContent: {
    padding: 16,
    gap: 14,
  },
  card: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  partnerBadge: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  partnerText: {
    color: '#94a3b8',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  costPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  costText: {
    color: '#f59e0b',
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  discountValue: {
    fontSize: 18,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  cardDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    marginTop: 4,
    borderTopWidth: 1,
  },
  minLevelInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  minLevelText: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
  redeemBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    marginLeft: 'auto',
  },
  redeemBtnText: {
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  claimedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  claimedTag: {
    color: '#00ADA5',
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 6,
  },
  codeText: {
    color: '#00ADA5',
    fontSize: 15,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 1.5,
  },
  shareCodeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  shareCodeText: {
    color: '#00ADA5',
    fontSize: 11,
    fontWeight: 'bold',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 8,
  },
  emptySub: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});

