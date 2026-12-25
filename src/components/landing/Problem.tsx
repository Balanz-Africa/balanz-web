import { m } from "framer-motion";
import { Icon, type IconName } from "../site/Icon";
import { useRise } from "../site/motion";

// Copy: design/copy/problem.md
const PILLS: { x: number; y: number; icon: IconName; title: string; caption: string }[] = [
  { x: 8, y: 36, icon: "bank", title: "Bank app", caption: "Check balance, again" },
  { x: 48, y: 160, icon: "bank", title: "Another bank app", caption: "Different login and PIN" },
  { x: 8, y: 284, icon: "wallet", title: "Wallet app", caption: "Money you forgot was there" },
];

const FLOWS = [
  "M228 66 C 300 66, 320 190, 352 190",
  "M268 190 L 352 190",
  "M228 314 C 300 314, 320 190, 352 190",
];

function ProblemArt() {
  const rise = useRise();
  return (
    <m.svg
      {...rise(2)}
      className="lp-problem-art"
      viewBox="0 0 520 380"
      role="img"
      aria-label="Two bank apps and a wallet app, all feeding into one view of your money in Balanz."
    >
      {FLOWS.map((d) => (
        <path key={d} d={d} className="pa-flow lp-flow" />
      ))}
      {PILLS.map((p) => (
        <g key={p.title} transform={`translate(${p.x} ${p.y})`}>
          <rect width="220" height="60" rx="30" className="pa-pill" />
          <circle cx="30" cy="30" r="18" className="pa-dot" />
          <g transform="translate(21 21)" className="pa-icon">
            <Icon name={p.icon} size={18} />
          </g>
          <text x="56" y="27" className="pa-title">
            {p.title}
          </text>
          <text x="56" y="45" className="pa-caption">
            {p.caption}
          </text>
        </g>
      ))}
      <circle cx="432" cy="190" r="78" className="pa-ring" />
      <circle cx="432" cy="190" r="56" className="pa-core" />
      <image href="/icon.png" x="404" y="162" width="56" height="56" />
      <text x="432" y="300" textAnchor="middle" className="pa-title">
        All your money in Balanz
      </text>
    </m.svg>
  );
}

export function Problem() {
  const rise = useRise();
  return (
    <section className="s-section lp-problem" aria-labelledby="problem-title">
      <div className="container lp-split">
        <m.div {...rise()}>
          <span className="s-kicker">The problem</span>
          <h2 id="problem-title" className="s-h2">
            Your money lives in five different apps.
          </h2>
          <p className="s-lead">
            A salary account here, a savings account there, a wallet app for transfers and
            a USSD code for data. To know what you actually have, you open them one by one
            and add it up in your head.
          </p>
        </m.div>
        <ProblemArt />
      </div>
    </section>
  );
}
