import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { ExternalLink, Sparkles, Heart, MessageCircle, Send, Bookmark, ChevronRight, MoreHorizontal } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';

export interface AdCreativeItem {
  id: string;
  sponsorName: string;
  tagline: string;
  headline: string;
  ctaText: string;
  targetUrl: string;
  imageSource: any;
}

export const AD_CREATIVES_LIST: AdCreativeItem[] = [
  {
    id: 'ad_shopify_1',
    sponsorName: 'Shopify',
    tagline: 'GLOBAL E-COMMERCE PLATFORM',
    headline: 'Build your dream online store in minutes. Scale to billions.',
    ctaText: 'Start Free Trial',
    targetUrl: 'https://www.shopify.com',
    imageSource: require('../../assets/creatives/shopify-1.png'),
  },
  {
    id: 'ad_zen_hotels_1',
    sponsorName: 'ZenHotels',
    tagline: 'EXCLUSIVE MEMBER DISCOUNTS',
    headline: 'Over 2.7 million hotels & accommodations worldwide at direct rates.',
    ctaText: 'Book Your Stay',
    targetUrl: 'https://www.zenhotels.com',
    imageSource: require('../../assets/creatives/zen-hotels.png'),
  },
  {
    id: 'ad_qatar',
    sponsorName: 'Qatar Airways',
    tagline: 'WORLD CLASS AIRLINE',
    headline: 'Fly to over 160 destinations worldwide with award-winning luxury.',
    ctaText: 'Book Flight',
    targetUrl: 'https://www.qatarairways.com',
    imageSource: require('../../assets/creatives/qatar.jpeg'),
  },
  {
    id: 'ad_agoda',
    sponsorName: 'Agoda',
    tagline: 'FLIGHTS & RESORTS',
    headline: 'Save up to 60% on premium stays, resorts and vacation getaways.',
    ctaText: 'Unlock Deals',
    targetUrl: 'https://www.agoda.com',
    imageSource: require('../../assets/creatives/agoda.jpeg'),
  },
  {
    id: 'ad_udemy',
    sponsorName: 'Udemy',
    tagline: 'LEARN & DOMINATE',
    headline: 'Master AI, System Architecture & High-Income Tech skills from top experts.',
    ctaText: 'Explore Courses',
    targetUrl: 'https://www.udemy.com',
    imageSource: require('../../assets/creatives/udemy.jpeg'),
  },
  {
    id: 'ad_marriott',
    sponsorName: 'Marriott Bonvoy',
    tagline: 'LUXURY RETREATS & RESORTS',
    headline: 'Experience extraordinary destinations with unforgettable loyalty perks.',
    ctaText: 'Explore Stays',
    targetUrl: 'https://www.marriott.com',
    imageSource: require('../../assets/creatives/marriott.jpg'),
  },
  {
    id: 'ad_shopify_2',
    sponsorName: 'Shopify POS',
    tagline: 'RETAIL COMMERCE',
    headline: 'Sell in-person and online seamlessly with unified payments.',
    ctaText: 'Learn More',
    targetUrl: 'https://www.shopify.com/pos',
    imageSource: require('../../assets/creatives/shopify-2.png'),
  },
  {
    id: 'ad_zen_hotels_2',
    sponsorName: 'ZenHotels Luxury',
    tagline: 'BOUTIQUE RETREATS',
    headline: 'Find hidden gem villas, boutique lofts and coastal escapes.',
    ctaText: 'View Properties',
    targetUrl: 'https://www.zenhotels.com',
    imageSource: require('../../assets/creatives/zen-hotels-1.png'),
  },
];

interface InFeedAdCardProps {
  ad: AdCreativeItem;
}

