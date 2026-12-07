import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getSessionUser } from "@/lib/auth/session";
import { DOCUMENT_CONTENT_TYPES, MAX_UPLOAD_BYTES, SELFIE_CONTENT_TYPES } from "@/lib/onboarding/files";

/**
 * Hands the browser a short-lived token to upload one onboarding file straight
 * to the private Blob store (so large files skip this server). Only a signed-in
 * driver, only into their own folder, and only images or PDFs up to 10 MB.
 */
export async function POST(request: Request): Promise<Response> {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const user = await getSessionUser();
        if (!user || user.role !== "driver" || !user.driverId) throw new UploadError("Sign in as a driver to upload documents.");
        const match = pathname.match(new RegExp(`^drivers/${user.driverId}/(selfie|insurance)\\.[a-z0-9]{2,5}$`));
        if (!match) throw new UploadError("That file can't be uploaded here.");
        return {
          allowedContentTypes: match[1] === "selfie" ? SELFIE_CONTENT_TYPES : DOCUMENT_CONTENT_TYPES,
          maximumSizeInBytes: MAX_UPLOAD_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return Response.json(json);
  } catch (error) {
    const message = error instanceof UploadError ? error.message : "The upload couldn't start. Try again.";
    if (!(error instanceof UploadError)) console.error("Upload token failed:", error);
    return Response.json({ error: message }, { status: 400 });
  }
}

class UploadError extends Error {}
