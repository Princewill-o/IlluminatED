"use client";

import { useState } from "react";

import { signInWithApple } from "@/lib/account/actions";

type AppleBridge = { postMessage: (request: { nonce: string }) => Promise<{ token?: string; cancelled?: boolean }> };
const bridge = () => (window as unknown as { webkit?: { messageHandlers?: { apple?: AppleBridge } } }).webkit?.messageHandlers?.apple;
const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

/** In the iPhone app only: opens Apple's own sign-in sheet, then signs in with the token it returns. */
export function AppleButton({ next, label = "Continue with Apple" }: { next: string; label?: string }) {
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({});
  const signIn = async () => {
    const apple = bridge();
    if (!apple) return setState({ error: "Update the app to sign in with Apple, or use your email and password." });
    setState({ busy: true });
    try {
      // Apple signs the hash; Supabase is sent the original. A stolen token is no use without it.
      const nonce = hex(crypto.getRandomValues(new Uint8Array(32)));
      const hashed = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce))));
      const reply = await apple.postMessage({ nonce: hashed });
      if (reply.cancelled || !reply.token) return setState({});
      const result = await signInWithApple(reply.token, nonce, next);
      if (result?.error) setState({ error: result.error });
    } catch (error) {
      // A successful sign-in leaves this page by redirecting, which Next.js signals by throwing.
      if (error instanceof Error && "digest" in error) throw error;
      setState({ error: "Apple sign-in didn't finish. Try again, or use your email and password." });
    }
  };
  return (
    <div>
      <button type="button" disabled={state.busy} onClick={() => void signIn()} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-black text-[17px] font-semibold text-white disabled:opacity-60 dark:bg-white dark:text-black">
        {/* The Apple mark in Apple's system font. This button only ever shows on an iPhone or iPad. */}
        <span aria-hidden className="text-xl leading-none" style={{ fontFamily: "-apple-system" }}>{"\uF8FF"}</span>
        {state.busy ? "Opening Apple…" : label}
      </button>
      {state.error && <p role="alert" className="text-destructive mt-2 text-sm">{state.error}</p>}
    </div>
  );
}
