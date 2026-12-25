import { useReducedMotion } from "framer-motion";

// --ease-out and --dur-slow from site.css.
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, margin: "0px 0px -10% 0px" } as const;

/**
 * Props for framer-motion's `m.*` elements: rise 24px and fade in, once, when
 * scrolled to. `order` staggers items that arrive together. Nothing moves for
 * people who ask for reduced motion.
 */
export function useRise() {
  const still = useReducedMotion();
  return (order = 0) =>
    still
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: VIEWPORT,
          transition: { duration: 0.7, ease: EASE_OUT, delay: order * 0.08 },
        };
}

/** Props that animate one value from `from` to `to` when scrolled to. */
export function useGrow() {
  const still = useReducedMotion();
  return <T extends object>(from: T, to: T, order = 0) =>
    still
      ? { initial: false as const, animate: to }
      : {
          initial: from,
          whileInView: to,
          viewport: VIEWPORT,
          transition: { duration: 0.9, ease: EASE_OUT, delay: 0.2 + order * 0.08 },
        };
}
