import { useEffect, useRef, type ReactNode } from "react";
import {
  animate,
  m,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const SPRING = { stiffness: 90, damping: 20, mass: 0.6 };
// Slices behind the phone's face, 2px apart, that read as its solid edge.
const EDGE = Array.from({ length: 13 }, (_, i) => i + 1);

/**
 * Turns the phone in 3D: it sways slowly, swings round as you scroll and leans
 * toward the mouse. CSS transforms only, no 3D library. Flat and still for
 * people who ask for reduced motion. While someone uses the phone it faces them
 * and holds still, so its buttons are easy to hit.
 */
export function Phone3D({ children }: { children: ReactNode }) {
  const still = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);

  const { scrollY } = useScroll();
  const turn = useTransform(scrollY, [0, 650], [-20, 16]);
  const mouseX = useMotionValue(0); // -1 (left) to 1 (right)
  const mouseY = useMotionValue(0);
  const sway = useMotionValue(0);
  const loose = useMotionValue(1); // 0 while the phone is being used

  const rotateY = useSpring(
    useTransform(() => loose.get() * (turn.get() + mouseX.get() * 12 + sway.get() * 4)),
    SPRING,
  );
  const rotateX = useSpring(
    useTransform(() => loose.get() * (7 - mouseY.get() * 7 + sway.get() * 1.5)),
    SPRING,
  );
  const shineX = useTransform(rotateY, [-35, 35], [-20, 120]);
  const shine = useMotionTemplate`linear-gradient(105deg, transparent ${useTransform(shineX, (x) => x - 22)}%, rgb(255 255 255 / 0.22) ${shineX}%, transparent ${useTransform(shineX, (x) => x + 22)}%)`;

  useEffect(() => {
    if (still || !inView) return;
    const swaying = animate(sway, [0, 1, 0, -1, 0], {
      duration: 9,
      repeat: Infinity,
      ease: "easeInOut",
    });
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      mouseX.set((event.clientX / window.innerWidth) * 2 - 1);
      mouseY.set((event.clientY / window.innerHeight) * 2 - 1);
    };
    // Touch has no hover: a tap on the phone holds it, a tap elsewhere lets go.
    const tap = (event: PointerEvent) =>
      loose.set(ref.current?.contains(event.target as Node) ? 0 : 1);
    window.addEventListener("pointermove", follow, { passive: true });
    window.addEventListener("pointerdown", tap, { passive: true });
    return () => {
      swaying.stop();
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerdown", tap);
    };
  }, [still, inView, sway, mouseX, mouseY, loose]);

  if (still) return <div className="lp-phone-spot">{children}</div>;

  return (
    <div className="lp-phone-spot" ref={ref}>
      <m.div
        className="lp-phone-3d"
        style={{ rotateX, rotateY }}
        onPointerEnter={() => loose.set(0)}
        onPointerLeave={(event) => event.pointerType === "mouse" && loose.set(1)}
        onFocus={() => loose.set(0)}
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (next && !event.currentTarget.contains(next as Node)) loose.set(1);
        }}
      >
        {EDGE.map((n) => (
          <i key={n} className="lp-phone-edge" style={{ transform: `translateZ(${n * -2}px)` }} />
        ))}
        {children}
        <m.i className="lp-phone-shine" style={{ background: shine }} />
      </m.div>
    </div>
  );
}
