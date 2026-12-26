import { useEffect, useRef } from "react";
import type { AccountNumber } from "../../types/balanz";
import { useLoader } from "./useLoader";

/** Look again while it's being made: every 5 seconds, for about 2 minutes. */
const CHECK_EVERY_MS = 5_000;
const MAX_CHECKS = 24;

/** The person's own permanent account number, or why there isn't one yet. */
export function useAccountNumber(api: <T>(path: string) => Promise<T>) {
  const { data, loading, reload, setData } = useLoader(
    () => api<AccountNumber>("/funding/account"),
    [api],
  );
  const checks = useRef(0);

  useEffect(() => {
    if (data?.status !== "creating" || checks.current >= MAX_CHECKS) return;
    const timer = window.setTimeout(() => {
      checks.current += 1;
      // Asked quietly: a failed look must not hide what's shown. A new object
      // each time, so this effect runs again.
      api<AccountNumber>("/funding/account").then(setData, () => setData({ ...data }));
    }, CHECK_EVERY_MS);
    return () => window.clearTimeout(timer);
  }, [api, data, setData]);

  return { account: data, loading, reload };
}
