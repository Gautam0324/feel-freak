import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { ExternalLink, Sparkles } from 'lucide-react-native';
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

  return (
    <View style={[styles.card, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
      {/* Sponsored Header Badge */}
      <View style={styles.header}>
        <View style={styles.sponsorRow}>
          <View style={styles.promotedBadge}>
            <Sparkles size={11} color="#00ADA5" />
            <Text style={styles.promotedText}>SPONSORED</Text>
          </View>
          <Text style={[styles.sponsorName, { color: theme.textPrimary }]}>{ad.sponsorName}</Text>
        </View>
        <Text style={[styles.tagline, { color: theme.textMuted }]}>{ad.tagline}</Text>
      </View>

      {/* Ad Headline */}
      <Text style={[styles.headline, { color: theme.textPrimary }]}>{ad.headline}</Text>

      {/* Creative Image */}
      <TouchableOpacity onPress={handleOpenAd} activeOpacity={0.9} style={styles.imageContainer}>
        <Image source={ad.imageSource} style={styles.creativeImage} resizeMode="cover" />
      </TouchableOpacity>

      {/* CTA Bottom Bar */}
      <View style={[styles.footer, { borderTopColor: theme.borderSubtle }]}>
        <Text style={[styles.adDomain, { color: theme.textSecondary }]}>
          {ad.targetUrl.replace('https://www.', '').replace('https://', '')}
        </Text>

        <TouchableOpacity onPress={handleOpenAd} style={styles.ctaBtn} activeOpacity={0.8}>
          <Text style={styles.ctaBtnText}>{ad.ctaText}</Text>
          <ExternalLink size={12} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sponsorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  promotedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 173, 165, 0.12)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(0, 173, 165, 0.25)',
  },
  promotedText: {
    color: '#00ADA5',
    fontSize: 9,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  sponsorName: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  tagline: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: 'bold',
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
    height: 190,
    backgroundColor: '#f1f5f9',
  },
  creativeImage: {
    width: '100%',
    height: '100%',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  adDomain: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '600',
  },
  ctaBtn: {
    backgroundColor: '#00ADA5',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  ctaBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
});

