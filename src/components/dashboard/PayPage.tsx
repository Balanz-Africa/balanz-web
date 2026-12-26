import { useState } from "react";
import { checkAmount, cleanPhone, formatDate, NETWORKS, networkLabel, orderStatus } from "../../lib/format";
import type { BillOrder, DataPlan, VtuOrder } from "../../types/balanz";
import { BuyExamPin, PayElectricity, PayTv } from "./BillsPay";
import { Icon } from "../site/Icon";
import { BalanceNote } from "./BalanceNote";
import { useDash } from "./DashboardContext";
import { PinConfirm, type ConfirmResult } from "./PinConfirm";
import { useLoader } from "./useLoader";
import { ErrorAlert, Skeletons, SubTabs, TileHead } from "./ui";

type OrderResult = { status: string; amountFormatted: string; reference?: string };

/** Network pills shared by Data and Airtime. */
function NetworkTabs({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <div className="s-tabs" role="group" aria-label="Network">
      {NETWORKS.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={value === item.id}
          className={value === item.id ? "on" : undefined}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function PhoneField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="s-field">
      Recipient phone number
      <input
        required
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="0803 000 0000"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

/**
 * Turn a data/airtime order into the modal's result screen. Statuses mirror
 * balanz-backend: success, created/pending (processing), refunded/failed.
 */
function orderOutcome(
  order: OrderResult,
  what: { done: string; pending: string; failed: string },
  details: { label: string; value: string }[],
): ConfirmResult {
  const rows = [
    ...details,
    { label: "Amount", value: order.amountFormatted },
    ...(order.reference ? [{ label: "Reference", value: order.reference }] : []),
  ];
  if (order.status === "success") return { tone: "success", title: what.done, details: rows };
  if (order.status === "failed" || order.status === "refunded") {
    return {
      tone: "failed",
      title: what.failed,
      message: `The network didn't complete it. ${order.amountFormatted} is back in your Balanz wallet.`,
      details: rows,
    };
  }
  return {
    tone: "processing",
    title: what.pending,
    message:
      "The network hasn't confirmed it yet; this usually takes a few minutes. You'll see it under Recent purchases. If it fails, the money comes back to your wallet automatically.",
    details: rows,
  };
}

// ── Data ────────────────────────────────────────────────────────────────────
function BuyData({ onPurchased }: { onPurchased: () => void }) {
  const { api, balance, busy } = useDash();
  const [network, setNetwork] = useState("mtn");
  const [phone, setPhone] = useState("");
  const [selected, setSelected] = useState<DataPlan | null>(null);
  const recipient = cleanPhone(phone);
  const plans = useLoader(
    () => api<{ plans: DataPlan[]; stale: boolean }>(`/data/plans/${network}`),
    [api, network],
  );
  const { refreshBalance } = useDash();
  const priceKobo = selected ? selected.amountNaira * 100 : null;
  const { isOver } = checkAmount(priceKobo, balance?.balanceMinor);

  return (
    <section className="ap-tile ap-tile-wide" aria-label="Buy data">
      <TileHead
        icon="signal"
        title="Buy data"
        body="Pick a network, enter the number, then choose a plan. Paid from your wallet."
      />
      <NetworkTabs
        value={network}
        onChange={(id) => {
          setNetwork(id);
          setSelected(null);
        }}
      />
      <PhoneField value={phone} onChange={setPhone} />

      {plans.error && <ErrorAlert message={plans.error} onRetry={plans.reload} />}
      {plans.data?.stale && (
        <p className="s-caption">Showing recently cached plans. Prices are confirmed at checkout.</p>
      )}
      {!recipient && (plans.data?.plans.length ?? 0) > 0 && (
        <p className="s-caption">Enter a phone number to choose a plan.</p>
      )}
      {!plans.loading && !plans.error && plans.data?.plans.length === 0 && (
        <p className="s-caption">No plans for this network right now. Try another network or check back soon.</p>
      )}

      {!isOver && (
        <BalanceNote amountKobo={null} availableKobo={balance?.balanceMinor} place="in your wallet" />
      )}
      {plans.loading ? (
        <Skeletons count={4} />
      ) : (
        <ul className="ap-plan-list">
          {(plans.data?.plans ?? []).map((plan) => {
            const on = selected?.variationCode === plan.variationCode;
            return (
              <li key={plan.variationCode}>
                <button
                  type="button"
                  className={on ? "ap-plan is-selected" : "ap-plan"}
                  disabled={!recipient || busy}
                  aria-pressed={on}
                  onClick={() => setSelected(plan)}
                >
                  <span className="ap-plan-main">
                    <strong>{plan.name}</strong>
                    <span className="s-caption">{plan.validity ?? networkLabel(network)}</span>
                  </span>
                  <span className="ap-plan-price">₦{plan.amountNaira.toLocaleString()}</span>
                  <span className="s-btn-arrow" aria-hidden>
                    <Icon name="chevronRight" size={16} strokeWidth={2} />
                  </span>
                </button>
                {on && isOver && (
                  <BalanceNote
                    amountKobo={priceKobo}
                    availableKobo={balance?.balanceMinor}
                    place="in your wallet"
                    backTo={{ section: "pay", sub: "data", label: "Back to data" }}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}

      {selected && !isOver && (
        <PinConfirm
          key={selected.variationCode + recipient}
          eyebrow="You're buying"
          summary={`${selected.name} · ₦${selected.amountNaira.toLocaleString()}`}
          detail={`For ${recipient} on ${networkLabel(network)}, paid from your Balanz wallet.`}
          payLabel={`Pay ₦${selected.amountNaira.toLocaleString()}`}
          onClose={() => setSelected(null)}
          onConfirm={async (pin, idempotencyKey) => {
            const order = await api<OrderResult>("/data/orders", {
              method: "POST",
              body: JSON.stringify({
                network,
                variationCode: selected.variationCode,
                phone: recipient,
                pin,
                idempotencyKey,
              }),
            });
            onPurchased();
            refreshBalance().catch(() => undefined);
            return orderOutcome(
              order,
              { done: "Data sent", pending: "Your data is on its way", failed: "Data purchase failed" },
              [
                { label: "Plan", value: selected.name },
                { label: "To", value: `${recipient} (${networkLabel(network)})` },
              ],
            );
          }}
        />
      )}
    </section>
  );
}

// ── Airtime ─────────────────────────────────────────────────────────────────
// Backend limits: min ₦50 (airtime.service MIN_AIRTIME_MINOR), max ₦100,000
// (airtime.routes amountNairaSchema(100000)).
const AIRTIME_MIN = 50;
const AIRTIME_MAX = 100_000;
const AIRTIME_CHIPS = [100, 200, 500, 1000];

function BuyAirtime({ onPurchased }: { onPurchased: () => void }) {
  const { api, balance, busy } = useDash();
  const [network, setNetwork] = useState("mtn");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [confirming, setConfirming] = useState(false);
  const recipient = cleanPhone(phone);
  const amountNaira = Number(amount);
  const amountError =
    amount === ""
      ? ""
      : !Number.isInteger(amountNaira)
        ? "Enter a whole naira amount."
        : amountNaira < AIRTIME_MIN
          ? `Minimum airtime is ₦${AIRTIME_MIN}.`
          : amountNaira > AIRTIME_MAX
            ? `Maximum airtime is ₦${AIRTIME_MAX.toLocaleString()}.`
            : "";
  const { isOver } = checkAmount(amountNaira * 100, balance?.balanceMinor);
  const canContinue = recipient.length >= 7 && amount !== "" && !amountError && !isOver;
  const { refreshBalance } = useDash();

  return (
    <section className="ap-tile ap-tile-wide" aria-label="Buy airtime">
      <TileHead
        icon="phone"
        title="Buy airtime"
        body="Top up any number on MTN, Airtel, Glo or 9mobile. Paid from your wallet."
      />
      <NetworkTabs
        value={network}
        onChange={(id) => {
          setNetwork(id);
          setConfirming(false);
        }}
      />
      <div className="ap-form-grid">
        <PhoneField
          value={phone}
          onChange={(v) => {
            setPhone(v);
            setConfirming(false);
          }}
        />
        <label className={amountError ? "s-field ap-amount is-error" : "s-field ap-amount"}>
          Amount
          <input
            required
            type="number"
            inputMode="numeric"
            min={AIRTIME_MIN}
            max={AIRTIME_MAX}
            step={1}
            placeholder="500"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setConfirming(false);
            }}
          />
          <span aria-hidden>₦</span>
          {amountError && <small>{amountError}</small>}
        </label>
      </div>
      <div className="ap-chips" role="group" aria-label="Quick amounts">
        {AIRTIME_CHIPS.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={amountNaira === n}
            onClick={() => {
              setAmount(String(n));
              setConfirming(false);
            }}
          >
            ₦{n.toLocaleString()}
          </button>
        ))}
      </div>
      <BalanceNote
        amountKobo={amountNaira * 100}
        availableKobo={balance?.balanceMinor}
        minKobo={AIRTIME_MIN * 100}
        limitKobo={AIRTIME_MAX * 100}
        wholeNaira
        place="in your wallet"
        verb="Buy"
        onUseMax={(max) => {
          setAmount(max);
          setConfirming(false);
        }}
        backTo={{ section: "pay", sub: "airtime", label: "Back to airtime" }}
      />

      <button
        type="button"
        className="s-btn s-btn-primary"
        disabled={!canContinue || busy}
        onClick={() => setConfirming(true)}
      >
        Continue
        <span className="s-btn-arrow" aria-hidden>
          <Icon name="arrowRight" size={18} strokeWidth={2} />
        </span>
      </button>
      {confirming && !isOver && (
        <PinConfirm
          key={`${network}${recipient}${amountNaira}`}
          eyebrow="You're buying"
          summary={`₦${amountNaira.toLocaleString()} ${networkLabel(network)} airtime`}
          detail={`For ${recipient}, paid from your Balanz wallet.`}
          payLabel={`Pay ₦${amountNaira.toLocaleString()}`}
          onClose={(result) => {
            setConfirming(false);
            if (result) setAmount(""); // paid: start fresh next time
          }}
          onConfirm={async (pin, idempotencyKey) => {
            const order = await api<OrderResult>("/airtime/orders", {
              method: "POST",
              body: JSON.stringify({ network, amountNaira, phone: recipient, pin, idempotencyKey }),
            });
            onPurchased();
            refreshBalance().catch(() => undefined);
            return orderOutcome(
              order,
              { done: "Airtime sent", pending: "Your airtime is on its way", failed: "Airtime top-up failed" },
              [{ label: "To", value: `${recipient} (${networkLabel(network)})` }],
            );
          }}
        />
      )}
    </section>
  );
}

// ── Recent purchases (data, airtime, electricity, TV, exam PINs) ────────────
const asList = <T,>(data: unknown): T[] =>
  Array.isArray(data) ? data : ((data as { orders?: T[] })?.orders ?? []);

interface PurchaseRow {
  id: string;
  title: string;
  recipient: string;
  icon: "signal" | "phone" | "bolt" | "device" | "book";
  amountFormatted: string;
  status: string;
  createdAt: string;
  /** "Token: …" or "PIN: …", once it went through. */
  token?: string;
}

const BILL_ICONS: Record<BillOrder["category"], PurchaseRow["icon"]> = {
  electricity: "bolt",
  tv: "device",
  exam: "book",
};

function RecentPurchases({ tick }: { tick: number }) {
  const { api } = useDash();
  const orders = useLoader(async () => {
    const [data, airtime, bills] = await Promise.all([
      api<unknown>("/data/orders"),
      api<unknown>("/airtime/orders"),
      // An older backend without bills must not hide the other purchases.
      api<unknown>("/bills/orders").catch(() => []),
    ]);
    const vtu = (o: VtuOrder, kind: "data" | "airtime"): PurchaseRow => ({
      id: `${kind}-${o.id}`,
      title: `${networkLabel(o.network)} ${kind}`,
      recipient: o.recipientPhone,
      icon: kind === "data" ? "signal" : "phone",
      amountFormatted: o.amountFormatted,
      status: o.status,
      createdAt: o.createdAt,
    });
    const all: PurchaseRow[] = [
      ...asList<VtuOrder>(data).map((o) => vtu(o, "data")),
      ...asList<VtuOrder>(airtime).map((o) => vtu(o, "airtime")),
      ...asList<BillOrder>(bills).map((o) => ({
        id: `bill-${o.id}`,
        title: o.productName,
        recipient: o.customerNumber,
        icon: BILL_ICONS[o.category] ?? "bolt",
        amountFormatted: o.amountFormatted,
        status: o.status,
        createdAt: o.createdAt,
        token:
          o.status !== "success" || !o.token
            ? undefined
            : o.category === "exam"
              ? `PIN: ${o.token}${o.serial ? ` · Serial: ${o.serial}` : ""}`
              : `Token: ${o.token}`,
      })),
    ];
    return all
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 10);
  }, [api, tick]);

  return (
    <section className="ap-tile ap-tile-wide" aria-label="Recent purchases">
      <TileHead icon="clock" title="Recent purchases" />
      {orders.error ? (
        <ErrorAlert message={orders.error} onRetry={orders.reload} />
      ) : orders.loading ? (
        <Skeletons count={3} />
      ) : orders.data && orders.data.length > 0 ? (
        <ul className="ap-activity">
          {orders.data.map((o) => {
            const st = orderStatus(o.status);
            return (
              <li key={o.id}>
                <span className="ap-icon-well">
                  <Icon name={o.icon} size={16} />
                </span>
                <span className="ap-activity-main">
                  <strong>
                    {o.title} · {o.recipient}
                  </strong>
                  <span className="s-caption">{formatDate(o.createdAt)}</span>
                  {o.token && <span className="ap-token">{o.token}</span>}
                </span>
                <span className="ap-activity-side">
                  {o.amountFormatted}
                  <span className={`s-status ${st.cls}`}>{st.label}</span>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="s-caption">No purchases yet.</p>
      )}
    </section>
  );
}

export function PayPage({ sub }: { sub?: string }) {
  const active =
    sub === "airtime" || sub === "electricity" || sub === "tv" || sub === "exams" ? sub : "data";
  const [tick, setTick] = useState(0);
  const bump = () => setTick((t) => t + 1);

  return (
    <>
      <SubTabs
        section="pay"
        active={active}
        label="Pay"
        tabs={[
          { id: "data", label: "Data" },
          { id: "airtime", label: "Airtime" },
          { id: "electricity", label: "Electricity" },
          { id: "tv", label: "TV" },
          { id: "exams", label: "Exam PINs" },
        ]}
      />
      <div className="ap-grid">
        {active === "airtime" ? (
          <BuyAirtime onPurchased={bump} />
        ) : active === "electricity" ? (
          <PayElectricity onPurchased={bump} />
        ) : active === "tv" ? (
          <PayTv onPurchased={bump} />
        ) : active === "exams" ? (
          <BuyExamPin onPurchased={bump} />
        ) : (
          <BuyData onPurchased={bump} />
        )}
        <RecentPurchases tick={tick} />
      </div>
    </>
  );
}
