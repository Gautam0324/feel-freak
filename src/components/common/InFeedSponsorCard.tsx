import React from 'react';

export interface SponsorCreative {
  id: string;
  name: string;
  clickUrl: string;
  imgUrl: string;
  width: number;
  height: number;
  aspect: 'leaderboard' | 'box' | 'portrait';
}

export const SPONSOR_CREATIVES: SponsorCreative[] = [
  {
    id: 'zen_hotels_main',
    name: 'ZenHotels',
    clickUrl: 'https://click.linksynergy.com/fs-bin/click?id=U%2aFY5QEbSS8&offerid=1174709.56&subid=0&type=4',
    imgUrl: '/travel-creatives/zen-hotels.png',
    width: 728,
    height: 90,
    aspect: 'leaderboard',
  },
  {
    id: 'zen_hotels_1',
    name: 'ZenHotels Deals',
    clickUrl: 'https://click.linksynergy.com/fs-bin/click?id=U%2aFY5QEbSS8&offerid=1174709.56&subid=0&type=4',
    imgUrl: '/travel-creatives/zen-hotels-1.png',
    width: 728,
    height: 90,
    aspect: 'leaderboard',
  },
  {
    id: 'zen_hotels_2',
    name: 'ZenHotels Global',
    clickUrl: 'https://click.linksynergy.com/fs-bin/click?id=U%2aFY5QEbSS8&offerid=1174709.56&subid=0&type=4',
    imgUrl: '/travel-creatives/zen-hotels-2.png',
    width: 300,
    height: 250,
    aspect: 'box',
  },
  {
    id: 'zen_hotels_3',
    name: 'ZenHotels Stays',
    clickUrl: 'https://click.linksynergy.com/fs-bin/click?id=U%2aFY5QEbSS8&offerid=1174709.56&subid=0&type=4',
    imgUrl: '/travel-creatives/zen-hotels-3.png',
    width: 300,
    height: 250,
    aspect: 'box',
  },
  {
    id: 'partner_728x90',
    name: 'Featured Partner',
    clickUrl: 'https://prf.hn/click/camref:1101lqFVo/creativeref:1011l68294',
    imgUrl: 'https://creative.prf.hn/source/camref:1101lqFVo/creativeref:1011l68294',
    width: 728,
    height: 90,
    aspect: 'leaderboard',
  },
  {
    id: 'qatar_320x480',
    name: 'Qatar Airways',
    clickUrl: 'https://qatar.prf.hn/click/camref:1011l3Zpm8/creativeref:1011l142457',
    imgUrl: '/travel-creatives/qatar.jpeg',
    width: 320,
    height: 480,
    aspect: 'portrait',
  },
  {
    id: 'qatar_banner',
    name: 'Qatar Airways Holidays',
    clickUrl: 'https://qatar.prf.hn/click/camref:1011l3Zpm8/creativeref:1011l142457',
    imgUrl: '/travel-creatives/qatar-2.jpeg',
    width: 728,
    height: 90,
    aspect: 'leaderboard',
  },
  {
    id: 'agoda_travel',
    name: 'Agoda Travel',
    clickUrl: 'https://click.linksynergy.com/fs-bin/click?id=U%2aFY5QEbSS8&offerid=1174709.56&subid=0&type=4',
    imgUrl: '/travel-creatives/agoda.jpeg',
    width: 728,
    height: 90,
    aspect: 'leaderboard',
  },
  {
    id: 'udemy_main',
    name: 'Udemy',
    clickUrl: 'https://trk.udemy.com/c/250422/4029727/39854',
    imgUrl: '/travel-creatives/udemy.jpeg',
    width: 728,
    height: 180,
    aspect: 'leaderboard',
  },
  {
    id: 'udemy_1',
    name: 'Udemy Google AI',
    clickUrl: 'https://trk.udemy.com/c/250422/4029727/39854',
    imgUrl: '/travel-creatives/udemy-1.jpeg',
    width: 728,
    height: 90,
    aspect: 'leaderboard',
  },
  {
    id: 'udemy_2',
    name: 'Udemy Personal Plan',
    clickUrl: 'https://trk.udemy.com/c/250422/4029727/39854',
    imgUrl: '/travel-creatives/udemy-2.jpeg',
    width: 728,
    height: 90,
    aspect: 'leaderboard',
  },
  {
    id: 'marriott_main',
    name: 'Marriott Bonvoy',
    clickUrl: 'https://prf.hn/click/camref:1101l6t3Uw',
    imgUrl: '/travel-creatives/marriott.jpg',
    width: 728,
    height: 90,
    aspect: 'leaderboard',
  },
  {
    id: 'marriott_1',
    name: 'Marriott Bonvoy Brands',
    clickUrl: 'https://prf.hn/click/camref:1101l6t3Uw',
    imgUrl: '/travel-creatives/marriott-1.jpg',
    width: 300,
    height: 250,
    aspect: 'box',
  },
  {
    id: 'marriott_2',
    name: 'Marriott Bonvoy Global',
    clickUrl: 'https://prf.hn/click/camref:1101l6t3Uw',
    imgUrl: '/travel-creatives/marriott-2.jpg',
    width: 728,
    height: 90,
    aspect: 'leaderboard',
  },
  {
    id: 'ae_300x250',
    name: 'American Eagle',
    clickUrl: 'https://prf.hn/click/camref:1011lqIoc/creativeref:1100l41111',
    imgUrl: 'https://creative.prf.hn/source/camref:1011lqIoc/creativeref:1100l41111',
    width: 300,
    height: 250,
    aspect: 'box',
  },
  {
    id: 'ae_728x90',
    name: 'American Eagle',
    clickUrl: 'https://prf.hn/click/camref:1011lqIoc/creativeref:1100l41112',
    imgUrl: 'https://creative.prf.hn/source/camref:1011lqIoc/creativeref:1100l41112',
    width: 728,
    height: 90,
    aspect: 'leaderboard',
  },
  {
    id: 'shopify_banner',
    name: 'Shopify Store',
    clickUrl: 'https://shopify.pxf.io/feelfreak',
    imgUrl: '/travel-creatives/shopify.png',
    width: 728,
    height: 90,
    aspect: 'leaderboard',
  },
  {
    id: 'shopify_portrait',
    name: 'Shopify Start Selling',
    clickUrl: 'https://shopify.pxf.io/feelfreak',
    imgUrl: '/travel-creatives/shopify-1.png',
    width: 640,
    height: 960,
    aspect: 'portrait',
  },
  {
    id: 'shopify_turn_idea',
    name: 'Shopify Business',
    clickUrl: 'https://shopify.pxf.io/feelfreak',
    imgUrl: '/travel-creatives/shopify-2.png',
    width: 640,
    height: 960,
    aspect: 'portrait',
  },
];

