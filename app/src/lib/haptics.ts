// Haptic taps from a web page. Android: the Vibration API. iOS Safari has no Vibration API,
// but toggling a native switch input (iOS 18+) plays the system tap, so we click a hidden one.
// shortcut: iOS gives one light tap only (no patterns); a native shell would be needed for richer haptics.
let toggle: HTMLLabelElement | null = null;

function iosTap() {
  if (!toggle) {
    toggle = document.createElement("label");
    toggle.ariaHidden = "true";
    toggle.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9px";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    input.tabIndex = -1;
    toggle.append(input);
    document.body.append(toggle);
  }
  toggle.click();
}

export function haptic(kind: "tap" | "success" | "error" = "tap") {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches && kind === "tap") return;
  const pattern = kind === "error" ? [40, 60, 40, 60, 40] : kind === "success" ? [20, 80, 30] : 10;
  if (navigator.vibrate?.(pattern)) return;
  iosTap();
  if (kind !== "tap") setTimeout(iosTap, 120); // a second tap reads as "something happened"
}
