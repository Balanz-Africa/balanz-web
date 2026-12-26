import { useCallback, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { ApiError, request } from "../lib/api";
import type { BvnCodeMethod, IdCheckResult } from "../types/balanz";
import { AuthLayout, FormAlert } from "./AuthLayout";
import { AccountNumberDetails } from "./dashboard/AccountNumber";
import { useAccountNumber } from "./dashboard/useAccountNumber";
import { BtnArrow, Icon } from "./site/Icon";

type Step = "choose" | "nin" | "bvn" | "bvn-send" | "bvn-code" | "done";

/** Where the back arrow goes. A step that isn't here has no arrow. */
const PREVIOUS: Partial<Record<Step, Step>> = {
  nin: "choose",
  bvn: "choose",
  "bvn-send": "bvn",
  "bvn-code": "bvn-send",
};

// Mirrors TIER_LIMITS on the server.
const DAILY_LIMIT: Record<string, string> = {
  tier_1: "₦50,000",
  tier_2: "₦500,000",
  tier_3: "₦5,000,000",
};
const LEVELS = ["tier_1", "tier_2", "tier_3"];
const reached = (level: string | undefined, target: string) =>
  LEVELS.indexOf(level ?? "") >= LEVELS.indexOf(target);
const digits = (text: string, max: number) => text.replace(/\D/g, "").slice(0, max);

interface VerifyIdScreenProps {
  token: string;
  level?: string;
  onLevel: (level: string) => void;
  /** Finished, or "I'll do this later". */
  onLeave: () => void;
}

/** NIN or BVN check: the last step of signing up, and open from Home and Settings. */
export function VerifyIdScreen({ token, level, onLevel, onLeave }: VerifyIdScreenProps) {
  const api = useCallback(
    <T,>(path: string, body?: unknown) =>
      request<T>(path, body ? { method: "POST", body: JSON.stringify(body) } : {}, token),
    [token],
  );
  const { account, reload } = useAccountNumber(api);
  const [step, setStep] = useState<Step>("choose");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [nin, setNin] = useState("");
  const [bvn, setBvn] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [methods, setMethods] = useState<BvnCodeMethod[]>([]);
  const [sentTo, setSentTo] = useState("");
  const [code, setCode] = useState("");

  const goTo = (next: Step) => {
    setError("");
    setStep(next);
  };

  const run = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (err) {
      const errorCode = err instanceof ApiError ? err.code : undefined;
      if (errorCode === "INVALID_SESSION") setStep("bvn");
      if (errorCode === "ALREADY_VERIFIED") {
        await api<IdCheckResult>("/kyc/status").then(
          ({ tier }) => onLevel(tier),
          () => undefined,
        );
      }
      // Any other error is the browser's own, like "Failed to fetch".
      setError(
        err instanceof ApiError
          ? err.message
          : "Couldn't reach Balanz. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const finish = ({ tier }: IdCheckResult) => {
    onLevel(tier);
    // Not needed any more, so don't keep them in memory.
    setNin("");
    setBvn("");
    setCode("");
    setStep("done");
    reload();
  };

  const submitNin = () =>
    run(async () =>
      finish(
        await api<IdCheckResult>("/kyc/nin/verify", {
          nin,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          date_of_birth: birthDate,
        }),
      ),
    );

  const startBvn = () =>
    run(async () => {
      const found = await api<{ session_id: string; methods: BvnCodeMethod[] }>("/kyc/bvn/initiate", { bvn });
      if (!found.methods?.length) {
        setError("Your BVN has no phone number or email we can send a code to. Try your NIN instead.");
        return;
      }
      setSessionId(found.session_id);
      setMethods(found.methods);
      setStep("bvn-send");
    });

  const sendCode = (method: string) =>
    run(async () => {
      const sent = await api<{ message: string }>("/kyc/bvn/verify-method", { session_id: sessionId, method });
      setSentTo(sent.message ?? "");
      setCode("");
      setStep("bvn-code");
    });

  const submitCode = () =>
    run(async () =>
      finish(await api<IdCheckResult>("/kyc/bvn/complete", { session_id: sessionId, otp: code })),
    );

  const previous = PREVIOUS[step];

  return (
    <AuthLayout onBack={previous && !busy ? () => goTo(previous) : undefined} backLabel="Back">
      {step === "choose" && (
        <div className="ap-form">
          <Head
            title="Verify your identity."
            text={
              reached(level, "tier_2")
                ? `You're verified. You can send and spend up to ${DAILY_LIMIT[level!]} a day.`
                : account?.status === "needs_id"
                  ? "Use your NIN or your BVN to get your own account number. Anyone can send money to it from any bank. You only need one."
                  : "Use your NIN or your BVN to send and spend more each day. You only need one."
            }
          />
          <Option
            title="NIN"
            detail={`Up to ${DAILY_LIMIT.tier_1} a day. No code needed.`}
            done={reached(level, "tier_1")}
            onPick={() => goTo("nin")}
          />
          <Option
            title="BVN"
            detail={`Up to ${DAILY_LIMIT.tier_2} a day. We send a code to the phone or email on your BVN.`}
            done={reached(level, "tier_2")}
            onPick={() => goTo("bvn")}
          />
          {error && <FormAlert tone="error">{error}</FormAlert>}
          <p className="ap-form-foot">
            <button type="button" className="ap-link" onClick={onLeave}>
              {reached(level, "tier_1") ? "Go to your dashboard" : "I'll do this later"}
            </button>
          </p>
          {account?.status === "needs_id" && (
            <p className="s-caption">You can look around, but you need this to add or receive money.</p>
          )}
        </div>
      )}

      {step === "nin" && (
        <Form onSubmit={submitNin} busy={busy} error={error} button="Verify my NIN">
          <Head title="Verify with your NIN." text="Enter your details exactly as they are on your NIN slip." />
          <label className="s-field">
            First name
            <input
              required
              maxLength={60}
              autoComplete="given-name"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
            />
          </label>
          <label className="s-field">
            Last name (surname)
            <input
              required
              maxLength={60}
              autoComplete="family-name"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
            />
          </label>
          <label className="s-field">
            Date of birth
            <input
              required
              type="date"
              min="1900-01-01"
              max={new Date().toISOString().slice(0, 10)}
              value={birthDate}
              onChange={(event) => setBirthDate(event.target.value)}
            />
          </label>
          <label className="s-field">
            NIN
            <input
              required
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]{11}"
              title="Your NIN has 11 digits"
              placeholder="11 digits"
              value={nin}
              onChange={(event) => setNin(digits(event.target.value, 11))}
            />
          </label>
          <p className="s-caption">Don't know it? Dial *346# on the phone number you used for your NIN.</p>
          <PrivacyNote id="NIN" />
        </Form>
      )}

      {step === "bvn" && (
        <Form onSubmit={startBvn} busy={busy} error={error} button="Continue">
          <Head
            title="Verify with your BVN."
            text="We'll send a code to the phone number or email on your BVN, to check that it's yours."
          />
          <label className="s-field">
            BVN
            <input
              required
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]{11}"
              title="Your BVN has 11 digits"
              placeholder="11 digits"
              value={bvn}
              onChange={(event) => setBvn(digits(event.target.value, 11))}
            />
          </label>
          <p className="s-caption">Don't know it? Dial *565*0# on the phone number you gave your bank.</p>
          <PrivacyNote id="BVN" />
        </Form>
      )}

      {step === "bvn-send" && (
        <div className="ap-form">
          <Head title="Get your code." text="Where should we send it?" />
          {methods.map((m) => (
            <Option
              key={m.method}
              title={m.method === "email" ? "Email" : "Text message"}
              detail={m.hint}
              disabled={busy}
              onPick={() => sendCode(m.method)}
            />
          ))}
          {error && <FormAlert tone="error">{error}</FormAlert>}
        </div>
      )}

      {step === "bvn-code" && (
        <Form onSubmit={submitCode} busy={busy} error={error} button="Verify my BVN">
          <Head title="Enter your code." text={sentTo || "Enter the code we sent you."} />
          <label className="s-field">
            Code
            <input
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              minLength={4}
              value={code}
              onChange={(event) => setCode(digits(event.target.value, 8))}
            />
          </label>
          <button type="button" className="ap-link" disabled={busy} onClick={() => goTo("bvn-send")}>
            Send the code again
          </button>
        </Form>
      )}

      {step === "done" && (
        <div className="ap-form">
          <Head
            icon="check"
            title="You're verified."
            text={
              DAILY_LIMIT[level ?? ""]
                ? `You can now send and spend up to ${DAILY_LIMIT[level!]} a day.`
                : "Your new limits are ready."
            }
          />
          {account?.status === "ready" ? (
            <div className="s-alert">
              <Icon name="bank" size={18} />
              <div className="ap-transfer">
                <strong>Your account number</strong>
                <AccountNumberDetails account={account} />
                <span className="s-caption">
                  Money sent here is added to your wallet. You'll always find it on Home.
                </span>
              </div>
            </div>
          ) : account?.status === "creating" ? (
            <p className="s-caption" role="status">
              We're setting up your account number. It'll be on Home when it's ready.
            </p>
          ) : null}
          <button type="button" className="s-btn s-btn-primary" onClick={onLeave}>
            Go to your dashboard
            <BtnArrow />
          </button>
        </div>
      )}
    </AuthLayout>
  );
}

