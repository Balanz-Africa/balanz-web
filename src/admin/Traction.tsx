import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ApiError } from "../lib/api";
import { getTractionMetrics } from "./adminApi";
import {
  formatNairaCompact,
  formatNairaMinor,
  formatPercent,
  formatWeek,
} from "./format";
import type { RetentionCohort, TractionMetrics, TractionWeek } from "./types";

export const RANGES = [
  { value: 8, label: "Last 8 weeks" },
  { value: 12, label: "Last 12 weeks" },
  { value: 26, label: "Last 26 weeks" },
];

const MONEY_KINDS: { key: keyof Omit<TractionWeek["moneyMinor"], "total">; label: string }[] = [
  { key: "funding", label: "Funding" },
  { key: "transfers", label: "Transfers" },
  { key: "data", label: "Data" },
  { key: "airtime", label: "Airtime" },
  { key: "bills", label: "Bills" },
  { key: "withdrawals", label: "Withdrawals" },
];

interface TractionProps {
  token: string;
  onAuthError: () => void;
}

/** Growth numbers for investors and for us: who signs up, who comes back, what moves. */
export default function Traction({ token, onAuthError }: TractionProps) {
  const [weeks, setWeeks] = useState(8);
  const [metrics, setMetrics] = useState<TractionMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMetrics(await getTractionMetrics(token, weeks));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(err instanceof ApiError ? err.message : "Could not load traction numbers.");
    } finally {
      setLoading(false);
    }
  }, [token, weeks, onAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <div className="admin-main-head">
        <div>
          <span className="eyebrow">Growth</span>
          <h1>Traction</h1>
        </div>
        <div className="admin-head-controls">
          <label className="admin-field">
            <span>Period</span>
            <select
              className="admin-select"
              value={weeks}
              onChange={(e) => setWeeks(Number(e.target.value))}
            >
              {RANGES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
          <button className="button secondary" type="button" onClick={load} disabled={loading}>
            <RefreshCw size={16} className={loading ? "admin-spin" : undefined} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      <div className="admin-section-gap" />
      {error ? <output className="admin-error">{error}</output> : null}
      {!metrics && loading ? <p className="admin-loading">Loading traction…</p> : null}
      {metrics ? <TractionBody metrics={metrics} /> : null}
    </>
  );
}

function TractionBody({ metrics }: { metrics: TractionMetrics }) {
  const { signups, activeUsers, bankLinking, weeks } = metrics;
  const thisWeek = weeks[weeks.length - 1];
  const lastWeek = weeks[weeks.length - 2];
  const movedThisWeek = thisWeek?.moneyMinor.total ?? 0;
  const movedLastWeek = lastWeek?.moneyMinor.total ?? 0;

  return (
    <div className="tr-stack">
      <p className="tr-definition">
        Weeks start Monday (Lagos time). {metrics.activityDefinition} Money moved counts only
        successful transactions.
      </p>

      <div className="tr-kpis">
        <Kpi
          label="Sign-ups this week"
          value={String(signups.thisWeek)}
          change={changeText(signups.thisWeek, signups.lastWeek, String)}
          meta={`${signups.total} users in total`}
        />
        <Kpi
          label="Active users this week"
          value={String(activeUsers.thisWeek)}
          change={changeText(activeUsers.thisWeek, activeUsers.lastWeek, String)}
          meta={`${formatPercent(signups.total ? activeUsers.thisWeek / signups.total : 0)} of all users`}
        />
        <Kpi
          label="Linked a bank"
          value={formatPercent(bankLinking.linkedShare)}
          meta={
            bankLinking.linkedUsers === 0
              ? "No banks linked yet"
              : `${bankLinking.linkedUsers} users · ${bankLinking.linkedAccounts} accounts · ${bankLinking.accountsPerLinkedUser.toFixed(1)} per user`
          }
        />
        <Kpi
          label="Money moved this week"
          value={formatNairaMinor(movedThisWeek)}
          change={changeText(movedThisWeek, movedLastWeek, formatNairaMinor)}
          meta="Funding, transfers, data, airtime, bills, withdrawals"
        />
      </div>

      <div className="tr-grid">
        <ColumnChart
          title="Weekly active users"
          points={weeks.map((w) => ({
            key: w.weekStart,
            label: formatWeek(w.weekStart),
            value: w.activeUsers,
            display: `${w.activeUsers} active`,
          }))}
          axis={String}
        />
        <ColumnChart
          title="Sign-ups per week"
          points={weeks.map((w) => ({
            key: w.weekStart,
            label: formatWeek(w.weekStart),
            value: w.signups,
            display: `${w.signups} sign-up${w.signups === 1 ? "" : "s"}`,
          }))}
          axis={String}
        />
      </div>

      <ColumnChart
        title="Money moved per week"
        points={weeks.map((w) => ({
          key: w.weekStart,
          label: formatWeek(w.weekStart),
          value: w.moneyMinor.total,
          display: formatNairaMinor(w.moneyMinor.total),
          detail: MONEY_KINDS.filter((k) => w.moneyMinor[k.key] > 0).map(
            (k) => `${k.label}: ${formatNairaMinor(w.moneyMinor[k.key])}`,
          ),
        }))}
        axis={formatNairaCompact}
      />

      <div className="tr-grid">
        <Retention cohorts={metrics.retention} />
        <Funnel metrics={metrics} />
      </div>

      <WeeklyTable weeks={weeks} />
    </div>
  );
}

