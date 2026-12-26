import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ApiError } from "../lib/api";
import { getEarnings } from "./adminApi";
import { formatNairaCompact, formatNairaMinor, formatWeek } from "./format";
import { changeText, ColumnChart, Kpi, RANGES } from "./Traction";
import type { Earnings as EarningsData, EarningsBreakdown, EarningsWeek } from "./types";

/** Income lines, in the order they appear in the breakdown. */
const SOURCES: { key: keyof EarningsBreakdown; label: string }[] = [
  { key: "dataMinor", label: "Data commission" },
  { key: "airtimeMinor", label: "Airtime commission" },
  { key: "electricityMinor", label: "Electricity commission" },
  { key: "tvMinor", label: "TV commission" },
  { key: "examMinor", label: "Exam PIN commission" },
  { key: "withdrawalFeesMinor", label: "Withdrawal fees" },
];

/** What Flutterwave takes from us, in the same order everywhere. */
const COSTS: { key: "transferCostsMinor" | "depositCostsMinor"; label: string }[] = [
  { key: "transferCostsMinor", label: "Flutterwave transfer costs" },
  { key: "depositCostsMinor", label: "Flutterwave deposit costs" },
];
const costsOf = (b: EarningsBreakdown) => b.transferCostsMinor + b.depositCostsMinor;
const minus = (minor: number) => (minor > 0 ? `−${formatNairaMinor(minor)}` : formatNairaMinor(0));

interface EarningsProps {
  token: string;
  onAuthError: () => void;
}

/** What Balanz itself makes: VTpass commission and withdrawal fees, after what Flutterwave charges us. */
export default function Earnings({ token, onAuthError }: EarningsProps) {
  const [weeks, setWeeks] = useState(8);
  const [data, setData] = useState<EarningsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await getEarnings(token, weeks));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(err instanceof ApiError ? err.message : "Could not load earnings.");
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
          <span className="eyebrow">Money</span>
          <h1>Earnings</h1>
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

      {error ? <output className="admin-error">{error}</output> : null}
      {!data && loading ? <p className="admin-loading">Loading earnings…</p> : null}
      {data ? <EarningsBody data={data} /> : null}
    </>
  );
}

function EarningsBody({ data }: { data: EarningsData }) {
  const { thisWeek, lastWeek, thisMonth, allTime } = data.totals;

  return (
    <div className="tr-stack">
      <p className="tr-definition">
        Earned is the commission VTpass gives us on each successful purchase plus our withdrawal
        fees. Net takes off what Flutterwave charges us for each bank transfer and keeps from each
        deposit. Weeks start Monday (Lagos time). Only successful transactions count. Stamp duty
        belongs to the government, so it isn't here.
      </p>

      <div className="tr-kpis">
        <Kpi
          label="Net this week"
          value={formatNairaMinor(thisWeek.netMinor)}
          change={changeText(thisWeek.netMinor, lastWeek.netMinor, formatNairaMinor)}
          meta={`Earned ${formatNairaMinor(thisWeek.earnedMinor)} · costs ${formatNairaMinor(costsOf(thisWeek))}`}
        />
        <Kpi
          label="Net this month"
          value={formatNairaMinor(thisMonth.netMinor)}
          meta={`Earned ${formatNairaMinor(thisMonth.earnedMinor)} from ${thisMonth.purchases} purchase${thisMonth.purchases === 1 ? "" : "s"}`}
        />
        <Kpi
          label="Net all time"
          value={formatNairaMinor(allTime.netMinor)}
          meta={`Earned ${formatNairaMinor(allTime.earnedMinor)} · costs ${formatNairaMinor(costsOf(allTime))}`}
        />
        <Kpi
          label="Withdrawal fees all time"
          value={formatNairaMinor(allTime.withdrawalFeesMinor)}
          meta={`${allTime.paidWithdrawals} paid · ${allTime.freeWithdrawals} free withdrawal${allTime.freeWithdrawals === 1 ? "" : "s"}`}
        />
      </div>

      <Breakdown totals={data.totals} />

      <ColumnChart
        title="Earned per week"
        points={data.weeks.map((w) => ({
          key: w.weekStart,
          label: formatWeek(w.weekStart),
          value: w.earnedMinor,
          display: `${formatNairaMinor(w.earnedMinor)} earned`,
          detail: [
            ...SOURCES.filter((s) => (w[s.key] as number) > 0).map(
              (s) => `${s.label}: ${formatNairaMinor(w[s.key] as number)}`,
            ),
            ...COSTS.filter((c) => w[c.key] > 0).map((c) => `${c.label}: ${minus(w[c.key])}`),
            `Net: ${formatNairaMinor(w.netMinor)}`,
          ],
        }))}
        axis={formatNairaCompact}
      />

      <WeeklyTable weeks={data.weeks} />
    </div>
  );
}

/** Where the money comes from, per period. */
function Breakdown({ totals }: { totals: EarningsData["totals"] }) {
  const cols: { key: keyof EarningsData["totals"]; label: string }[] = [
    { key: "thisWeek", label: "This week" },
    { key: "thisMonth", label: "This month" },
    { key: "allTime", label: "All time" },
  ];
  return (
    <section className="tr-card">
      <h2 className="tr-title">Where it comes from</h2>
      <div className="admin-table-wrap tr-table-wrap">
        <table className="admin-table admin-table--dense">
          <thead>
            <tr>
              <th>Source</th>
              {cols.map((c) => (
                <th key={c.key} className="admin-num">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SOURCES.map((s) => (
              <tr key={s.key}>
                <td>{s.label}</td>
                {cols.map((c) => (
                  <td key={c.key} className="admin-num">
                    {formatNairaMinor(Number(totals[c.key][s.key] ?? 0))}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="er-subtotal">
              <td>Earned</td>
              {cols.map((c) => (
                <td key={c.key} className="admin-num">
                  {formatNairaMinor(totals[c.key].earnedMinor)}
                </td>
              ))}
            </tr>
            {COSTS.map((cost) => (
              <tr key={cost.key}>
                <td>{cost.label}</td>
                {cols.map((c) => (
                  <td key={c.key} className="admin-num er-cost">
                    {minus(totals[c.key][cost.key])}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="er-total">
              <td>Net</td>
              {cols.map((c) => (
                <td key={c.key} className="admin-num">
                  {formatNairaMinor(totals[c.key].netMinor)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

function WeeklyTable({ weeks }: { weeks: EarningsWeek[] }) {
  return (
    <details className="tr-card tr-details">
      <summary className="tr-title">Weekly earnings as a table</summary>
      <div className="admin-table-wrap tr-table-wrap">
        <table className="admin-table admin-table--dense">
          <thead>
            <tr>
              <th>Week of</th>
              <th className="admin-num">Purchases</th>
              <th className="admin-num">Commission</th>
              <th className="admin-num">Withdrawal fees</th>
              <th className="admin-num">Flutterwave costs</th>
              <th className="admin-num">Net</th>
            </tr>
          </thead>
          <tbody>
            {[...weeks].reverse().map((w) => (
              <tr key={w.weekStart}>
                <td className="admin-nowrap">{formatWeek(w.weekStart)}</td>
                <td className="admin-num">{w.purchases}</td>
                <td className="admin-num">
                  {formatNairaMinor(w.dataMinor + w.airtimeMinor + w.electricityMinor + w.tvMinor + (w.examMinor ?? 0))}
                </td>
                <td className="admin-num">{formatNairaMinor(w.withdrawalFeesMinor)}</td>
                <td className="admin-num">
                  {minus(costsOf(w))}
                </td>
                <td className="admin-num admin-strong">{formatNairaMinor(w.netMinor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