export const InFeedAdCard: React.FC<InFeedAdCardProps> = ({ ad }) => {
  const { theme } = useTheme();

  const handleOpenAd = async () => {
    try {
      await Linking.openURL(ad.targetUrl);
    } catch (e) {
      console.error('Failed to open ad link', e);
    }
  };

  const domain = ad.targetUrl.replace('https://www.', '').replace('https://', '').split('/')[0];

  return (
    <View style={[styles.card, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
      {/* 1. Clear & Spacious Header */}
      <View style={styles.header}>
        <View style={styles.authorRow}>
          <View style={styles.avatarCircle}>
            <Image
              source={{ uri: `https://api.dicebear.com/7.x/identicon/svg?seed=${ad.sponsorName}` }}
              style={styles.avatarImg}
            />
          </View>
          <View style={styles.authorMeta}>
            <View style={styles.sponsorTitleRow}>
              <Text style={[styles.sponsorName, { color: theme.textPrimary }]}>{ad.sponsorName}</Text>
              <View style={styles.sponsoredBadge}>
                <Text style={styles.sponsoredBadgeText}>Sponsored</Text>
              </View>
            </View>
            <Text style={[styles.tagline, { color: theme.textMuted }]}>{ad.tagline}</Text>
          </View>
        </View>

        <TouchableOpacity onPress={handleOpenAd} style={styles.followActionBtn} activeOpacity={0.8}>
          <Text style={styles.followActionText}>Learn More</Text>
        </TouchableOpacity>
      </View>

      {/* 2. Headline Intro */}
      <Text style={[styles.headline, { color: theme.textPrimary }]}>{ad.headline}</Text>

      {/* 3. Hero Visual Image */}
      <TouchableOpacity onPress={handleOpenAd} activeOpacity={0.95} style={styles.imageContainer}>
        <Image source={ad.imageSource} style={styles.creativeImage} resizeMode="cover" />
      </TouchableOpacity>

      {/* 4. Prominent Action Banner (Instagram-style 'Book now / Learn more >' banner) */}
      <TouchableOpacity onPress={handleOpenAd} style={styles.actionBanner} activeOpacity={0.85}>
        <Text style={styles.actionBannerText}>{ad.ctaText || 'Learn More'}</Text>
        <ChevronRight size={18} color="#ffffff" />
      </TouchableOpacity>

      {/* 5. Engagement Bar (Like, Comment, Share, Bookmark) */}
      <View style={styles.engagementBar}>
        <View style={styles.engagementLeft}>
          <TouchableOpacity onPress={handleOpenAd} style={styles.iconBtn} activeOpacity={0.7}>
            <Heart size={22} color={theme.textPrimary} />
            <Text style={[styles.iconCount, { color: theme.textSecondary }]}>248</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleOpenAd} style={styles.iconBtn} activeOpacity={0.7}>
            <MessageCircle size={22} color={theme.textPrimary} />
            <Text style={[styles.iconCount, { color: theme.textSecondary }]}>19</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleOpenAd} style={styles.iconBtn} activeOpacity={0.7}>
            <Send size={20} color={theme.textPrimary} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={handleOpenAd} style={styles.iconBtn} activeOpacity={0.7}>
          <Bookmark size={22} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* 6. Caption Footer */}
      <View style={styles.captionContainer}>
        <Text style={[styles.captionText, { color: theme.textSecondary }]}>
          <Text style={[styles.captionAuthor, { color: theme.textPrimary }]}>{ad.sponsorName} </Text>
          {ad.headline}
        </Text>
        <Text style={[styles.domainLink, { color: theme.primary }]}>
          Visit {domain}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(0, 173, 165, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: {
    width: 40,
    height: 40,
  },
  authorMeta: {
    flex: 1,
    justifyContent: 'center',
  },
  sponsorTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sponsorName: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  sponsoredBadge: {
    backgroundColor: 'rgba(0, 173, 165, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  sponsoredBadgeText: {
    color: '#00ADA5',
    fontSize: 9,
    fontWeight: '700',
    fontFamily: 'monospace',
    textTransform: 'uppercase',
  },
  tagline: {
    fontSize: 10,
    fontFamily: 'monospace',
    marginTop: 2,
  },
  followActionBtn: {
    backgroundColor: '#00ADA5',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
  },
  followActionText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  headline: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  imageContainer: {
    width: '100%',
    height: 230,
    backgroundColor: '#0f172a',
  },
  creativeImage: {
    width: '100%',
    height: '100%',
  },
  actionBanner: {
    backgroundColor: '#00ADA5',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  actionBannerText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  engagementBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  engagementLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  iconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconCount: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  captionContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  captionText: {
    fontSize: 12,
    lineHeight: 18,
  },
  captionAuthor: {
    fontWeight: '800',
  },
  domainLink: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'monospace',
    marginTop: 4,
  },
});

