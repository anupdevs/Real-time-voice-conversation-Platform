import { MAX_FILE_SIZE } from '@/lib/constants';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextResponse } from 'next/server';
import { auth } from "@clerk/nextjs/server"

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      token: process.env.BLOB_READ_WRITE_TOKEN,
      body,
      request,
      onBeforeGenerateToken: async () => {
        const { userId } = await auth();

        if (!userId) {
          throw new Error("Unauthorized")
        }
        return {
          allowedContentTypes: ['application/pdf', 'image/jpeg', 'image.png', 'image.webp'],
          addRandomSuffix: true,
          maximumSizeInBytes: MAX_FILE_SIZE,
          totalPayload: JSON.stringify({ userId })
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        console.log('File uploaded to blob: ', blob.url);

        const payload = tokenPayload ? JSON.parse(tokenPayload) : null
        const userId = payload?.userId; 
        //TODO: Posthog
      }
    });
    return NextResponse.json(jsonResponse)


  } catch (error) {
    const message = error instanceof Error ? error.message : "An unknown error occured";
    const status = message.includes('Unauthorised') ? 401 : 500;
    return NextResponse.json({ error: message }, { status });

  }
}
