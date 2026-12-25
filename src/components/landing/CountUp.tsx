import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "../site/motion";

const naira = (value: number) =>
  `₦${value.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Counts up to an amount in naira, once, when it comes into view. */
export function CountUp({ to }: { to: number }) {
  const still = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (still || !inView) return;
    // Written straight to the page: a React render per frame would be wasted work.
    const counting = animate(0, to, {
      duration: 1.8,
      delay: 0.4,
      ease: EASE_OUT,
      onUpdate: (value) => {
        if (ref.current) ref.current.textContent = naira(value === to ? to : Math.floor(value));
      },
    });
    return () => counting.stop();
  }, [still, inView, to]);

  return (
    <span ref={ref} className="lp-count">
      {naira(still ? to : 0)}
    </span>
  );
}
