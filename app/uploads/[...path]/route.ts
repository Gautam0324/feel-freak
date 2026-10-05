import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import mime from 'mime-types';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: segments } = await context.params;
    if (!segments || segments.length === 0) {
      return new NextResponse('File not found', { status: 404 });
    }

    const safePath = path.join(process.cwd(), 'public', 'uploads', ...segments);
    
    // Prevent path traversal attacks
    const uploadsRoot = path.join(process.cwd(), 'public', 'uploads');
    if (!safePath.startsWith(uploadsRoot)) {
      return new NextResponse('Forbidden', { status: 403 });
    }

    try {
      const fileBuffer = await readFile(safePath);
      const contentType = (mime.lookup(safePath) as string) || 'image/jpeg';

      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    } catch {
      // Graceful fallback to rich sports/topic image instead of 404 broken image
      const fallbackUrl = 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80';
      return NextResponse.redirect(fallbackUrl, { status: 307 });
    }
  } catch (error) {
    return NextResponse.redirect('https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80', { status: 307 });
  }
}
