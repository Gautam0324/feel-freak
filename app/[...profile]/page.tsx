import App from '../../src/App';
import { getInitialServerData } from '../../src/lib/server-data';

export const revalidate = 10;

export default async function CatchAllProfilePage({ params }: { params: Promise<{ profile?: string[] }> }) {
  const resolvedParams = await params;
  const segments = resolvedParams?.profile || [];
  const firstSegment = segments[0] || '';
  const decoded = decodeURIComponent(firstSegment);

  let targetUsername: string | undefined = undefined;
  if (decoded.startsWith('@')) {
    targetUsername = decoded.replace(/^@/, '');
  } else if (decoded === 'user' && segments[1]) {
    targetUsername = decodeURIComponent(segments[1]).replace(/^@/, '');
  }

  const initialData = await getInitialServerData();
  return <App initialData={initialData} initialTab="profile" initialUsername={targetUsername} />;
}
