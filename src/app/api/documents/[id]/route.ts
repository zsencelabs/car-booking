import { get } from "@vercel/blob";
import { api, ApiError } from "@/lib/api/server";
import type { OnboardingDocument } from "@/lib/api/types";
import { getSessionUser } from "@/lib/auth/session";

/**
 * Shows an uploaded registration document. The files sit in a private Blob
 * store, so this is the only way to see them: admins can see any, a driver or
 * company only their own.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/documents/[id]">): Promise<Response> {
  const { id } = await ctx.params;
  const user = await getSessionUser();
  if (!user) return new Response("Sign in to view this document.", { status: 401 });

  let storageKey: string | undefined;
  try {
    if (user.role === "admin") {
      storageKey = (await api<OnboardingDocument>(`/admin/documents/${encodeURIComponent(id)}`)).storageKey;
    } else if (user.role === "driver" || user.role === "provider") {
      const own = await api<OnboardingDocument[]>(user.role === "driver" ? "/drivers/me/documents" : "/providers/me/documents");
      storageKey = own.find((d) => d.id === id)?.storageKey;
    }
  } catch (error) {
    if (!(error instanceof ApiError) || error.status >= 500) throw error;
  }
  if (!storageKey) return new Response("Document not found.", { status: 404 });

  const file = await get(storageKey, { access: "private" });
  if (!file || file.statusCode !== 200) return new Response("Document not found.", { status: 404 });
  return new Response(file.stream, {
    headers: {
      "Content-Type": file.blob.contentType,
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
