import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'FeelFreak — High-Conviction Debate Platform',
  description:
    'FeelFreak is the ultimate arena for high-stakes debates, hot takes, 1v1 battles, and prediction markets. Earn Freak Points and climb the leaderboard.',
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
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <head>
        <script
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
      <body className="theme-transition">{children}</body>
    </html>
  );
}
