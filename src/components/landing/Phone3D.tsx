import {
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  animate,
  m,
  useAnimationFrame,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

// A little under critical damping, so the phone has weight and settles.
const BODY = { stiffness: 70, damping: 12 };
const STEP = 1 / 120; // seconds
const PRESS = { stiffness: 320, damping: 22, mass: 0.7 };
/** How much it still moves on its own while someone is using it. */
const IN_USE = 0.12;
const DEG_PER_PX = 0.55;

// The frame is a real wall round the phone: four straight sides, and each
// corner bent out of flat facets. --r (corner radius) and --d (depth) are set
// in site.css, so the sizes follow the phone's.
const FACETS = 7;
const CORNERS = [0, 1, 2, 3].flatMap((corner) =>
  Array.from({ length: FACETS }, (_, i): CSSProperties => {
    const angle = ((corner * 90 + ((i + 0.5) * 90) / FACETS) * Math.PI) / 180;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    // Lit from above: brighter where the frame faces up.
    const light = Math.round(26 - y * 22);
    const across = (v: number) =>
      v > 0
        ? `calc(100% - var(--r) + var(--r) * ${v.toFixed(4)})`
        : `calc(var(--r) + var(--r) * ${v.toFixed(4)})`;
    return {
      left: across(x),
      top: across(y),
      width: `calc(var(--r) * ${(2 * Math.tan(Math.PI / 4 / FACETS)).toFixed(4)} + 1px)`,
      transform: `translate(-50%, -50%) translateZ(calc(var(--d) / -2)) rotateZ(${(angle * 180) / Math.PI + 90}deg) rotateX(90deg)`,
      "--light": `${light}%`,
    } as CSSProperties;
  }),
);

// Side buttons: [side, distance from the top, length].
const KEYS = [
  ["left", 128, 28],
  ["left", 178, 50],
  ["left", 240, 50],
  ["right", 196, 78],
] as const;

function Frame() {
  return (
    <>
      <i className="lp-phone-wall is-top" />
      <i className="lp-phone-wall is-bottom" />
      <i className="lp-phone-wall is-left" />
      <i className="lp-phone-wall is-right" />
      {CORNERS.map((style, i) => (
        <i key={i} className="lp-phone-wall is-corner" style={style} />
      ))}
      {KEYS.map(([side, top, height]) => (
        <span key={`${side}${top}`} className={`lp-phone-key is-${side}`} style={{ top, height }}>
          <i />
          <i />
          <i />
        </span>
      ))}
      <div className="lp-phone-back">
        <span className="lp-phone-cameras">
          <i />
          <i />
          <i />
          <b />
        </span>
        <img src="/icon.png" alt="" />
      </div>
    </>
  );
}

/**
 * The phone as an object you can handle. It floats a little, swings round as you
 * scroll, leans toward the mouse, dips where it is pressed, and can be dragged
 * or flicked round to see its back. While someone uses it, it faces them and
 * almost holds still, so its buttons are easy to hit. CSS transforms only, no 3D
 * library. Flat and still for people who ask for reduced motion.
 */
export function Phone3D({ children }: { children: ReactNode }) {
  const still = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);

  const { scrollY } = useScroll();
  const turn = useTransform(scrollY, [0, 650], [-24, 14]);
  const mouseX = useMotionValue(0); // -1 (left) to 1 (right)
  const mouseY = useMotionValue(0);
  const clock = useMotionValue(0); // seconds in view
  const loose = useMotionValue(1); // IN_USE while the phone is being used
  const drag = useMotionValue(0); // degrees
  const pressX = useSpring(0, PRESS);
  const pressY = useSpring(0, PRESS);
  const push = useSpring(1, PRESS);

  // Where the phone has got to on its way to where it should be.
  const leanX = useMotionValue(7);
  const leanY = useMotionValue(-20);
  const free = useMotionValue(1);
  const pace = useRef({ leanX: 0, leanY: 0, free: 0 });

  // Two waves that never line up, so the drift doesn't read as a loop.
  const drift = (speed: number, offset: number) => {
    const t = clock.get();
    return Math.sin(t * speed + offset) * 0.65 + Math.sin(t * speed * 1.71 + offset * 2) * 0.35;
  };

  // One spring of our own instead of useSpring: its goal moves every frame, and
  // useSpring restarts each time from a guessed speed, which on a slow phone can
  // throw the whole thing round. Small fixed steps can't run away.
  useAnimationFrame((_, delta) => {
    if (still || !inView) return;
    const seconds = Math.min(delta, 64) / 1000;
    clock.set(clock.get() + seconds);
    const hold = loose.get();
    const steps = Math.ceil(seconds / STEP);
    const spring = (value: MotionValue<number>, of: keyof typeof pace.current, goal: number) => {
      let at = value.get();
      let speed = pace.current[of];
      for (let i = 0; i < steps; i++) {
        speed += (BODY.stiffness * (goal - at) - BODY.damping * speed) * (seconds / steps);
        at += speed * (seconds / steps);
      }
      pace.current[of] = speed;
      value.set(at);
    };
    spring(leanY, "leanY", hold * (turn.get() + mouseX.get() * 12 + drift(0.62, 0) * 5));
    spring(leanX, "leanX", hold * (7 - mouseY.get() * 8 + drift(0.47, 1) * 2.5));
    spring(free, "free", hold);
  });

  const rotateY = useTransform(() => leanY.get() + drag.get() + pressX.get() * 5);
  const rotateX = useTransform(() => leanX.get() - pressY.get() * 4);
  const rotateZ = useTransform(() => leanY.get() * -0.07 + free.get() * drift(0.39, 2) * 0.8);
  const y = useTransform(() => free.get() * drift(0.8, 3) * 7);

  // The light stays put while the phone turns under it.
  const glare = useTransform(rotateY, (deg) => 50 + (((deg + 180) % 360 + 360) % 360 - 180) * 2.1);
  const shine = useMotionTemplate`linear-gradient(108deg, transparent ${useTransform(glare, (x) => x - 34)}%, rgb(255 255 255 / 0.1) ${useTransform(glare, (x) => x - 12)}%, rgb(255 255 255 / 0.26) ${glare}%, rgb(255 255 255 / 0.06) ${useTransform(glare, (x) => x + 3)}%, transparent ${useTransform(glare, (x) => x + 26)}%)`;

  // The shadow thins as the phone turns side-on, and tightens as it sinks.
  const width = useTransform(() => {
    const deg = (rotateY.get() * Math.PI) / 180;
    return Math.max(0.14, Math.abs(Math.cos(deg)));
  });
  const fade = useTransform(width, [0.35, 0.8], [0, 1]);
  const castX = useTransform(() => -20 * Math.sin((rotateY.get() * Math.PI) / 180));
  const floor = useTransform(y, [-7, 7], [0.55, 0.9]);

  useEffect(() => {
    if (still || !inView) return;
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      mouseX.set((event.clientX / window.innerWidth) * 2 - 1);
      mouseY.set((event.clientY / window.innerHeight) * 2 - 1);
    };
    // Touch has no hover: a tap on the phone holds it, a tap elsewhere lets go.
    const tap = (event: PointerEvent) =>
      loose.set(ref.current?.contains(event.target as Node) ? IN_USE : 1);
    window.addEventListener("pointermove", follow, { passive: true });
    window.addEventListener("pointerdown", tap, { passive: true });
    return () => {
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerdown", tap);
    };
  }, [still, inView, mouseX, mouseY, loose]);

  // Dragging. It only starts after a few pixels, so taps still reach the app.
  const grip = useRef<{ id: number; x: number; from: number; dragging: boolean } | null>(null);
  const dragged = useRef(false);

  const press = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !event.isPrimary) return;
    dragged.current = false;
    grip.current = { id: event.pointerId, x: event.clientX, from: drag.get(), dragging: false };
    const box = event.currentTarget.getBoundingClientRect();
    pressX.set(((event.clientX - box.left) / box.width) * 2 - 1);
    pressY.set(((event.clientY - box.top) / box.height) * 2 - 1);
    push.set(0.985);
  };
  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    const held = grip.current;
    if (!held || held.id !== event.pointerId) return;
    const by = event.clientX - held.x;
    if (!held.dragging) {
      if (Math.abs(by) < 8) return;
      held.dragging = true;
      held.x = event.clientX;
      held.from = drag.get();
      dragged.current = true;
      drag.stop();
      event.currentTarget.setPointerCapture(event.pointerId);
      pressX.set(0);
      pressY.set(0);
      return;
    }
    drag.set(held.from + by * DEG_PER_PX);
  };
  const release = () => {
    const held = grip.current;
    if (!held) return;
    grip.current = null;
    pressX.set(0);
    pressY.set(0);
    push.set(1);
    if (!held.dragging) return;
    // Carry on the way it was thrown, then come to rest facing front.
    const speed = Math.max(-900, Math.min(900, drag.getVelocity()));
    const rest = Math.round((drag.get() + speed * 0.3) / 360) * 360;
    animate(drag, rest, { type: "spring", stiffness: 38, damping: 8.5, mass: 1, velocity: speed });
  };

  if (still) return <div className="lp-phone-spot">{children}</div>;

  return (
    <div className="lp-phone-spot" ref={ref}>
      <m.i className="lp-phone-floor" style={{ scaleX: width, opacity: floor }} />
      <m.i className="lp-phone-cast" style={{ scaleX: width, x: castX, y, opacity: fade }} />
      <m.div
        className="lp-phone-3d"
        style={{ rotateX, rotateY, rotateZ, y, scale: push }}
        onPointerEnter={() => loose.set(IN_USE)}
        onPointerLeave={(event) => event.pointerType === "mouse" && loose.set(1)}
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        // Taking a touch over from a button also bubbles here: that isn't a release.
        onLostPointerCapture={(event) => event.target === event.currentTarget && release()}
        onDragStartCapture={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          // The end of a drag is not a tap on whatever is under the finger.
          if (!dragged.current || event.detail === 0) return;
          dragged.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onFocus={() => loose.set(IN_USE)}
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (next && !event.currentTarget.contains(next as Node)) loose.set(1);
        }}
      >
        <Frame />
        {children}
        <m.i className="lp-phone-shine" style={{ background: shine }} />
      </m.div>
    </div>
  );
}
