"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Opens the browser's print dialog, where the receipt can be printed or saved as a PDF. */
export function PrintReceipt() {
  return (
    <Button type="button" variant="outline" className="w-full print:hidden" onClick={() => window.print()}>
      <Printer aria-hidden className="size-4" />
      Print or save receipt
    </Button>
  );
}
