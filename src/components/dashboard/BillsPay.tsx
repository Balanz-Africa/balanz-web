import { useState, type ComponentProps } from "react";
import { checkAmount, cleanPhone } from "../../lib/format";
import type { BillCustomer, BillOrder, BillPlan } from "../../types/balanz";
import { Icon } from "../site/Icon";
import { BalanceNote } from "./BalanceNote";
import { useDash } from "./DashboardContext";
import { PinConfirm, type ConfirmResult } from "./PinConfirm";
import { useLoader } from "./useLoader";
import { ErrorAlert, Skeletons, TileHead } from "./ui";

/** VTpass serviceIDs, in the order people most often look for them. */
const DISCOS = [
  { id: "ikeja-electric", label: "Ikeja Electric (IKEDC)" },
  { id: "eko-electric", label: "Eko Electric (EKEDC)" },
  { id: "abuja-electric", label: "Abuja Electric (AEDC)" },
  { id: "ibadan-electric", label: "Ibadan Electric (IBEDC)" },
  { id: "enugu-electric", label: "Enugu Electric (EEDC)" },
  { id: "portharcourt-electric", label: "Port Harcourt Electric (PHED)" },
  { id: "kano-electric", label: "Kano Electric (KEDCO)" },
  { id: "kaduna-electric", label: "Kaduna Electric (KAEDCO)" },
  { id: "jos-electric", label: "Jos Electric (JED)" },
  { id: "benin-electric", label: "Benin Electric (BEDC)" },
  { id: "aba-electric", label: "Aba Electric (ABA)" },
  { id: "yola-electric", label: "Yola Electric (YEDC)" },
];

const TV_PROVIDERS = [
  { id: "dstv", label: "DStv" },
  { id: "gotv", label: "GOtv" },
  { id: "startimes", label: "StarTimes" },
  { id: "showmax", label: "Showmax" },
];

// Backend: electricity min ₦1,000 (bills.service), max ₦500,000 (bills.routes).
const POWER_MIN = 1000;
const POWER_MAX = 500_000;
const POWER_CHIPS = [1000, 2000, 5000, 10000];

const naira = (n: number) => `₦${n.toLocaleString()}`;
const digitsOnly = (v: string) => v.replace(/\D/g, "");

/** 20-digit tokens read better in blocks of four. */
function formatToken(token: string) {
  const digits = digitsOnly(token);
  return digits.length >= 16 ? digits.replace(/(\d{4})(?=\d)/g, "$1 ") : token;
}

/** What an order says once it went through; exam orders carry a PIN, not a meter token. */
function successMessage(order: BillOrder) {
  if (order.category === "exam") {
    return order.token
      ? "Anyone with this PIN can use it. It's also saved under Recent purchases."
      : "You've paid, but we don't have your PIN yet. Message support with the reference and we'll get it for you.";
  }
  return order.token ? "Enter the token on your meter. It's also saved under Recent purchases." : undefined;
}

function billOutcome(order: BillOrder, what: { done: string; pending: string; failed: string }): ConfirmResult {
  const details = [
    { label: "For", value: order.customerName ? `${order.customerNumber} (${order.customerName})` : order.customerNumber },
    ...(order.status === "success" && order.token ? [order.category === "exam" ? { label: "PIN", value: order.token } : { label: "Token", value: formatToken(order.token) }] : []),
    ...(order.status === "success" && order.serial ? [{ label: "Serial number", value: order.serial }] : []),
    ...(order.status === "success" && order.units ? [{ label: "Units", value: order.units }] : []),
    { label: "Amount", value: order.amountFormatted },
    { label: "Reference", value: order.reference },
  ];
  if (order.status === "success") {
    return {
      tone: "success",
      title: what.done,
      message: successMessage(order),
      details,
    };
  }
  if (order.status === "failed" || order.status === "refunded") {
    return {
      tone: "failed",
      title: what.failed,
      message: `${order.failureReason ? `${order.failureReason} ` : ""}${order.amountFormatted} is back in your Balanz wallet.`,
      details,
    };
  }
  return {
    tone: "processing",
    title: what.pending,
    message:
      "The biller hasn't confirmed it yet; this usually takes a few minutes. You'll see it under Recent purchases. If it fails, the money comes back to your wallet automatically.",
    details,
  };
}

