import { ShieldCheck, Lock, Fingerprint, MailCheck } from "lucide-react";

// Only list protections the app actually has (see balanzz + balanz-backend).
const ITEMS = [
  { icon: Lock, label: "Transaction PIN on every payment" },
  { icon: Fingerprint, label: "Fingerprint or face unlock" },
  { icon: MailCheck, label: "Email-verified accounts" },
];

export function TrustBar() {
  return (
    <section id="security" className="trust-wrap">
      <div className="container">
        <div className="trust-card">
          <div className="trust-lead">
            <span className="trust-lead-ico">
              <ShieldCheck size={22} />
            </span>
            <span>
              <strong>Built to keep your wallet yours.</strong>
              <span>Too many wrong PIN attempts lock it for 30 minutes.</span>
            </span>
          </div>
          {ITEMS.map(({ icon: Icon, label }) => (
            <div className="trust-item" key={label}>
              <Icon size={20} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
