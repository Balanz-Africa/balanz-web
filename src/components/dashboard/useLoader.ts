import { useCallback, useEffect, useState } from "react";

/**
 * Load data for a page section. Ignores a response that arrives after a newer
 * request started (fast navigation, React strict-mode double effects), so an
 * old error can never overwrite fresh data or vice versa.
 */
export function useLoader<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let outdated = false;
    setLoading(true);
    setError("");
    load()
      .then((result) => {
        if (outdated) return;
        setData(result);
        setLoading(false);
      })
      .catch((err) => {
        if (outdated) return;
        setError(err instanceof Error ? err.message : "Something went wrong");
        setLoading(false);
      });
    return () => {
      outdated = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, retryKey]);

  const reload = useCallback(() => setRetryKey((k) => k + 1), []);
  return { data, error, loading, reload, setData };
}