interface InFeedSponsorProps {
  index?: number;
  seed?: string | number;
  forcedId?: string;
  category?: string;
  isTravel?: boolean;
  isEduTech?: boolean;
}

export const InFeedSponsorCard: React.FC<InFeedSponsorProps> = ({ index = 0, seed, forcedId }) => {
  // Deterministic seed-based selection for SSR to prevent hydration mismatch
  const getDeterministicCreative = () => {
    if (forcedId) {
      return SPONSOR_CREATIVES.find(c => c.id === forcedId) || SPONSOR_CREATIVES[0];
    }
    const seedVal = typeof seed === 'number' ? seed : typeof seed === 'string' ? seed.charCodeAt(0) + seed.length : index;
    const baseIdx = Math.abs(seedVal + index * 7) % SPONSOR_CREATIVES.length;
    return SPONSOR_CREATIVES[baseIdx] || SPONSOR_CREATIVES[0];
  };

  const [creative, setCreative] = React.useState<SponsorCreative>(getDeterministicCreative);

  // Randomize freely upon client-side mount without triggering SSR error
  React.useEffect(() => {
    if (!forcedId) {
      const randIdx = Math.floor(Math.random() * SPONSOR_CREATIVES.length);
      setCreative(SPONSOR_CREATIVES[randIdx]);
    }
  }, [seed, index, forcedId]);

  return (
    <div 
      className="rounded-2xl border p-3.5 sm:p-4.5 flex flex-col space-y-2.5 shadow-sm overflow-hidden my-2 w-full"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="w-full flex items-center justify-between text-[9px] uppercase font-bold tracking-[0.15em] text-neutral-400 font-mono">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00ADA5] animate-pulse" />
          <span>ADVERTISEMENT</span>
        </span>
      </div>

      <div 
        className="w-full rounded-xl overflow-hidden border p-0 bg-black/5 dark:bg-white/5 flex items-center justify-center transition-transform hover:scale-[1.005]" 
        style={{ borderColor: 'var(--color-border)' }}
      >
        <a
          href={creative.clickUrl}
          rel="sponsored noopener noreferrer"
          target="_blank"
          className="block w-full text-center group"
        >
          <img
            src={creative.imgUrl}
            alt={`${creative.name} Sponsored Creative`}
            className="w-full h-auto object-contain rounded-xl block mx-auto transition-transform duration-300 group-hover:opacity-95"
            loading="lazy"
          />
        </a>
      </div>
    </div>
  );
};
