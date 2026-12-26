import { useEffect, useState } from "react";
import { Icon, type IconName } from "../site/Icon";
import { AccountIcon } from "./sampleAccounts";
import { naira, type LinkableAccount } from "./sampleData";

// Linking a bank in the phone demo, in the app's own steps and words. The real
// sign-in happens on Mono's screen. Here it is only described: there is nothing
// to type into, so nobody can put real bank details in a demo.

const PROMISES: { icon: IconName; label: string }[] = [
  { icon: "lock", label: "Secure connection" },
  { icon: "key", label: "We never see your login" },
  { icon: "eye", label: "Read-only access" },
];

interface LinkBankDemoProps {
  banks: LinkableAccount[];
  onBack: () => void;
  onLinked: (bank: LinkableAccount) => void;
  onFinish: () => void;
}

export function LinkBankDemo({ banks, onBack, onLinked, onFinish }: LinkBankDemoProps) {
  const [step, setStep] = useState<"intro" | "pick" | "signin" | "linking" | "done">("intro");
  const [bank, setBank] = useState<LinkableAccount | null>(null);

  useEffect(() => {
    if (step !== "linking" || !bank) return;
    const timer = setTimeout(() => {
      onLinked(bank);
      setStep("done");
    }, 1500);
    return () => clearTimeout(timer);
  }, [step, bank, onLinked]);

  if (step === "done" && bank) {
    return (
      <div className="lp-app-done" role="status">
        <span>
          <Icon name="check" size={30} />
        </span>
        <strong>Bank connected!</strong>
        <p>
          {bank.name} adds {naira(bank.balance)} to your total
        </p>
        <button type="button" className="lp-app-main" onClick={onFinish}>
          Go to Home
        </button>
      </div>
    );
  }

  const back = () => {
    if (step === "intro") onBack();
    else setStep(step === "pick" ? "intro" : "pick");
  };

  return (
    <>
      <div className="lp-app-head">
        <button
          type="button"
          className="lp-icon-btn"
          aria-label="Back"
          disabled={step === "linking"}
          onClick={back}
        >
          <Icon name="arrowLeft" size={16} />
        </button>
        <strong>
          {step === "intro" ? "Link your bank" : step === "pick" ? "Choose your bank" : bank?.name}
        </strong>
      </div>

      {step === "intro" && (
        <>
          <div className="lp-app-confirm">
            <span className="lp-row-icon">
              <Icon name="bank" size={18} />
            </span>
            <p>See its balance and transactions next to the rest of your money.</p>
            <ul className="lp-app-promises">
              {PROMISES.map((promise) => (
                <li key={promise.label}>
                  <Icon name={promise.icon} size={15} />
                  {promise.label}
                </li>
              ))}
            </ul>
          </div>
          <button type="button" className="lp-app-main" onClick={() => setStep("pick")}>
            Connect my bank
          </button>
        </>
      )}

      {step === "pick" && (
        <>
          <div className="lp-activity">
            {banks.map((option) => (
              <button
                type="button"
                className="lp-row"
                key={option.id}
                onClick={() => {
                  setBank(option);
                  setStep("signin");
                }}
              >
                <AccountIcon account={option} />
                <span className="lp-row-main">
                  <strong>{option.name}</strong>
                </span>
                <Icon name="chevronRight" size={15} />
              </button>
            ))}
          </div>
          <p className="lp-app-note">The app lists most Nigerian banks.</p>
        </>
      )}

      {(step === "signin" || step === "linking") && bank && (
        <>
          <div className="lp-app-confirm">
            <AccountIcon account={bank} />
            <p>
              In the app, you sign in to {bank.name} here, on our partner's secure screen. Balanz never
              sees or stores your login.
            </p>
            <span className="lp-app-loading" data-on={step === "linking"} aria-hidden>
              <i />
            </span>
            <small>Nothing to type in this demo.</small>
          </div>
          <button
            type="button"
            className="lp-app-main"
            disabled={step === "linking"}
            onClick={() => setStep("linking")}
          >
            {step === "linking" ? "Adding your bank…" : "Approve"}
          </button>
        </>
      )}
    </>
  );
}
