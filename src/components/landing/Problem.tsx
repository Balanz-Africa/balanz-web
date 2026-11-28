import { Icon, type IconName } from "../site/Icon";

// Copy: design/copy/problem.md
const PILLS: { x: number; y: number; icon: IconName; title: string; caption: string }[] = [
  { x: 8, y: 36, icon: "phone", title: "*312#", caption: "USSD top-up, again" },
  { x: 48, y: 160, icon: "bank", title: "Bank app", caption: "Another debit alert" },
  { x: 8, y: 284, icon: "goal", title: "“Savings”", caption: "Same account you spend from" },
];

const FLOWS = [
  "M228 66 C 300 66, 320 190, 352 190",
  "M268 190 L 352 190",
  "M228 314 C 300 314, 320 190, 352 190",
];

function ProblemArt() {
  return (
    <svg
      className="lp-problem-art"
      viewBox="0 0 520 380"
      role="img"
      aria-label="A USSD code, a bank app and a savings pot that gets spent, all feeding into one Balanz wallet."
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
        One Balanz wallet
      </text>
    </svg>
  );
}

export function Problem() {
  return (
    <section className="s-section lp-problem" aria-labelledby="problem-title">
      <div className="container lp-split">
        <div>
          <span className="s-kicker">The problem</span>
          <h2 id="problem-title" className="s-h2">
            Small money gets messy fast.
          </h2>
          <p className="s-lead">
            Data runs out mid-lecture. Topping up means a bank app, a USSD code and a debit
            alert you can't place a week later. Whatever you meant to save sits in the same
            account you spend from.
          </p>
        </div>
        <ProblemArt />
      </div>
    </section>
  );
}
