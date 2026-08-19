import type { Metadata } from 'next';
import './globals.css';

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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
