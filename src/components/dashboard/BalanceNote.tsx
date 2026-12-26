import { useEffect } from "react";
import { checkAmount, formatNaira, stampDutyOn, type StampDuty } from "../../lib/format";
import { Icon } from "../site/Icon";
import { useBalancePrivacy } from "./balancePrivacy";
import { useDash, type TopUp } from "./DashboardContext";

interface BalanceNoteProps {
  /** What's typed, in kobo. */
  amountKobo: number | null;
  /** What there is to take from. Undefined while it's loading. */
  availableKobo: number | undefined;
  /** Charged on top of the amount. */
  feeKobo?: number;
  /** The government's charge on larger amounts, on top too. */
  duty?: StampDuty;
  /** Smallest amount this action accepts; "use the most" hides below it. */
  minKobo?: number;
  /** Largest amount this action accepts, when there's more than that to spend. */
  limitKobo?: number;
  /** For amounts that can't have kobo: "use the most" rounds down. */
  wholeNaira?: boolean;
  /** Where the money comes from: "in your wallet", "in this goal". */
  place: string;
  /** Verb for the "use the most" button: "Save", "Withdraw", "Send". */
  verb?: string;
  /** Leave out for fixed prices, where paying less isn't possible. */
  onUseMax?: (naira: string) => void;
  /** Where Add money should lead back to. Leave out when topping up can't help. */
  backTo?: TopUp["backTo"];
}

/**
 * Sits under an amount field. Normally one quiet line with what's available;
 * once the amount is too high it says how much is missing and offers the two
 * ways forward: use the most there is, or add the rest. With balances hidden it
 * says the same without the amounts, since "₦500 short" gives the balance away.
 */
export function BalanceNote({
  amountKobo,
  availableKobo,
  feeKobo = 0,
  duty,
  minKobo = 100,
  limitKobo = Infinity,
  wholeNaira = false,
  place,
  verb = "Use",
  onUseMax,
  backTo,
}: BalanceNoteProps) {
  const { refreshBalance, startTopUp } = useDash();
  const { hidden, mask } = useBalancePrivacy();

  // Compare against today's balance, not the one from when the page loaded.
  useEffect(() => {
    refreshBalance().catch(() => undefined);
  }, [refreshBalance]);

  if (availableKobo === undefined) return null;
  const check = checkAmount(amountKobo, availableKobo, feeKobo, duty);
  const dutyKobo = stampDutyOn(amountKobo, duty);
  const charges = [
    feeKobo > 0 ? `a ${formatNaira(feeKobo)} fee` : "",
    dutyKobo > 0 ? `${formatNaira(dutyKobo)} stamp duty` : "",
  ].filter(Boolean);
  const { isOver, shortKobo, topUpKobo } = check;
  const most = Math.min(check.maxKobo, limitKobo);
  const maxKobo = wholeNaira ? Math.floor(most / 100) * 100 : most;
  const canUseMax = Boolean(onUseMax) && maxKobo >= minKobo;
  const applyMax = () => onUseMax?.(String(maxKobo / 100));

  if (!isOver) {
    return (
      <p className="s-caption ap-balance-note">
        {mask(formatNaira(availableKobo))} {place}
        {canUseMax && amountKobo !== maxKobo && (
          <button
            type="button"
            className="ap-link"
            aria-label={`${verb} the most you can${hidden ? "" : `, ${formatNaira(maxKobo)}`}`}
            onClick={applyMax}
          >
            Use max
          </button>
        )}
      </p>
    );
  }

  return (
    <div className="s-alert ap-alert-error ap-balance-note" role="status">
      <Icon name="alert" size={18} />
      <div className="ap-transfer">
        <strong>{hidden ? "That's more than you have" : `You're ${formatNaira(shortKobo)} short`}</strong>
        <span>
          {hidden
            ? `It's more than there is ${place}`
            : availableKobo > 0
              ? `You have ${formatNaira(availableKobo)} ${place}`
              : `There's no money ${place} yet`}
          {charges.length > 0
            ? `, and ${charges.join(" and ")} ${charges.length > 1 ? "apply" : "applies"}.`
            : "."}
        </span>
        {(canUseMax || backTo) && (
          <div className="ap-goal-actions ap-fund-actions">
            {canUseMax && (
              <button type="button" className="s-btn s-btn-secondary" onClick={applyMax}>
                {hidden ? `${verb} the most you can` : `${verb} ${formatNaira(maxKobo)} instead`}
              </button>
            )}
            {backTo && (
              <button
                type="button"
                className="s-btn s-btn-secondary"
                onClick={() => startTopUp({ naira: topUpKobo / 100, backTo })}
              >
                {hidden ? "Add the rest to wallet" : `Add ${formatNaira(topUpKobo)} to wallet`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
