import "server-only";
import { api } from "@/lib/api/server";
import type { PaymentConfig } from "@/lib/api/types";

/** How riders pay right now, or null if the API can't say (treated as no online payment). */
export async function getPaymentConfig(): Promise<PaymentConfig | null> {
  try {
    return await api<PaymentConfig>("/payments/config", { auth: false });
  } catch {
    return null;
  }
}
