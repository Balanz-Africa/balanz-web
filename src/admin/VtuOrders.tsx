import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ApiError } from "../lib/api";
import { listVtuOrders } from "./adminApi";
import { formatAge, formatDate, minutesSince } from "./format";
import type { AdminVtuOrder, VtuOrderStatus, VtuOrderType } from "./types";

const PAGE_SIZE = 25;

const STATUS_TABS: { value: VtuOrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "refunding", label: "Refunding" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
  { value: "success", label: "Success" },
  { value: "created", label: "Created" },
];

const STATUS_HINT: Record<string, string> = {
  created: "Never debited",
  pending: "Debited, awaiting VTpass",
  refunding: "Refund in progress",
};

const BILL_NAMES = { electricity: "Electricity", tv: "TV", exam: "Exam PIN" };

interface VtuOrdersProps {
  token: string;
  onAuthError: () => void;
}

/** Ops view of data, airtime and bill orders. Pending (debited, unresolved) rows are highlighted. */
export default function VtuOrders({ token, onAuthError }: VtuOrdersProps) {
  const [type, setType] = useState<VtuOrderType | "all">("all");
  const [status, setStatus] = useState<VtuOrderStatus | "all">("all");
  const [offset, setOffset] = useState(0);
  const [orders, setOrders] = useState<AdminVtuOrder[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await listVtuOrders(token, {
        type: type === "all" ? undefined : type,
        status: status === "all" ? undefined : status,
        limit: PAGE_SIZE,
        offset,
      });
      setOrders(page.orders);
      setHasMore(page.hasMore);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(err instanceof ApiError ? err.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [token, type, status, offset, onAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  const page = Math.floor(offset / PAGE_SIZE) + 1;
  const pendingOnPage = orders.filter((o) => o.status === "pending").length;

  return (
    <>
      <div className="admin-main-head">
        <div>
          <span className="eyebrow">VTpass</span>
          <h1>VTU orders</h1>
        </div>
        <div className="admin-head-controls">
          <label className="admin-field">
            <span>Type</span>
            <select
              className="admin-select"
              value={type}
              onChange={(e) => {
                setType(e.target.value as VtuOrderType | "all");
                setOffset(0);
              }}
            >
              <option value="all">All orders</option>
              <option value="data">Data</option>
              <option value="airtime">Airtime</option>
              <option value="electricity">Electricity</option>
              <option value="tv">TV</option>
              <option value="exam">Exam PINs</option>
            </select>
          </label>
          <button
            className="button secondary"
            type="button"
            onClick={load}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "admin-spin" : undefined}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>
      </div>

      <div className="admin-tabs" role="tablist">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            role="tab"
            aria-selected={status === tab.value}
            className={`admin-tab${status === tab.value ? " is-active" : ""}`}
            type="button"
            onClick={() => {
              setStatus(tab.value);
              setOffset(0);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error ? <output className="admin-error">{error}</output> : null}
      {pendingOnPage > 0 && status === "all" ? (
        <p className="admin-note">
          {pendingOnPage} pending order{pendingOnPage === 1 ? "" : "s"} on this
          page (highlighted): the customer is debited and VTpass hasn't
          confirmed yet.
        </p>
      ) : null}

      <div className="admin-table-wrap">
        <table className="admin-table admin-table--dense admin-table--cards">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Recipient</th>
              <th className="admin-num">Amount</th>
              <th>Status</th>
              <th>Provider ref</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const isPending = order.status === "pending";
              return (
                <tr
                  key={`${order.type}-${order.id}`}
                  className={isPending ? "admin-row--pending" : undefined}
                >
                  <td>
                    <div className="admin-mono admin-strong admin-nowrap">{order.reference}</div>
                    <div className="admin-sub">{formatDate(order.createdAt)}</div>
                  </td>
                  <td data-label="Customer">
                    <div>{order.customer.email ?? "—"}</div>
                    {order.customer.name ? (
                      <div className="admin-sub">{order.customer.name}</div>
                    ) : null}
                  </td>
                  <td data-label="Product">
                    <div className="admin-strong">
                      {order.type !== "data" && order.type !== "airtime"
                        ? BILL_NAMES[order.type]
                        : `${order.network.toUpperCase()} ${order.type === "data" ? "Data" : "Airtime"}`}
                    </div>
                    {order.plan ? (
                      <div className="admin-sub admin-mono">{order.plan}</div>
                    ) : null}
                  </td>
                  <td data-label="Recipient" className="admin-mono">{order.recipient}</td>
                  <td data-label="Amount" className="admin-num admin-strong">{order.amountFormatted}</td>
                  <td data-label="Status">
                    <span
                      className={`admin-status admin-status--${order.status}`}
                      title={STATUS_HINT[order.status]}
                    >
                      {order.status}
                    </span>
                    {isPending ? (
                      <div className="admin-sub">
                        {formatAge(minutesSince(order.createdAt))} old
                      </div>
                    ) : null}
                    {order.failureReason ? (
                      <div className="admin-sub admin-fail" title={order.failureReason}>
                        {order.failureReason}
                      </div>
                    ) : null}
                  </td>
                  <td data-label="Provider ref" className="admin-mono admin-sub">
                    {order.providerReference ?? "—"}
                  </td>
                </tr>
              );
            })}
            {!loading && orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="admin-empty">
                  No {status === "all" ? "" : `${status} `}orders.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="admin-pager">
        <button
          className="button secondary"
          type="button"
          disabled={offset === 0 || loading}
          onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
        >
          Previous
        </button>
        <span className="admin-page-num">Page {page}</span>
        <button
          className="button secondary"
          type="button"
          disabled={!hasMore || loading}
          onClick={() => setOffset((o) => o + PAGE_SIZE)}
        >
          Next
        </button>
      </div>
    </>
  );
}