export function changeText(now: number, before: number, fmt: (n: number) => string): string {
  if (now === before) return "Same as last week";
  const diff = now - before;
  return `${diff > 0 ? "▲" : "▼"} ${fmt(Math.abs(diff))} vs last week`;
}

export function Kpi({
  label,
  value,
  change,
  meta,
}: {
  label: string;
  value: string;
  change?: string;
  meta: string;
}) {
  return (
    <section className="tr-card tr-kpi">
      <span className="tr-label">{label}</span>
      <strong className="tr-kpi-value">{value}</strong>
      {change ? <span className="tr-kpi-change">{change}</span> : null}
      <span className="tr-meta">{meta}</span>
    </section>
  );
}

export interface ColumnPoint {
  key: string;
  label: string;
  value: number;
  display: string;
  detail?: string[];
}

/** Single-series column chart with a hover/focus tooltip per week. */
export function ColumnChart({
  title,
  points,
  axis,
}: {
  title: string;
  points: ColumnPoint[];
  axis: (n: number) => string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(0, ...points.map((p) => p.value));
  // Show every label when there's room, otherwise every other one.
  const labelEvery = points.length > 12 ? Math.ceil(points.length / 8) : 1;

  return (
    <section className="tr-card">
      <h2 className="tr-title">{title}</h2>
      <div className="tr-chart" onMouseLeave={() => setActive(null)}>
        <div className="tr-axis" aria-hidden="true">
          <span>{max > 0 ? axis(max) : ""}</span>
          <span>{axis(0)}</span>
        </div>
        <div className="tr-plot" role="list" aria-label={title}>
          {max === 0 ? <span className="tr-plot-empty">None in this period</span> : null}
          {points.map((p, i) => (
            <div
              key={p.key}
              role="listitem"
              tabIndex={0}
              className={`tr-col${active === i ? " is-active" : ""}`}
              aria-label={`Week of ${p.label}: ${p.display}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <div className="tr-col-track">
                <div
                  className={`tr-bar${p.value === 0 ? " is-zero" : ""}`}
                  style={{ height: max > 0 ? `${(p.value / max) * 100}%` : "0%" }}
                />
              </div>
              <span className="tr-col-label">{i % labelEvery === 0 ? p.label : ""}</span>
              {active === i ? (
                <div
                  className={`tr-tip${i > points.length / 2 ? " is-left" : ""}`}
                  role="tooltip"
                >
                  <span className="tr-tip-week">Week of {p.label}</span>
                  <strong>{p.display}</strong>
                  {p.detail?.map((line) => <span key={line}>{line}</span>)}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Single-hue scale: light = few came back, dark = most came back. */
function heatClass(rate: number): string {
  if (rate <= 0) return "tr-heat-0";
  if (rate < 0.15) return "tr-heat-1";
  if (rate < 0.3) return "tr-heat-2";
  if (rate < 0.5) return "tr-heat-3";
  if (rate < 0.7) return "tr-heat-4";
  return "tr-heat-5";
}

function Retention({ cohorts }: { cohorts: RetentionCohort[] }) {
  return (
    <section className="tr-card">
      <h2 className="tr-title">Retention by sign-up week</h2>
      <p className="tr-meta tr-card-sub">
        Share of each week's sign-ups who were active 1–4 weeks later.
      </p>
      {cohorts.length === 0 ? (
        <p className="tr-empty">No sign-ups in this period. Pick a longer period to see older cohorts.</p>
      ) : (
        <div className="admin-table-wrap tr-table-wrap">
          <table className="tr-retention">
            <thead>
              <tr>
                <th>Signed up</th>
                <th className="admin-num">Users</th>
                {[1, 2, 3, 4].map((n) => (
                  <th key={n} className="admin-num">
                    Week {n}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cohorts.map((c) => (
                <tr key={c.cohortWeek}>
                  <td className="admin-nowrap">{formatWeek(c.cohortWeek)}</td>
                  <td className="admin-num">{c.size}</td>
                  {c.weeks.map((cell, i) =>
                    cell ? (
                      <td
                        key={i}
                        className={`admin-num tr-heat ${heatClass(cell.rate)}`}
                        title={`${cell.active} of ${c.size} active in week ${i + 1}`}
                      >
                        {formatPercent(cell.rate)}
                      </td>
                    ) : (
                      <td key={i} className="admin-num tr-heat-na" title="This week hasn't happened yet">
                        –
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Funnel({ metrics }: { metrics: TractionMetrics }) {
  const steps = metrics.funnel;
  return (
    <section className="tr-card">
      <h2 className="tr-title">Funnel (all time)</h2>
      <p className="tr-meta tr-card-sub">How far users get, as a share of everyone who signed up.</p>
      <ol className="tr-funnel">
        {steps.map((step, i) => {
          const prev = steps[i - 1];
          const lost = prev ? prev.users - step.users : 0;
          return (
            <li key={step.key}>
              <div className="tr-funnel-head">
                <span>{step.label}</span>
                <span className="tr-funnel-num">
                  <strong>{step.users}</strong> · {formatPercent(step.shareOfSignups)}
                </span>
              </div>
              <div className="tr-funnel-track">
                <div
                  className="tr-funnel-bar"
                  style={{ width: `${Math.max(step.shareOfSignups * 100, step.users ? 1 : 0)}%` }}
                />
              </div>
              {prev && lost > 0 ? (
                <span className="tr-meta">{lost} stopped after “{prev.label}”</span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** The same numbers as a table, for reading exact values and copying into a deck. */
function WeeklyTable({ weeks }: { weeks: TractionWeek[] }) {
  return (
    <details className="tr-card tr-details">
      <summary className="tr-title">Weekly numbers as a table</summary>
      <div className="admin-table-wrap tr-table-wrap">
        <table className="admin-table admin-table--dense">
          <thead>
            <tr>
              <th>Week of</th>
              <th className="admin-num">Sign-ups</th>
              <th className="admin-num">Active</th>
              {MONEY_KINDS.map((k) => (
                <th key={k.key} className="admin-num">
                  {k.label}
                </th>
              ))}
              <th className="admin-num">Total moved</th>
            </tr>
          </thead>
          <tbody>
            {[...weeks].reverse().map((w) => (
              <tr key={w.weekStart}>
                <td className="admin-nowrap">{formatWeek(w.weekStart)}</td>
                <td className="admin-num">{w.signups}</td>
                <td className="admin-num">{w.activeUsers}</td>
                {MONEY_KINDS.map((k) => (
                  <td key={k.key} className="admin-num">
                    {formatNairaMinor(w.moneyMinor[k.key])}
                  </td>
                ))}
                <td className="admin-num admin-strong">{formatNairaMinor(w.moneyMinor.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