function Head({ icon = "lock", title, text }: { icon?: "lock" | "check"; title: string; text: string }) {
  return (
    <div className="ap-form-head">
      <span className="ap-icon-well">
        <Icon name={icon} size={24} />
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}

function Form({
  onSubmit,
  busy,
  error,
  button,
  children,
}: {
  onSubmit: () => Promise<void>;
  busy: boolean;
  error: string;
  button: string;
  children: ReactNode;
}) {
  return (
    <form
      className="ap-form"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        void onSubmit();
      }}
    >
      {children}
      <button className="s-btn s-btn-primary" disabled={busy}>
        {busy ? "Please wait…" : button}
        <BtnArrow />
      </button>
      {error && <FormAlert tone="error">{error}</FormAlert>}
    </form>
  );
}

function Option({
  title,
  detail,
  done = false,
  disabled = false,
  onPick,
}: {
  title: string;
  detail: string;
  done?: boolean;
  disabled?: boolean;
  onPick: () => void;
}) {
  return (
    <button type="button" className="ap-id-option" disabled={done || disabled} onClick={onPick}>
      <span className="ap-activity-main">
        <strong>{title}</strong>
        <span className="s-caption">{detail}</span>
      </span>
      {done ? <span className="s-status s-status-success">Done</span> : <Icon name="chevronRight" size={18} />}
    </button>
  );
}

function PrivacyNote({ id }: { id: "NIN" | "BVN" }) {
  return (
    <p className="s-caption">
      We store your {id} encrypted. We share it only with the partners who check it and create your
      account number. Our <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a> names them.
    </p>
  );
}
