"use client";
import { useEffect } from "react";
import { lock } from "@/lib/actions";

const LIMIT = 5 * 60 * 1000;

// Locks the app after 5 minutes without a tap or key, including time spent in the background.
export function IdleLock() {
  useEffect(() => {
    let last = Date.now();
    let timer = setTimeout(() => lock(), LIMIT);
    const touch = () => {
      last = Date.now();
      clearTimeout(timer);
      timer = setTimeout(() => lock(), LIMIT);
    };
    // Phones pause timers in the background, so check the clock when the app comes back.
    const back = () => {
      if (document.visibilityState === "visible" && Date.now() - last >= LIMIT) lock();
    };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    document.addEventListener("visibilitychange", back);
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, touch));
      document.removeEventListener("visibilitychange", back);
    };
  }, []);
  return null;
}
