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
    const contentType = request.headers.get('content-type') || '';
    let buffer: Buffer;
    let type = 'general';
    let mimeType = 'image/jpeg';
    let fileExtension = '.jpg';

    if (contentType.includes('application/json')) {
      const jsonBody = await request.json();
      type = jsonBody.type || 'general';
      const base64Data = jsonBody.base64 || jsonBody.image || jsonBody.data;

      if (!base64Data) {
        return NextResponse.json(
          { success: false, error: { message: 'No image data provided' } },
          { status: 400 }
        );
      }

      // Check if it's data URI scheme e.g. data:image/png;base64,....
      const match = base64Data.match(/^data:([^;]+);base64,(.+)$/);
      let rawBase64 = base64Data;
      if (match) {
        mimeType = match[1];
        rawBase64 = match[2];
      } else if (jsonBody.mimeType) {
        mimeType = jsonBody.mimeType;
      }

      buffer = Buffer.from(rawBase64, 'base64');
      fileExtension = mimeType === 'image/png' ? '.png' : mimeType === 'image/webp' ? '.webp' : '.jpg';
    } else {
      const formData: any = await request.formData();
      const file = formData.get('file') as File | null;
      type = (formData.get('type') as string) || 'general'; // 'avatar' | 'post' | 'general' | 'video'

      if (!file) {
        return NextResponse.json(
          { success: false, error: { message: 'No file provided' } },
          { status: 400 }
        );
      }

      mimeType = file.type;
      fileExtension = path.extname(file.name) || '.jpg';
      const bytes = await file.arrayBuffer();
      buffer = Buffer.from(bytes);
    }

    if (!ALLOWED_UPLOAD_TYPES.has(type)) {
      return NextResponse.json(
        { success: false, error: { message: 'Invalid upload type' } },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { success: false, error: { message: 'Unsupported file type. Please upload an image (JPG, PNG, WebP, GIF) or video (MP4, WebM, MOV).' } },
        { status: 400 }
      );
    }

    const isVideo = mimeType.startsWith('video/');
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
        const moderation = await OpenAIService.moderateImage(buffer, mimeType);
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
    const cleanExt = fileExtension.toLowerCase().replace(/[^a-z0-9.]/g, '');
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
