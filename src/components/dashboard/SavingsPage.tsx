import { useState } from "react";
import type { FormEvent } from "react";
import { checkAmount, formatDate, nairaToKobo } from "../../lib/format";
import type { SavingsGoal, SavingsSummary } from "../../types/balanz";
import { BtnArrow, Icon } from "../site/Icon";
import { BalanceNote } from "./BalanceNote";
import { useBalancePrivacy } from "./balancePrivacy";
import { useDash } from "./DashboardContext";
import { HideBalanceButton } from "./HideBalanceButton";
import { useLoader } from "./useLoader";
import { ErrorAlert, Skeletons, TileHead } from "./ui";

type Mode = "fund" | "withdraw";

/** One goal card with progress and inline Add money / Move to wallet. */
function GoalCard({ goal, onChanged }: { goal: SavingsGoal; onChanged: () => void }) {
  const { api, notify, balance, refreshBalance, busy, setBusy } = useDash();
  const { hidden, mask } = useBalancePrivacy();
  const [mode, setMode] = useState<Mode | null>(null);
  const [amount, setAmount] = useState("");
  const amountKobo = nairaToKobo(amount);
  const availableKobo = mode === "withdraw" ? goal.savedMinor : balance?.balanceMinor;
  const { isOver } = checkAmount(amountKobo, availableKobo);
  const pct = Math.round(Math.min(Math.max(goal.progress, 0), 1) * 100);

  const move = async (event: FormEvent) => {
    event.preventDefault();
    if (!mode || !amountKobo || isOver) return;
    setBusy(true);
    try {
      await api(`/savings/goals/${goal.id}/${mode}`, {
        method: "POST",
        body: JSON.stringify({ amountKobo }),
      });
      notify({
        tone: "success",
        text:
          mode === "fund"
            ? `Added ₦${(amountKobo / 100).toLocaleString()} to ${goal.name}.`
            : `Moved ₦${(amountKobo / 100).toLocaleString()} from ${goal.name} to your wallet.`,
      });
      setMode(null);
      setAmount("");
      onChanged();
      await refreshBalance().catch(() => undefined);
    } catch (error) {
      notify({ tone: "error", text: error instanceof Error ? error.message : "That didn't work" });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete the goal "${goal.name}"?`)) return;
    setBusy(true);
    try {
      await api(`/savings/goals/${goal.id}`, { method: "DELETE" });
      notify({ tone: "success", text: `Deleted ${goal.name}.` });
      onChanged();
    } catch (error) {
      notify({ tone: "error", text: error instanceof Error ? error.message : "Couldn't delete that goal" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="ap-goal">
      <div className="ap-goal-head">
        <strong>
          {goal.icon ? `${goal.icon} ` : ""}
          {goal.name}
        </strong>
        {goal.isCompleted ? (
          <span className="s-status s-status-success">Reached</span>
        ) : hidden ? null : (
          <span className="s-caption">{pct}%</span>
        )}
      </div>
      <div
        className="ap-progress"
        role="progressbar"
        aria-label={`${goal.name} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={hidden ? undefined : pct}
      >
        <span style={{ width: `${pct}%` }} />
      </div>
      <span className="s-caption">
        {mask(goal.savedFormatted)} of {goal.targetFormatted}
        {goal.targetDate ? ` · by ${formatDate(goal.targetDate)}` : ""}
      </span>

      {mode ? (
        <form className="ap-inline-form" onSubmit={move}>
          <label className={`s-field ap-amount${isOver ? " is-error" : ""}`}>
            {mode === "fund" ? "Add from wallet" : "Move to wallet"}
            <input
              autoFocus
              required
              type="number"
              inputMode="decimal"
              min="1"
              step="any"
              placeholder="1,000"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            <span aria-hidden>₦</span>
          </label>
          <button className="s-btn s-btn-primary" disabled={!amountKobo || isOver || busy}>
            {mode === "fund" ? "Add" : "Move"}
          </button>
          <button type="button" className="s-btn s-btn-ghost" onClick={() => setMode(null)}>
            Cancel
          </button>
          <BalanceNote
            amountKobo={amountKobo}
            availableKobo={availableKobo}
            place={mode === "fund" ? "in your wallet" : "in this goal"}
            verb={mode === "fund" ? "Save" : "Move"}
            onUseMax={setAmount}
            backTo={mode === "fund" ? { section: "savings", label: "Back to savings" } : undefined}
          />
        </form>
      ) : (
        <div className="ap-goal-actions">
          <button type="button" className="s-btn s-btn-secondary" disabled={busy} onClick={() => setMode("fund")}>
            Add money
          </button>
          <button
            type="button"
            className="s-btn s-btn-ghost"
            disabled={busy || goal.savedMinor <= 0}
            onClick={() => setMode("withdraw")}
          >
            Move to wallet
          </button>
          {goal.savedMinor <= 0 && (
            <button type="button" className="s-btn s-btn-ghost" disabled={busy} onClick={() => void remove()}>
              <Icon name="trash" size={16} />
              Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
}

function NewGoal({ onCreated }: { onCreated: () => void }) {
  const { api, notify, busy, setBusy } = useDash();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [date, setDate] = useState("");
  const targetKobo = nairaToKobo(target);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !targetKobo) return;
    setBusy(true);
    try {
      await api("/savings/goals", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          targetKobo,
          targetDate: date ? new Date(`${date}T00:00:00`).toISOString() : null,
        }),
      });
      notify({ tone: "success", text: `Created your "${name.trim()}" goal.` });
      setOpen(false);
      setName("");
      setTarget("");
      setDate("");
      onCreated();
    } catch (error) {
      notify({ tone: "error", text: error instanceof Error ? error.message : "Couldn't create that goal" });
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button type="button" className="s-btn s-btn-primary" onClick={() => setOpen(true)}>
        New goal
        <BtnArrow name="plus" />
      </button>
    );
  }

  return (
    <form className="ap-new-goal" onSubmit={create} aria-label="New savings goal">
      <TileHead icon="goal" title="New savings goal" />
      <div className="ap-form-grid">
        <label className="s-field">
          Name
          <input
            autoFocus
            required
            maxLength={60}
            placeholder="e.g. New laptop"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="s-field ap-amount">
          Target
          <input
            required
            type="number"
            inputMode="decimal"
            min="1"
            placeholder="250,000"
            value={target}
            onChange={(event) => setTarget(event.target.value)}
          />
          <span aria-hidden>₦</span>
        </label>
        <label className="s-field">
          Target date (optional)
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
      </div>
      <div className="ap-goal-actions">
        <button className="s-btn s-btn-primary" disabled={busy || !name.trim() || !targetKobo}>
          Create goal
          <BtnArrow />
        </button>
        <button type="button" className="s-btn s-btn-ghost" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function SavingsPage() {
  const { api } = useDash();
  const { mask } = useBalancePrivacy();
  const goals = useLoader(() => api<{ goals: SavingsGoal[]; summary: SavingsSummary | null }>("/savings/goals"), [api]);
  const list = goals.data?.goals ?? [];
  const summary = goals.data?.summary;

  return (
    <div className="ap-grid">
      <section className="ap-tile ap-tile-wide" aria-label="Savings summary">
        <div className="ap-section-title">
          <div className="ap-balance-top">
            <TileHead
              icon="goal"
              title={summary ? `${mask(summary.totalSavedFormatted)} saved` : "Savings goals"}
              body={
                summary && summary.count > 0
                  ? `Across ${summary.count} goal${summary.count === 1 ? "" : "s"}, toward ${summary.totalTargetFormatted}. Money in goals is kept apart from your wallet.`
                  : "Put money aside for the things you're planning. Money in goals is kept apart from your wallet."
              }
            />
            {summary && <HideBalanceButton />}
          </div>
        </div>
        <NewGoal onCreated={goals.reload} />
      </section>

      <section className="ap-tile-wide" aria-label="Your goals">
        {goals.error ? (
          <ErrorAlert message={goals.error} onRetry={goals.reload} />
        ) : goals.loading ? (
          <Skeletons count={2} />
        ) : list.length > 0 ? (
          <div className="ap-goals">
            {list.map((goal) => (
              <GoalCard key={goal.id} goal={goal} onChanged={goals.reload} />
            ))}
          </div>
        ) : (
          <p className="s-caption">No goals yet. Create one to start saving toward it.</p>
        )}
      </section>
    </div>
  );
}
