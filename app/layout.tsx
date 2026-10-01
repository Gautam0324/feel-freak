import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'FeelFreak — High-Conviction Debate Platform',
  description:
    'FeelFreak is the ultimate arena for high-stakes debates, hot takes, 1v1 battles, and prediction markets. Earn Freak Points and climb the leaderboard.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', type: 'image/png' },
      { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: '/favicon.png',
    shortcut: '/favicon.ico',
  },
  verification: {
    google: 'v5IzTgz1_Ag7vQkpOJzOCyDwdhIkhUXI-RCAieT6Uq4',
  },
  openGraph: {
    title: 'FeelFreak',
    description: 'High-conviction debate platform. Drop hot takes. Win battles.',
    type: 'website',
    images: ['/favicon.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FeelFreak',
    description: 'High-conviction debate platform. Drop hot takes. Win battles.',
    images: ['/favicon.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Great+Vibes&family=Pacifico&display=swap" rel="stylesheet" />
        {/* Google Site Verification */}
        <meta name="google-site-verification" content="v5IzTgz1_Ag7vQkpOJzOCyDwdhIkhUXI-RCAieT6Uq4" />

        {/* Google Analytics (GA4: G-VTFFDF270R) */}
        <Script strategy="afterInteractive" src="https://www.googletagmanager.com/gtag/js?id=G-VTFFDF270R" />
        <Script
          id="google-analytics-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-VTFFDF270R', {
                page_path: window.location.pathname,
                send_page_view: true
              });
            `,
          }}
        />

        {/* Microsoft Clarity (Tag: y7s87udo1h) */}
        <Script
          id="microsoft-clarity-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "y7s87udo1h");
            `,
          }}
        />

        {/* LLM Structured Discovery Metadata */}
        <link rel="alternate" type="text/plain" href="/llm.txt" title="LLM Context Documentation" />
        <meta name="ai-site-description" content="FeelFreak is a real-time viral arena for binary and multi-sided debates, high-stakes hot takes, and community prediction duels." />
      </head>
      <body className="min-h-screen bg-bg-primary text-text-primary antialiased font-sans transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