function CustomerLine({ customer }: { customer: BillCustomer }) {
  return (
    <p className="ap-customer">
      <Icon name="user" size={16} />
      <span>
        <strong>{customer.customerName}</strong>
        {customer.currentBouquet ? ` · Current plan: ${customer.currentBouquet}` : ""}
        {customer.address ? <span className="s-caption"> · {customer.address}</span> : null}
      </span>
    </p>
  );
}

/** Fixed prices to choose from; one that costs more than the wallet holds says so under it. */
function PlanList({
  plans,
  selected,
  isOver,
  disabled,
  caption,
  onChoose,
  backTo,
}: {
  plans: BillPlan[];
  selected: BillPlan | null;
  isOver: boolean;
  disabled: boolean;
  caption: (plan: BillPlan) => string;
  onChoose: (plan: BillPlan) => void;
  backTo: ComponentProps<typeof BalanceNote>["backTo"];
}) {
  const { balance } = useDash();
  return (
    <ul className="ap-plan-list">
      {plans.map((plan) => {
        const on = selected?.variationCode === plan.variationCode;
        return (
          <li key={plan.variationCode}>
            <button
              type="button"
              className={on ? "ap-plan is-selected" : "ap-plan"}
              disabled={disabled}
              onClick={() => onChoose(plan)}
            >
              <span className="ap-plan-main">
                <strong>{plan.name}</strong>
                <span className="s-caption">{caption(plan)}</span>
              </span>
              <span className="ap-plan-price">{naira(plan.amountNaira)}</span>
              <span className="s-btn-arrow" aria-hidden>
                <Icon name="chevronRight" size={16} strokeWidth={2} />
              </span>
            </button>
            {isOver && on && (
              <BalanceNote
                amountKobo={plan.amountNaira * 100}
                availableKobo={balance?.balanceMinor}
                place="in your wallet"
                backTo={backTo}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

// ── Electricity ─────────────────────────────────────────────────────────────
export function PayElectricity({ onPurchased }: { onPurchased: () => void }) {
  const { api, balance, busy, refreshBalance } = useDash();
  const [disco, setDisco] = useState(DISCOS[0].id);
  const [meterType, setMeterType] = useState<"prepaid" | "postpaid">("prepaid");
  const [meter, setMeter] = useState("");
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");
  const [customer, setCustomer] = useState<BillCustomer | null>(null);
  const [checking, setChecking] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [confirming, setConfirming] = useState(false);

  const meterNumber = digitsOnly(meter);
  const amountNaira = Number(amount);
  const amountError =
    amount === ""
      ? ""
      : !Number.isInteger(amountNaira)
        ? "Enter a whole naira amount."
        : amountNaira < POWER_MIN
          ? `Minimum is ${naira(POWER_MIN)}.`
          : amountNaira > POWER_MAX
            ? `Maximum is ${naira(POWER_MAX)}.`
            : "";
  const recipientPhone = cleanPhone(phone);
  const { isOver } = checkAmount(amountNaira * 100, balance?.balanceMinor);
  const canContinue =
    meterNumber.length >= 6 && amount !== "" && !amountError && !isOver && recipientPhone.length >= 7;
  const discoLabel = DISCOS.find((d) => d.id === disco)?.label ?? disco;

  const resetLookup = () => {
    setCustomer(null);
    setLookupError("");
    setConfirming(false);
  };

  // Look the meter up first so the PIN screen shows whose meter it is.
  const proceed = async () => {
    setLookupError("");
    if (!customer) {
      setChecking(true);
      try {
        setCustomer(
          await api<BillCustomer>("/bills/electricity/verify", {
            method: "POST",
            body: JSON.stringify({ serviceId: disco, meterType, meterNumber }),
          }),
        );
      } catch (error) {
        setLookupError(error instanceof Error ? error.message : "We couldn't check that meter number.");
        return;
      } finally {
        setChecking(false);
      }
    }
    setConfirming(true);
  };

  return (
    <section className="ap-tile ap-tile-wide" aria-label="Pay electricity">
      <TileHead
        icon="bolt"
        title="Pay electricity"
        body="Buy a prepaid token or pay a postpaid bill for any meter. Paid from your wallet."
      />
      <div className="ap-form-grid">
        <label className="s-field">
          Electricity company
          <select
            className="ap-select"
            value={disco}
            onChange={(e) => {
              setDisco(e.target.value);
              resetLookup();
            }}
          >
            {DISCOS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </label>
        <div className="s-field">
          Meter type
          <div className="s-tabs" role="group" aria-label="Meter type">
            {(["prepaid", "postpaid"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={meterType === t}
                className={meterType === t ? "on" : undefined}
                onClick={() => {
                  setMeterType(t);
                  resetLookup();
                }}
              >
                {t === "prepaid" ? "Prepaid" : "Postpaid"}
              </button>
            ))}
          </div>
        </div>
      </div>
      <label className="s-field">
        Meter number
        <input
          required
          inputMode="numeric"
          placeholder="e.g. 45012345678"
          value={meter}
          onChange={(e) => {
            setMeter(e.target.value);
            resetLookup();
          }}
        />
      </label>
      {customer && <CustomerLine customer={customer} />}
      {lookupError && <ErrorAlert message={lookupError} />}
      <div className="ap-form-grid">
        <label className={amountError ? "s-field ap-amount is-error" : "s-field ap-amount"}>
          Amount
          <input
            required
            type="number"
            inputMode="numeric"
            min={POWER_MIN}
            max={POWER_MAX}
            step={1}
            placeholder="2000"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setConfirming(false);
            }}
          />
          <span aria-hidden>₦</span>
          {amountError && <small>{amountError}</small>}
        </label>
        <label className="s-field">
          Phone number
          <input
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="For the receipt"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
      </div>
      <div className="ap-chips" role="group" aria-label="Quick amounts">
        {POWER_CHIPS.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={amountNaira === n}
            onClick={() => {
              setAmount(String(n));
              setConfirming(false);
            }}
          >
            {naira(n)}
          </button>
        ))}
      </div>
      <BalanceNote
        amountKobo={amountNaira * 100}
        availableKobo={balance?.balanceMinor}
        minKobo={POWER_MIN * 100}
        limitKobo={POWER_MAX * 100}
        wholeNaira
        place="in your wallet"
        verb="Pay"
        onUseMax={(max) => {
          setAmount(max);
          setConfirming(false);
        }}
        backTo={{ section: "pay", sub: "electricity", label: "Back to electricity" }}
      />

      <button
        type="button"
        className="s-btn s-btn-primary"
        disabled={!canContinue || busy || checking}
        onClick={proceed}
      >
        {checking ? "Checking meter…" : "Continue"}
        <span className="s-btn-arrow" aria-hidden>
          <Icon name="arrowRight" size={18} strokeWidth={2} />
        </span>
      </button>

      {confirming && customer && !isOver && (
        <PinConfirm
          key={`${disco}${meterType}${meterNumber}${amountNaira}`}
          eyebrow="You're paying"
          summary={`${naira(amountNaira)} ${meterType} electricity`}
          detail={`Meter ${meterNumber} (${customer.customerName}) on ${discoLabel}, paid from your Balanz wallet.`}
          payLabel={`Pay ${naira(amountNaira)}`}
          onClose={(result) => {
            setConfirming(false);
            if (result) setAmount("");
          }}
          onConfirm={async (pin, idempotencyKey) => {
            const order = await api<BillOrder>("/bills/electricity/orders", {
              method: "POST",
              body: JSON.stringify({
                serviceId: disco,
                meterType,
                meterNumber,
                amountNaira,
                phone: recipientPhone,
                pin,
                idempotencyKey,
              }),
            });
            onPurchased();
            refreshBalance().catch(() => undefined);
            return billOutcome(order, {
              done: meterType === "prepaid" ? "Here's your token" : "Bill paid",
              pending: "Your payment is processing",
              failed: "Electricity payment failed",
            });
          }}
        />
      )}
    </section>
  );
}

// ── TV ──────────────────────────────────────────────────────────────────────
export function PayTv({ onPurchased }: { onPurchased: () => void }) {
  const { api, balance, busy, refreshBalance } = useDash();
  const [provider, setProvider] = useState("dstv");
  const [smartcard, setSmartcard] = useState("");
  const [phone, setPhone] = useState("");
  const [customer, setCustomer] = useState<BillCustomer | null>(null);
  const [checking, setChecking] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [selected, setSelected] = useState<BillPlan | null>(null);
  const plans = useLoader(
    () => api<{ plans: BillPlan[]; stale: boolean }>(`/bills/tv/${provider}/plans`),
    [api, provider],
  );

  const showmax = provider === "showmax";
  const smartcardNumber = digitsOnly(smartcard);
  const recipientPhone = cleanPhone(phone);
  const ready = (showmax || smartcardNumber.length >= 6) && recipientPhone.length >= 7;
  const providerLabel = TV_PROVIDERS.find((p) => p.id === provider)?.label ?? provider;

  const priceKobo = selected ? selected.amountNaira * 100 : null;
  const { isOver } = checkAmount(priceKobo, balance?.balanceMinor);

  const choose = async (plan: BillPlan) => {
    setLookupError("");
    if (checkAmount(plan.amountNaira * 100, balance?.balanceMinor).isOver) {
      setSelected(plan); // the note under the plan explains what's missing
      return;
    }
    if (!showmax && !customer) {
      setChecking(plan.variationCode);
      try {
        setCustomer(
          await api<BillCustomer>("/bills/tv/verify", {
            method: "POST",
            body: JSON.stringify({ provider, smartcardNumber }),
          }),
        );
      } catch (error) {
        setLookupError(error instanceof Error ? error.message : "We couldn't check that smartcard number.");
        return;
      } finally {
        setChecking(null);
      }
    }
    setSelected(plan);
  };

  return (
    <section className="ap-tile ap-tile-wide" aria-label="Pay for TV">
      <TileHead
        icon="device"
        title="Pay for TV"
        body="Renew or change a DStv, GOtv, StarTimes or Showmax plan. Paid from your wallet."
      />
      <div className="s-tabs" role="group" aria-label="TV provider">
        {TV_PROVIDERS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={provider === p.id}
            className={provider === p.id ? "on" : undefined}
            onClick={() => {
              setProvider(p.id);
              setCustomer(null);
              setLookupError("");
              setSelected(null);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="ap-form-grid">
        {!showmax && (
          <label className="s-field">
            Smartcard / IUC number
            <input
              required
              inputMode="numeric"
              placeholder="e.g. 7012345678"
              value={smartcard}
              onChange={(e) => {
                setSmartcard(e.target.value);
                setCustomer(null);
                setLookupError("");
              }}
            />
          </label>
        )}
        <label className="s-field">
          Phone number
          <input
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={showmax ? "The number on your Showmax account" : "For the receipt"}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
      </div>
      {customer && <CustomerLine customer={customer} />}
      {lookupError && <ErrorAlert message={lookupError} />}

      {plans.error && <ErrorAlert message={plans.error} onRetry={plans.reload} />}
      {!ready && (plans.data?.plans.length ?? 0) > 0 && (
        <p className="s-caption">
          {showmax ? "Enter your phone number to choose a plan." : "Enter the smartcard and phone number to choose a plan."}
        </p>
      )}
      {!plans.loading && !plans.error && plans.data?.plans.length === 0 && (
        <p className="s-caption">No {providerLabel} plans right now. Check back soon.</p>
      )}
      {!isOver && (
        <BalanceNote amountKobo={null} availableKobo={balance?.balanceMinor} place="in your wallet" />
      )}
      {plans.loading ? (
        <Skeletons count={4} />
      ) : (
        <PlanList
          plans={plans.data?.plans ?? []}
          selected={selected}
          isOver={isOver}
          disabled={!ready || busy || checking !== null}
          caption={(plan) => (checking === plan.variationCode ? "Checking smartcard…" : providerLabel)}
          onChoose={choose}
          backTo={{ section: "pay", sub: "tv", label: "Back to TV" }}
        />
      )}

      {selected && !isOver && (showmax || customer) && (
        <PinConfirm
          key={selected.variationCode + smartcardNumber + recipientPhone}
          eyebrow="You're paying"
          summary={`${providerLabel} ${selected.name} · ${naira(selected.amountNaira)}`}
          detail={
            showmax
              ? `For the Showmax account on ${recipientPhone}, paid from your Balanz wallet.`
              : `Smartcard ${smartcardNumber}${customer ? ` (${customer.customerName})` : ""}, paid from your Balanz wallet.`
          }
          payLabel={`Pay ${naira(selected.amountNaira)}`}
          onClose={() => setSelected(null)}
          onConfirm={async (pin, idempotencyKey) => {
            const order = await api<BillOrder>("/bills/tv/orders", {
              method: "POST",
              body: JSON.stringify({
                provider,
                ...(showmax ? {} : { smartcardNumber }),
                variationCode: selected.variationCode,
                phone: recipientPhone,
                pin,
                idempotencyKey,
              }),
            });
            onPurchased();
            refreshBalance().catch(() => undefined);
            return billOutcome(order, {
              done: "Subscription paid",
              pending: "Your payment is processing",
              failed: "TV payment failed",
            });
          }}
        />
      )}
    </section>
  );
}

// ── Exam PINs ───────────────────────────────────────────────────────────────
const EXAMS = [
  { id: "waec", label: "WAEC" },
  { id: "jamb", label: "JAMB" },
];

export function BuyExamPin({ onPurchased }: { onPurchased: () => void }) {
  const { api, balance, busy, refreshBalance } = useDash();
  const [exam, setExam] = useState("waec");
  const [profile, setProfile] = useState("");
  const [phone, setPhone] = useState("");
  const [customer, setCustomer] = useState<BillCustomer | null>(null);
  const [checking, setChecking] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [selected, setSelected] = useState<BillPlan | null>(null);
  const plans = useLoader(
    () => api<{ plans: BillPlan[]; stale: boolean }>(`/bills/exams/${exam}/plans`),
    [api, exam],
  );

  const jamb = exam === "jamb";
  const examLabel = jamb ? "JAMB" : "WAEC";
  const profileId = digitsOnly(profile);
  const recipientPhone = cleanPhone(phone);
  const ready = (!jamb || profileId.length === 10) && recipientPhone.length >= 7;
  const { isOver } = checkAmount(selected ? selected.amountNaira * 100 : null, balance?.balanceMinor);

  // For JAMB, look the Profile ID up first so the PIN screen shows whose it is.
  const choose = async (plan: BillPlan) => {
    setLookupError("");
    if (checkAmount(plan.amountNaira * 100, balance?.balanceMinor).isOver) {
      setSelected(plan); // the note under the plan explains what's missing
      return;
    }
    if (jamb && !customer) {
      setChecking(plan.variationCode);
      try {
        setCustomer(
          await api<BillCustomer>("/bills/exams/jamb/verify", {
            method: "POST",
            body: JSON.stringify({ profileId, variationCode: plan.variationCode }),
          }),
        );
      } catch (error) {
        setLookupError(error instanceof Error ? error.message : "We couldn't check that Profile ID.");
        return;
      } finally {
        setChecking(null);
      }
    }
    setSelected(plan);
  };

  return (
    <section className="ap-tile ap-tile-wide" aria-label="Buy exam PINs">
      <TileHead
        icon="book"
        title="Buy exam PINs"
        body="Check a WAEC result or register for JAMB. Paid from your wallet."
      />
      <div className="s-tabs" role="group" aria-label="Exam">
        {EXAMS.map((e) => (
          <button
            key={e.id}
            type="button"
            aria-pressed={exam === e.id}
            className={exam === e.id ? "on" : undefined}
            onClick={() => {
              setExam(e.id);
              setLookupError("");
              setSelected(null);
            }}
          >
            {e.label}
          </button>
        ))}
      </div>
      <div className="ap-form-grid">
        {jamb && (
          <label className="s-field">
            JAMB Profile ID
            <input
              required
              inputMode="numeric"
              placeholder="10 digits, texted by JAMB"
              value={profile}
              onChange={(e) => {
                setProfile(e.target.value);
                setCustomer(null);
                setSelected(null);
                setLookupError("");
              }}
            />
          </label>
        )}
        <label className="s-field">
          Phone number
          <input
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0803 000 0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
      </div>
      {jamb && customer && <CustomerLine customer={customer} />}
      {lookupError && <ErrorAlert message={lookupError} />}

      {plans.error && <ErrorAlert message={plans.error} onRetry={plans.reload} />}
      {!ready && (plans.data?.plans.length ?? 0) > 0 && (
        <p className="s-caption">
          {jamb ? "Enter the 10-digit Profile ID and phone number to choose a PIN." : "Enter your phone number to choose a PIN."}
        </p>
      )}
      {!plans.loading && !plans.error && plans.data?.plans.length === 0 && (
        <p className="s-caption">No {examLabel} PINs on sale right now. Check back soon.</p>
      )}
      {!isOver && (
        <BalanceNote amountKobo={null} availableKobo={balance?.balanceMinor} place="in your wallet" />
      )}
      {plans.loading ? (
        <Skeletons count={jamb ? 4 : 1} />
      ) : (
        <PlanList
          plans={plans.data?.plans ?? []}
          selected={selected}
          isOver={isOver}
          disabled={!ready || busy || checking !== null}
          caption={(plan) =>
            checking === plan.variationCode ? "Checking Profile ID…" : jamb ? "JAMB" : "WAEC result checker"
          }
          onChoose={choose}
          backTo={{ section: "pay", sub: "exams", label: "Back to exam PINs" }}
        />
      )}

      {selected && !isOver && (!jamb || customer) && (
        <PinConfirm
          key={exam + selected.variationCode + profileId + recipientPhone}
          eyebrow="You're buying"
          summary={`${examLabel} ${selected.name} · ${naira(selected.amountNaira)}`}
          detail={
            jamb
              ? `Profile ID ${profileId}${customer ? ` (${customer.customerName})` : ""}, paid from your Balanz wallet.`
              : "One result checker PIN, paid from your Balanz wallet."
          }
          payLabel={`Pay ${naira(selected.amountNaira)}`}
          onClose={() => setSelected(null)}
          onConfirm={async (pin, idempotencyKey) => {
            const order = await api<BillOrder>("/bills/exams/orders", {
              method: "POST",
              body: JSON.stringify({
                exam,
                ...(jamb ? { profileId } : {}),
                variationCode: selected.variationCode,
                phone: recipientPhone,
                pin,
                idempotencyKey,
              }),
            });
            onPurchased();
            refreshBalance().catch(() => undefined);
            return billOutcome(order, {
              done: order.token ? "Here's your PIN" : "Payment received",
              pending: "Your PIN is on its way",
              failed: "We couldn't buy that PIN",
            });
          }}
        />
      )}
    </section>
  );
}
