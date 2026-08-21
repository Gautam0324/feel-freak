import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const formData: any = await request.formData();
    const file = formData.get('file') as File | null;
    const type = (formData.get('type') as string) || 'general'; // 'avatar' | 'post' | 'general'

    if (!file) {
      return NextResponse.json(
        { success: false, error: { message: 'No file provided' } },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Validate size (max 8MB)
    if (buffer.length > 8 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: { message: 'File exceeds maximum 8MB size limit' } },
        { status: 400 }
      );
    }

    // Determine upload directory: public/uploads/<type>
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', type);
    await mkdir(uploadDir, { recursive: true });

    // Generate safe unique filename
    const originalExt = path.extname(file.name) || '.jpg';
    const cleanExt = originalExt.toLowerCase().replace(/[^a-z0-9.]/g, '');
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
