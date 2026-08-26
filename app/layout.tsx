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
  verification: {
    google: 'v5IzTgz1_Ag7vQkpOJzOCyDwdhIkhUXI-RCAieT6Uq4',
  },
  openGraph: {
    title: 'FeelFreak',
    description: 'High-conviction debate platform. Drop hot takes. Win battles.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FeelFreak',
    description: 'High-conviction debate platform. Drop hot takes. Win battles.',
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
              gtag('config', 'G-VTFFDF270R');
            `,
          }}
        />

        {/* Microsoft Clarity (y7s87udo1h) */}
        <Script
          id="clarity-init"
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

        {/* Theme Initializer */}
        <Script
          id="theme-initializer"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('feelfreak_theme_preference');
                  var theme = stored || 'light';
                  var resolved = theme;
                  if (theme === 'system') {
                    resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  document.documentElement.setAttribute('data-theme', resolved);
                  if (resolved === 'dark') {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                  } else {
                    document.documentElement.classList.add('light');
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
