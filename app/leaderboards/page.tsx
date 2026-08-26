import App from '../../src/App';
import { getInitialServerData } from '../../src/lib/server-data';

export const revalidate = 10;

export default async function LeaderboardsPage() {
  const initialData = await getInitialServerData();
  return <App initialData={initialData} initialTab="leaderboards" />;
}

