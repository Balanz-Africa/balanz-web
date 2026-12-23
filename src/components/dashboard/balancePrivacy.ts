import { useSyncExternalStore } from "react";

const KEY = "balanz_hide_balances";
/** What a hidden amount looks like. Fixed length, so it gives nothing away. */
const HIDDEN_AMOUNT = "₦ ••••";

const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false; // Storage is blocked; the switch still works until reload.
  }
}

let hidden = read();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function toggle() {
  hidden = !hidden;
  try {
    localStorage.setItem(KEY, hidden ? "1" : "0");
  } catch {
    // Nothing to do: see read().
  }
  listeners.forEach((listener) => listener());
}

/** One switch for every balance in the dashboard. Remembered in this browser. */
export function useBalancePrivacy() {
  const isHidden = useSyncExternalStore(subscribe, () => hidden, () => false);
  return {
    hidden: isHidden,
    toggle,
    mask: (amount: string) => (isHidden ? HIDDEN_AMOUNT : amount),
  };
}
