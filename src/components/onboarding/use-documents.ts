"use client";

import { useRef } from "react";
import { z } from "zod";
import type { OnboardingDocument } from "@/lib/api/types";
import { recordDocument, type StepResult } from "@/lib/onboarding/actions";
import type { DocumentType } from "@/lib/onboarding/files";
import type { UploadedFile } from "./document-upload";

/** `YYYY-MM-DD` from an API date. */
export const day = (iso: string | null | undefined) => iso?.slice(0, 10) ?? "";

/** A form field holding an uploaded file. */
export const uploadedFile = (message: string) =>
  z.custom<UploadedFile>((v) => !!v && typeof v === "object" && "storageKey" in v, message);

/** A document already on file, shown through the private document route. */
export function onFile(doc: OnboardingDocument | undefined): UploadedFile | undefined {
  if (!doc) return undefined;
  const fileName = doc.storageKey.split("/").pop() ?? doc.type.toLowerCase();
  return { storageKey: doc.storageKey, fileName, isImage: !/\.pdf$/i.test(fileName), previewUrl: `/api/documents/${doc.id}` };
}

/**
 * Records uploaded documents as the person continues past a step, skipping
 * ones already recorded unchanged (same file and expiry date).
 */
export function useDocumentRecorder(role: "driver" | "provider", documents: OnboardingDocument[]) {
  const recorded = useRef<Partial<Record<DocumentType, string>>>(
    Object.fromEntries(documents.map((d) => [d.type, `${d.storageKey}|${day(d.expiresAt)}`])),
  );
  const byType = (type: DocumentType) => documents.find((d) => d.type === type);

  /** Records each `[type, file, expiresAt?]` in turn; field errors come back keyed by `fieldFor(type, apiField)`. */
  async function record(
    items: [DocumentType, UploadedFile | undefined, string?][],
    fieldFor: (type: DocumentType, apiField: string) => string,
  ): Promise<StepResult> {
    for (const [type, file, expiresAt] of items) {
      if (!file) continue;
      const key = `${file.storageKey}|${expiresAt ?? ""}`;
      if (recorded.current[type] === key) continue;
      const res = await recordDocument(role, { type, storageKey: file.storageKey, expiresAt: expiresAt || undefined });
      if (!res.ok) {
        const fields = Object.fromEntries(Object.entries(res.fields ?? {}).map(([k, m]) => [fieldFor(type, k), m]));
        return { ...res, fields: Object.keys(fields).length ? fields : { [fieldFor(type, "storageKey")]: res.error } };
      }
      recorded.current[type] = key;
    }
    return { ok: true };
  }

  return { byType, record };
}
