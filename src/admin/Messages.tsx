import { useState } from "react";
import Emails from "./Emails";
import Notifications from "./Notifications";

const KINDS = [
  { value: "phone", label: "Phone notification" },
  { value: "email", label: "Email" },
] as const;

interface MessagesProps {
  token: string;
  onAuthError: () => void;
}

/** Write to customers: a notification on their phone, or an email. */
export default function Messages(props: MessagesProps) {
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("phone");
  const tabs = (
    <div className="admin-tabs" role="tablist">
      {KINDS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          role="tab"
          aria-selected={kind === value}
          className={`admin-tab${kind === value ? " is-active" : ""}`}
          onClick={() => setKind(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
  return kind === "phone" ? (
    <Notifications {...props} tabs={tabs} />
  ) : (
    <Emails {...props} tabs={tabs} />
  );
}
