import type { ReactNode } from "react";

/**
 * The Balanz loader: the logo builds itself (bars rise, swoosh draws, dot pops)
 * and loops. The animation lives inside /balanz-loader.svg, so it works as a
 * plain <img> and honours prefers-reduced-motion. The app's
 * src/components/atoms/BalanzLoader.tsx plays the same timeline.
 */
export function BalanzLoader({
  size = 96,
  label,
  hint,
  className,
}: {
  /** Width in px (height follows the 5:4 logo box). */
  size?: number;
  /** What's happening, e.g. "Sending ₦5,000…". Read out to screen readers. */
  label?: ReactNode;
  hint?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className ? `bz-loader ${className}` : "bz-loader"} role="status" aria-live="polite">
      <img src="/balanz-loader.svg" width={size} height={Math.round((size * 64) / 80)} alt="" aria-hidden />
      {label ? <strong className="bz-loader-label">{label}</strong> : <span className="bz-sr">Loading</span>}
      {hint && <span className="s-caption">{hint}</span>}
    </div>
  );
}
