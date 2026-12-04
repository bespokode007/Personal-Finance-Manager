"use client";
import { useState } from "react";
import { haptic } from "@/lib/haptics";

// Re-mounts on every navigation, so each screen eases in. Right after a correct PIN it plays the unlock instead.
export default function Template({ children }: { children: React.ReactNode }) {
  const [unlock] = useState(() => {
    try {
      if (typeof window === "undefined" || !sessionStorage.getItem("om.unlock")) return false;
      sessionStorage.removeItem("om.unlock");
      haptic("success");
      return true;
    } catch {
      return false;
    }
  });
  return <div className={unlock ? "unlock-in" : "page-in"}>{children}</div>;
}
