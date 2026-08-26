import App from '../../src/App';
import { getInitialServerData } from '../../src/lib/server-data';

export const revalidate = 10;

export default async function ProfilePage() {
  const initialData = await getInitialServerData();
  return <App initialData={initialData} initialTab="profile" />;
}

