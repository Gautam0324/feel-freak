import App from '../src/App';
import { getInitialServerData } from '../src/lib/server-data';

export const revalidate = 10; // Revalidate every 10 seconds for dynamic freshness

export default async function Page() {
  const initialData = await getInitialServerData();
  return <App initialData={initialData} initialTab="hq" />;
}

