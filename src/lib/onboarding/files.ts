/** Rules for the files drivers upload during onboarding, shared by the upload route and the form. */
export const DOCUMENT_CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "application/pdf"];
export const SELFIE_CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export type DriverDocumentType = "SELFIE" | "INSURANCE";

/** The Blob pathname a driver's file is uploaded to (Blob adds a random suffix before the extension). */
export function documentPathname(driverId: string, type: DriverDocumentType, fileName: string) {
  const ext = fileName.match(/\.([a-z0-9]{2,5})$/i)?.[1]?.toLowerCase() ?? "bin";
  return `drivers/${driverId}/${type.toLowerCase()}.${ext}`;
}
