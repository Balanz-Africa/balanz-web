import { useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { createPortal } from "react-dom";
import { checkAmount, formatNaira, nairaToKobo } from "../../lib/format";
import {
  dayFromToday,
  daysLeft,
  formatLockDay,
  isLockDay,
  LOCK_MAX_DAYS,
  LOCK_MIN_DAYS,
  LOCK_MIN_KOBO,
  LOCK_PRESETS,
  monthsFromToday,
} from "../../lib/lockDates";
import type { SavingsGoal } from "../../types/balanz";
import { BtnArrow, Icon } from "../site/Icon";
import { BalanceNote } from "./BalanceNote";
import { useBalancePrivacy } from "./balancePrivacy";
import { useDash } from "./DashboardContext";
import { TileHead } from "./ui";
import { useModal } from "./useModal";

/** Put an amount away until a date. */
export function NewLock({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const { api, notify, balance, refreshBalance, busy, setBusy } = useDash();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [until, setUntil] = useState(() => monthsFromToday(3));
  // One id for this form: trying again after a lost answer can't lock twice.
  const id = useRef(crypto.randomUUID());
  const amountKobo = nairaToKobo(amount);
  const { isOver } = checkAmount(amountKobo, balance?.balanceMinor);
  const dayOk = isLockDay(until);
  const ready = !!name.trim() && !!amountKobo && amountKobo >= LOCK_MIN_KOBO && !isOver && dayOk;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    try {
      const { goal } = await api<{ goal: SavingsGoal }>("/savings/locks", {
        method: "POST",
        body: JSON.stringify({ id: id.current, name: name.trim(), amountKobo, until }),
      });
      notify({ tone: "success", text: `Locked ${formatNaira(goal.savedMinor)} until ${formatLockDay(goal.lockedUntil ?? until)}.` });
      onDone();
      await refreshBalance().catch(() => undefined);
    } catch (error) {
      notify({ tone: "error", text: error instanceof Error ? error.message : "Couldn't lock that money" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="ap-new-goal" onSubmit={submit} aria-label="Lock money">
      <TileHead icon="lock" title="Lock money" />
      <div className="ap-form-grid">
        <label className="s-field">
          What it's for
          <input
            autoFocus
            required
            maxLength={60}
            placeholder="e.g. Next year's rent"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className={`s-field ap-amount${isOver ? " is-error" : ""}`}>
          Amount from your wallet
          <input
            required
            type="number"
            inputMode="decimal"
            min={LOCK_MIN_KOBO / 100}
            step="any"
            placeholder="50,000"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <span aria-hidden>₦</span>
        </label>
        <label className={`s-field${dayOk ? "" : " is-error"}`}>
          Locked until
          <input
            required
            type="date"
            min={dayFromToday(LOCK_MIN_DAYS)}
            max={dayFromToday(LOCK_MAX_DAYS)}
            value={until}
            onChange={(event) => setUntil(event.target.value)}
          />
          {!dayOk && <small>Choose a date from 7 days to 2 years away.</small>}
        </label>
      </div>
      <BalanceNote
        amountKobo={amountKobo}
        availableKobo={balance?.balanceMinor}
        minKobo={LOCK_MIN_KOBO}
        place="in your wallet"
        verb="Lock"
        onUseMax={setAmount}
        backTo={{ section: "savings", label: "Back to savings" }}
      />
      <div className="ap-chips" role="group" aria-label="How long">
        {LOCK_PRESETS.map((preset) => {
          const day = monthsFromToday(preset.months);
          return (
            <button key={preset.months} type="button" aria-pressed={until === day} onClick={() => setUntil(day)}>
              {preset.label}
            </button>
          );
        })}
      </div>
      <p className="s-caption">
        {dayOk
          ? `On ${formatLockDay(until)} the money goes back to your wallet by itself.`
          : "The money goes back to your wallet by itself on the day you choose."}{" "}
        You can't add to it or take part of it out before then. If you need it early, you can break the lock and get all
        of it back. Locked money doesn't earn interest.
      </p>
      <div className="ap-goal-actions">
        <button className="s-btn s-btn-primary" disabled={busy || !ready}>
          {amountKobo && ready ? `Lock ${formatNaira(amountKobo)}` : "Lock money"}
          <BtnArrow name="lock" />
        </button>
        <button type="button" className="s-btn s-btn-ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** Money put away until a date. */
export function LockCard({ lock, onChanged }: { lock: SavingsGoal; onChanged: () => void }) {
  const { api, notify, refreshBalance, busy, setBusy } = useDash();
  const { hidden, mask } = useBalancePrivacy();
  const [asking, setAsking] = useState(false);
  const until = lock.lockedUntil ?? "";

  const takeOut = async () => {
    setBusy(true);
    try {
      await api(`/savings/locks/${lock.id}/break`, { method: "POST" });
      notify({
        tone: "success",
        text: `${hidden ? "Your money" : lock.savedFormatted} from ${lock.name} is back in your wallet.`,
      });
      onChanged();
      await refreshBalance().catch(() => undefined);
    } catch (error) {
      notify({ tone: "error", text: error instanceof Error ? error.message : "That didn't work" });
    } finally {
      setBusy(false);
      setAsking(false);
    }
  };

  return (
    <article className="ap-goal ap-lock">
      <div className="ap-goal-head">
        <strong>{lock.name}</strong>
        <span className="ap-lock-tag">
          <Icon name="lock" size={14} />
          {lock.isLocked ? "Locked" : "Ended"}
        </span>
      </div>
      <span className="ap-lock-amount">{mask(lock.savedFormatted)}</span>
      <span className="s-caption">
        {lock.isLocked
          ? `Until ${formatLockDay(until)} · ${daysLeft(until)}`
          : "On its way back to your wallet. This takes a few minutes."}
      </span>
      <div className="ap-goal-actions">
        <button
          type="button"
          className="s-btn s-btn-ghost"
          disabled={busy}
          onClick={() => (lock.isLocked ? setAsking(true) : void takeOut())}
        >
          {lock.isLocked ? "Break the lock" : "Move it now"}
        </button>
      </div>
      {asking && <BreakLockDialog lock={lock} onBreak={() => void takeOut()} onClose={() => setAsking(false)} />}
    </article>
  );
}

function BreakLockDialog({ lock, onBreak, onClose }: { lock: SavingsGoal; onBreak: () => void; onClose: () => void }) {
  const { busy } = useDash();
  const { hidden } = useBalancePrivacy();
  const titleId = useId();
  const close = () => {
    if (!busy) onClose();
  };
  useModal(close);

  return createPortal(
    <div
      className="ap ap-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="ap-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="ap-modal-body">
          <h2 id={titleId}>Break this lock early?</h2>
          <p className="s-caption">
            You put this money away for “{lock.name}” until {formatLockDay(lock.lockedUntil ?? "")}. If you break the
            lock, {hidden ? "all of it" : `all ${lock.savedFormatted}`} goes back to your wallet now. There's no charge,
            but you can't undo it.
          </p>
          <button autoFocus type="button" className="s-btn s-btn-primary ap-modal-cta" disabled={busy} onClick={close}>
            Keep it locked
            <BtnArrow name="lock" />
          </button>
          <button type="button" className="s-btn s-btn-ghost ap-modal-cta" disabled={busy} onClick={onBreak}>
            {busy ? "Working…" : "Break the lock"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
