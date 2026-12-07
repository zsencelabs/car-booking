"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { googleSignIn } from "@/lib/auth/actions";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

/** The parts of Google Identity Services this button uses. */
type GoogleId = {
  initialize(options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
    ux_mode?: "popup" | "redirect";
    context?: "signin" | "signup" | "use";
    itp_support?: boolean;
  }): void;
  renderButton(
    parent: HTMLElement,
    options: { type?: "standard"; theme?: "outline" | "filled_black"; size?: "large"; text?: "continue_with" | "signup_with" | "signin_with"; shape?: "pill"; width?: number; logo_alignment?: "center" | "left" },
  ): void;
};
declare global {
  interface Window { google?: { accounts: { id: GoogleId } } }
}

/** Whether "Sign in with Google" is set up (the client id is configured). */
export const googleEnabled = !!CLIENT_ID;

/**
 * Google's own "Continue with Google" button. The ID token Google returns is
 * checked by the API, which signs in, links or creates the account; new
 * accounts get `role`. Renders nothing until a client id is configured.
 */
export function GoogleButton({ role = "CUSTOMER", next, context = "signin" }: {
  role?: "CUSTOMER" | "DRIVER" | "PROVIDER";
  next?: string | null;
  context?: "signin" | "signup";
}) {
  const router = useRouter();
  const holder = useRef<HTMLDivElement>(null);
  // Set by the script's onReady, which also fires on later mounts once it's loaded.
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  // The latest props, read by Google's callback (registered once per render of the button).
  const latest = useRef({ role, next });
  useEffect(() => { latest.current = { role, next }; }, [role, next]);

  const onCredential = useCallback(({ credential }: { credential: string }) => {
    setError(undefined);
    startTransition(async () => {
      const res = await googleSignIn({ idToken: credential, ...latest.current });
      if (!res.ok) return setError(res.error);
      router.push(res.path);
      router.refresh();
    });
  }, [router]);

  useEffect(() => {
    const el = holder.current;
    const gis = window.google?.accounts.id;
    if (!ready || !el || !gis || !CLIENT_ID) return;
    gis.initialize({ client_id: CLIENT_ID, callback: onCredential, ux_mode: "popup", context, itp_support: true });
    // Google's button takes a pixel width (max 400), so match the form's.
    const draw = () => {
      el.replaceChildren();
      gis.renderButton(el, {
        type: "standard", theme: "outline", size: "large", shape: "pill", logo_alignment: "center",
        text: context === "signup" ? "signup_with" : "continue_with",
        width: Math.min(400, Math.max(200, Math.round(el.getBoundingClientRect().width))),
      });
    };
    draw();
    const resize = new ResizeObserver(() => draw());
    resize.observe(el);
    return () => resize.disconnect();
  }, [ready, context, onCredential]);

  if (!CLIENT_ID) return null;

  return (
    <div className="space-y-2">
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setReady(true)} />
      <div className="relative flex min-h-11 justify-center">
        <div ref={holder} className="w-full [&>div]:mx-auto" />
        {(!ready || pending) && (
          <div className="absolute inset-0 grid place-items-center rounded-full border bg-background text-sm text-muted-foreground">
            {pending ? <span className="inline-flex items-center gap-2"><Loader2 aria-hidden className="size-4 animate-spin" />Signing in with Google…</span> : "Continue with Google"}
          </div>
        )}
      </div>
      {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}

/** "or" between the Google button and the email form. Hidden when Google isn't set up. */
export function OrDivider() {
  if (!CLIENT_ID) return null;
  return (
    <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
      <span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" />
    </div>
  );
}
