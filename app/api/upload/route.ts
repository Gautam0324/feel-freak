import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALLOWED_UPLOAD_TYPES = new Set(['avatar', 'post', 'general', 'video']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.mp4', '.webm', '.mov', '.m4v']);
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-m4v'
]);

export async function POST(request: NextRequest) {
  try {
    const formData: any = await request.formData();
    const file = formData.get('file') as File | null;
    const type = (formData.get('type') as string) || 'general'; // 'avatar' | 'post' | 'general' | 'video'

    if (!file) {
      return NextResponse.json(
        { success: false, error: { message: 'No file provided' } },
        { status: 400 }
      );
    }

    if (!ALLOWED_UPLOAD_TYPES.has(type)) {
      return NextResponse.json(
        { success: false, error: { message: 'Invalid upload type' } },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { success: false, error: { message: 'Unsupported file type. Please upload an image (JPG, PNG, WebP, GIF) or video (MP4, WebM, MOV).' } },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const isVideo = file.type.startsWith('video/');
    const maxLimit = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024; // 50MB for video, 10MB for image

    if (buffer.length > maxLimit) {
      return NextResponse.json(
        { success: false, error: { message: `File exceeds maximum ${isVideo ? '50MB' : '10MB'} size limit` } },
        { status: 400 }
      );
    }

    // AI Vision Moderation Check for images
    if (!isVideo) {
      try {
        const { OpenAIService } = await import('../../../backend/services/openai.service');
        const moderation = await OpenAIService.moderateImage(buffer, file.type);
        if (!moderation.isSafe) {
          return NextResponse.json(
            {
              success: false,
              error: {
                message: moderation.reason || 'Image upload rejected: Image violates platform safety and moderation guidelines.',
                code: 'UNSAFE_IMAGE_CONTENT',
                category: moderation.flaggedCategory
              }
            },
            { status: 422 }
          );
        }
      } catch (modErr: any) {
        console.warn('[Upload Moderation Note]:', modErr?.message);
      }
    }

    // Determine upload directory: public/uploads/<type>
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', type);
    await mkdir(uploadDir, { recursive: true });

    // Generate safe unique filename
    const originalExt = path.extname(file.name) || '.jpg';
    const cleanExt = originalExt.toLowerCase().replace(/[^a-z0-9.]/g, '');
    if (!ALLOWED_EXTENSIONS.has(cleanExt)) {
      return NextResponse.json(
        { success: false, error: { message: 'Unsupported file extension' } },
        { status: 400 }
      );
    }

    const filename = `${type}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}${cleanExt}`;
    const filePath = path.join(uploadDir, filename);

    await writeFile(filePath, buffer);

    const publicUrl = `/uploads/${type}/${filename}`;

    return NextResponse.json({
      success: true,
      data: {
        url: publicUrl,
        filename,
        size: buffer.length,
      },
    });
  } catch (error: any) {
    console.error('Upload Error:', error);
    return NextResponse.json(
      { success: false, error: { message: error.message || 'File upload failed' } },
      { status: 500 }
    );
  }
}
