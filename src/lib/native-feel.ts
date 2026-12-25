export type Feel = "tap" | "step" | "success";

/** A small tap you can feel in the iPhone app. Does nothing in a browser. */
export function nativeFeel(kind: Feel) {
  if (typeof window === "undefined") return;
  try {
    (window as unknown as { webkit?: { messageHandlers?: { feel?: { postMessage: (kind: Feel) => void } } } }).webkit?.messageHandlers?.feel?.postMessage(kind);
  } catch { /* Not in the app. */ }
}
