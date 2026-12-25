import { useEffect, useRef, type RefObject } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "../site/motion";
import { naira } from "./sampleData";

/**
 * An amount in naira that counts to its new value when it changes, and up from
 * zero the first time it comes into view. `shown` remembers where it had got to,
 * so leaving the screen and coming back doesn't start again.
 */
export function CountUp({ to, shown }: { to: number; shown: RefObject<number> }) {
  const still = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (still || !inView || shown.current === to) return;
    const first = shown.current === 0;
    // Written straight to the page: a React render per frame would be wasted work.
    const counting = animate(shown.current, to, {
      duration: first ? 1.8 : 0.9,
      delay: first ? 0.4 : 0.15,
      ease: EASE_OUT,
      onUpdate: (value) => {
        shown.current = value === to ? to : Math.floor(value);
        if (ref.current) ref.current.textContent = naira(shown.current, true);
      },
    });
    return () => counting.stop();
  }, [still, inView, to, shown]);

  return (
    <span ref={ref} className="lp-count">
      {naira(still ? to : shown.current, true)}
    </span>
  );
}
