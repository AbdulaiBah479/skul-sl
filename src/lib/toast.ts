export type Tone = "ok" | "info" | "warn";
/** Show a short message at the bottom of the screen. Safe to call from anywhere in the browser. */
export function toast(message: string, tone: Tone = "ok") {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("skul-toast", { detail: { message, tone } }));
}
