import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const files: string[] = [];

    for (const [, value] of form.entries()) {
      const fileObj = value as any;
      if (fileObj && typeof fileObj === 'object' && typeof fileObj.arrayBuffer === 'function' && fileObj.size > 0) {
        const fileBuffer = Buffer.from(await fileObj.arrayBuffer());
        const fileExt = (fileObj.name || 'png').split('.').pop() || 'png';
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
        const { error: uploadError } = await supabaseServer.storage
          .from('pictures')
          .upload(fileName, fileBuffer, {
            contentType: fileObj.type || 'image/png',
          });
        if (uploadError) throw uploadError;
        const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/pictures/${fileName}`;
        files.push(publicUrl);
      }
    }

    if (files.length === 0) {
      return NextResponse.json({ success: false, error: 'No valid file received by server.' }, { status: 400 });
    }

    return NextResponse.json({ success: true, files }, { status: 200 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ success: false, error: (error as any).message }, { status: 500 });
  }
}
