import { Fragment } from "react";

/** Render "x^5" and "10^-3" with real superscripts. Everything else stays plain text. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\^\(?-?[\d.]+\)?)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("^") ? <sup key={i}>{part.slice(1).replace(/[()]/g, "").replace("-", "−")}</sup> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}
