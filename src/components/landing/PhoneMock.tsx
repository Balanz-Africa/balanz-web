import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { m, useReducedMotion } from "framer-motion";
import { Icon, type IconName } from "../site/Icon";
import { EASE_OUT } from "../site/motion";
import { CountUp } from "./CountUp";
import { LinkBankDemo } from "./LinkBankDemo";
import { AccountIcon } from "./sampleAccounts";
import {
  LINKABLE_ACCOUNTS,
  naira,
  SAMPLE_ACCOUNTS,
  SAMPLE_AMOUNTS,
  total,
  type AccountId,
  type Amounts,
  type LinkableAccount,
  type SampleAccount,
} from "./sampleData";

// A small working copy of the app for the hero. Everything happens on the page:
// nothing is sent anywhere, and it never asks for a PIN, so that nobody types
// their real one into a demo. Names, prices and amounts are made up.

type Tab = "home" | "accounts" | "savings";
type FlowId = "add" | "send" | "data" | "airtime" | "save";
type Screen =
  | { at: Tab }
  | { at: "account"; id: AccountId }
  | { at: "flow"; flow: FlowId }
  | { at: "link" };

interface Activity {
  icon: IconName;
  title: string;
  /** Negative when money left. */
  amount: number;
}

const GOAL = { name: "New laptop", target: 240_000, saved: 96_000 };

interface Option {
  label: string;
  price: number;
}
const money = (...prices: number[]): Option[] =>
  prices.map((price) => ({ label: naira(price), price }));

interface Flow {
  title: string;
  icon: IconName;
  /** First choice, if there is one: who or which network. */
  who?: { label: string; options: string[] };
  what: string;
  options: Option[];
  /** What the confirm and success screens call it. */
  sentence: (option: Option, who: string) => string;
  /** Short name for the activity list. */
  entry: (option: Option, who: string) => string;
  done: string;
}

const NETWORKS = { label: "Network", options: ["MTN", "Airtel", "Glo", "9mobile"] };

const FLOWS: Record<FlowId, Flow> = {
  add: {
    title: "Add money",
    icon: "plus",
    what: "Amount",
    options: money(2_000, 5_000, 10_000, 20_000),
    sentence: (o) => `Transfer ${naira(o.price)} from your GTBank app to your Balanz account number`,
    entry: () => "From GTBank",
    done: "Money added",
  },
  send: {
    title: "Send money",
    icon: "send",
    who: { label: "To", options: ["Ada", "Kunle", "Zainab"] },
    what: "Amount",
    options: money(1_000, 2_500, 5_000, 10_000),
    sentence: (o, who) => `${naira(o.price)} to ${who}`,
    entry: (_, who) => `To ${who}`,
    done: "Money sent",
  },
  data: {
    title: "Buy data",
    icon: "signal",
    who: NETWORKS,
    what: "Plan",
    options: [
      { label: "1GB · ₦500", price: 500 },
      { label: "2GB · ₦1,000", price: 1_000 },
      { label: "5GB · ₦2,000", price: 2_000 },
      { label: "10GB · ₦4,000", price: 4_000 },
    ],
    sentence: (o, who) => `${o.label.split(" · ")[0]} of ${who} data for ${naira(o.price)}`,
    entry: (o, who) => `${who} ${o.label.split(" · ")[0]}`,
    done: "Data delivered",
  },
  airtime: {
    title: "Buy airtime",
    icon: "phone",
    who: NETWORKS,
    what: "Amount",
    options: money(200, 500, 1_000, 2_000),
    sentence: (o, who) => `${naira(o.price)} of ${who} airtime`,
    entry: (_, who) => `${who} airtime`,
    done: "Airtime delivered",
  },
  save: {
    title: "Add to savings",
    icon: "goal",
    what: "Amount",
    options: money(1_000, 2_000, 5_000, 10_000),
    sentence: (o) => `${naira(o.price)} to ${GOAL.name}`,
    entry: () => GOAL.name,
    done: "Saved",
  },
};

const QUICK: { flow: FlowId; label: string }[] = [
  { flow: "add", label: "Add" },
  { flow: "send", label: "Send" },
  { flow: "data", label: "Data" },
  { flow: "airtime", label: "Airtime" },
];

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "accounts", label: "Accounts", icon: "bank" },
  { id: "savings", label: "Savings", icon: "goal" },
];

const BANK_ACTIVITY: Record<Exclude<AccountId, "wallet">, Activity[]> = {
  gtbank: [
    { icon: "arrowDownLeft", title: "Salary", amount: 180_000 },
    { icon: "arrowUpRight", title: "Supermarket", amount: -12_400 },
    { icon: "arrowUpRight", title: "Fuel", amount: -15_000 },
  ],
  kuda: [
    { icon: "arrowDownLeft", title: "From Kunle", amount: 20_000 },
    { icon: "arrowUpRight", title: "Lunch", amount: -3_500 },
    { icon: "arrowUpRight", title: "Bus fare", amount: -1_200 },
  ],
  access: [
    { icon: "arrowDownLeft", title: "Transfer in", amount: 50_000 },
    { icon: "arrowUpRight", title: "Rent share", amount: -40_000 },
    { icon: "arrowUpRight", title: "Pharmacy", amount: -4_800 },
  ],
  zenith: [
    { icon: "arrowDownLeft", title: "Freelance work", amount: 60_000 },
    { icon: "arrowUpRight", title: "Internet", amount: -9_500 },
    { icon: "arrowUpRight", title: "Groceries", amount: -7_200 },
  ],
  uba: [
    { icon: "arrowDownLeft", title: "From Ada", amount: 15_000 },
    { icon: "arrowUpRight", title: "Barber", amount: -3_000 },
    { icon: "arrowUpRight", title: "Books", amount: -6_400 },
  ],
  firstbank: [
    { icon: "arrowDownLeft", title: "Refund", amount: 8_500 },
    { icon: "arrowUpRight", title: "Electricity", amount: -10_000 },
    { icon: "arrowUpRight", title: "Cinema", amount: -5_500 },
  ],
};

function ActivityRows({ items }: { items: Activity[] }) {
  return items.map((item, i) => (
    <div className="lp-row" key={i}>
      <span className="lp-row-icon">
        <Icon name={item.icon} size={14} />
      </span>
      <span className="lp-row-main">
        <strong>{item.title}</strong>
      </span>
      <span className={`lp-row-side${item.amount > 0 ? " is-in" : ""}`}>
        {item.amount > 0 ? "+" : "−"}
        {naira(Math.abs(item.amount))}
      </span>
    </div>
  ));
}

function Choice({
  label,
  options,
  picked,
  onPick,
  tooMuch,
}: {
  label: string;
  options: string[];
  picked: number;
  onPick: (index: number) => void;
  tooMuch?: (index: number) => boolean;
}) {
  return (
    <div className="lp-app-choice" role="group" aria-label={label}>
      <small>{label}</small>
      <div>
        {options.map((option, i) => (
          <button
            key={option}
            type="button"
            aria-pressed={i === picked}
            disabled={tooMuch?.(i)}
            onClick={() => onPick(i)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function FlowScreen({
  id,
  available,
  onBack,
  onPaid,
  onFinish,
  onAddMoney,
}: {
  id: FlowId;
  available: number;
  onBack: () => void;
  onPaid: (price: number, title: string) => void;
  onFinish: () => void;
  onAddMoney: () => void;
}) {
  const flow = FLOWS[id];
  const [who, setWho] = useState(0);
  const [what, setWhat] = useState(-1);
  const [step, setStep] = useState<"choose" | "confirm" | "paying" | "done">("choose");
  const option = flow.options[what];
  const sentence = option ? flow.sentence(option, flow.who?.options[who] ?? "") : "";
  // Balanz can't pull money from a bank: you send it, as in the app.
  const transfer = id === "add";
  const short = flow.options.some((o) => o.price > available);

  // The dots fill in by themselves, then it's paid.
  const pay = useRef(() => {});
  pay.current = () => {
    if (!option) return;
    onPaid(option.price, flow.entry(option, flow.who?.options[who] ?? ""));
    setStep("done");
  };
  useEffect(() => {
    if (step !== "paying") return;
    const timer = setTimeout(() => pay.current(), 1100);
    return () => clearTimeout(timer);
  }, [step]);

  if (step === "done") {
    return (
      <div className="lp-app-done" role="status">
        <span>
          <Icon name="check" size={30} />
        </span>
        <strong>{flow.done}</strong>
        <p>{transfer && option ? `${naira(option.price)} is in your wallet` : sentence}</p>
        <button type="button" className="lp-app-main" onClick={onFinish}>
          Done
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="lp-app-head">
        <button
          type="button"
          className="lp-icon-btn"
          aria-label="Back"
          disabled={step === "paying"}
          onClick={() => (step === "choose" ? onBack() : setStep("choose"))}
        >
          <Icon name="arrowLeft" size={16} />
        </button>
        <strong>{step === "choose" ? flow.title : "Confirm"}</strong>
      </div>
      {step === "choose" ? (
        <>
          {flow.who && (
            <Choice label={flow.who.label} options={flow.who.options} picked={who} onPick={setWho} />
          )}
          <Choice
            label={flow.what}
            options={flow.options.map((o) => o.label)}
            picked={what}
            onPick={setWhat}
            tooMuch={(i) => flow.options[i].price > available}
          />
          <p className="lp-app-note">
            {naira(available)} {id === "add" ? "in GTBank" : "in your wallet"}
            {short && id !== "add" && (
              <>
                {" · "}
                <button type="button" className="lp-app-link" onClick={onAddMoney}>
                  Add money
                </button>
              </>
            )}
          </p>
          <button
            type="button"
            className="lp-app-main"
            disabled={!option}
            onClick={() => setStep("confirm")}
          >
            Continue
          </button>
        </>
      ) : (
        <>
          <div className="lp-app-confirm">
            <span className="lp-row-icon">
              <Icon name={flow.icon} size={18} />
            </span>
            <strong>{option ? naira(option.price) : ""}</strong>
            <p>{sentence}</p>
            {!transfer && (
              <span className="lp-app-dots" data-on={step === "paying"} aria-hidden>
                <i />
                <i />
                <i />
                <i />
              </span>
            )}
            <small>
              {transfer
                ? "Your wallet updates when it arrives."
                : "In the app, your 4-digit PIN goes here."}
            </small>
          </div>
          <button
            type="button"
            className="lp-app-main"
            disabled={step === "paying"}
            onClick={() => setStep("paying")}
          >
            {step === "paying"
              ? transfer
                ? "Checking…"
                : "Confirming…"
              : transfer
                ? "I've sent it"
                : "Confirm with PIN"}
          </button>
        </>
      )}
    </>
  );
}

/** The visitor's own time, as on a phone in their hand. */
function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span>
      {now.getHours()}:{String(now.getMinutes()).padStart(2, "0")}
    </span>
  );
}

interface PhoneMockProps {
  /** So the badges beside the phone can keep up with it. */
  onChange?: (status: { banks: number; saved: number }) => void;
}

export function PhoneMock({ onChange }: PhoneMockProps) {
  const still = useReducedMotion();
  const [screen, setScreen] = useState<Screen>({ at: "home" });
  const [amounts, setAmounts] = useState<Amounts>(SAMPLE_AMOUNTS);
  const [saved, setSaved] = useState(GOAL.saved);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [hidden, setHidden] = useState(false);
  const [linked, setLinked] = useState<LinkableAccount[]>([]); // newest first
  const [fresh, setFresh] = useState<AccountId | null>(null); // lit up on arrival
  const shown = useRef(0);
  const body = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const banks = [...linked, ...SAMPLE_ACCOUNTS.filter((a) => a.id !== "wallet")];
  const wallet = SAMPLE_ACCOUNTS.find((a) => a.id === "wallet")!;
  const linkable = LINKABLE_ACCOUNTS.filter((a) => !linked.includes(a));

  useEffect(() => {
    onChange?.({ banks: banks.length, saved });
  }, [onChange, banks.length, saved]);

  const go = (next: Screen, arrived: AccountId | null = null) => {
    moved.current = true;
    setFresh(arrived);
    setScreen(next);
  };

  // The button that was pressed is gone, so keep keyboard and screen reader
  // users in the phone.
  useEffect(() => {
    if (moved.current) body.current?.focus({ preventScroll: true });
  }, [screen]);

  const paid = (flow: FlowId) => (price: number, title: string) => {
    setAmounts((a) =>
      flow === "add"
        ? { ...a, gtbank: a.gtbank - price, wallet: a.wallet + price }
        : { ...a, wallet: a.wallet - price },
    );
    if (flow === "save") setSaved((s) => s + price);
    setActivity((list) => [
      { icon: FLOWS[flow].icon, title, amount: flow === "add" ? price : -price },
      ...list,
    ]);
  };

  const link = useCallback((bank: LinkableAccount) => {
    setLinked((list) => [bank, ...list]);
    setAmounts((a) => ({ ...a, [bank.id]: bank.balance }));
  }, []);

  const mask = (text: string) => (hidden ? "₦••••" : text);

  const accountButtons = (accounts: SampleAccount[]) => (
    <>
      {accounts.map((account) => (
        <button
          type="button"
          className={`lp-row${account.id === fresh ? " is-fresh" : ""}`}
          key={account.id}
          onClick={() => go({ at: "account", id: account.id })}
        >
          <AccountIcon account={account} />
          <span className="lp-row-main">
            <strong>{account.name}</strong>
            <small>{account.meta}</small>
          </span>
          <span className="lp-row-side">{mask(naira(amounts[account.id] ?? 0))}</span>
        </button>
      ))}
    </>
  );

  const heading = (title: string, back?: Tab) => (
    <div className="lp-app-head">
      {back && (
        <button type="button" className="lp-icon-btn" aria-label="Back" onClick={() => go({ at: back })}>
          <Icon name="arrowLeft" size={16} />
        </button>
      )}
      <strong>{title}</strong>
    </div>
  );

  let content: ReactNode = null;
  if (screen.at === "home") {
    content = (
      <>
        <div className="lp-phone-greet">
          <span>
            <span className="lp-avatar">T</span>
            <span>
              <strong>Hi, Tolu</strong>
              <small>Here's all your money today</small>
            </span>
          </span>
          <button
            type="button"
            className="lp-icon-btn"
            aria-label={hidden ? "Show balances" : "Hide balances"}
            onClick={() => setHidden((h) => !h)}
          >
            <Icon name={hidden ? "eyeOff" : "eye"} size={16} />
          </button>
        </div>
        <div className="lp-balance">
          <small>All your money</small>
          <strong>{hidden ? "₦••••••" : <CountUp to={total(amounts)} shown={shown} />}</strong>
          <small>In {banks.length} banks and your wallet</small>
        </div>
        <div className="lp-tiles">
          {QUICK.map((q) => (
            <button
              type="button"
              key={q.flow}
              aria-label={FLOWS[q.flow].title}
              onClick={() => go({ at: "flow", flow: q.flow })}
            >
              <i>
                <Icon name={FLOWS[q.flow].icon} size={16} />
              </i>
              {q.label}
            </button>
          ))}
        </div>
        <div className="lp-activity">
          <div className="lp-activity-head">
            {banks.length > 3 ? (
              <button type="button" className="lp-app-link" onClick={() => go({ at: "accounts" })}>
                See all {banks.length} banks
              </button>
            ) : (
              "Your banks and wallet"
            )}
            {linkable.length > 0 && (
              <button type="button" className="lp-app-link" onClick={() => go({ at: "link" })}>
                + Link bank
              </button>
            )}
          </div>
          {accountButtons([...banks.slice(0, 3), wallet])}
        </div>
      </>
    );
  } else if (screen.at === "accounts") {
    content = (
      <>
        {heading("Accounts")}
        <div className="lp-activity">{accountButtons([...banks, wallet])}</div>
        {linkable.length > 0 && (
          <button type="button" className="lp-app-main" onClick={() => go({ at: "link" })}>
            Link a bank
          </button>
        )}
        <p className="lp-app-note">
          Linked banks are read-only: Balanz can see them but can't move money out.
        </p>
      </>
    );
  } else if (screen.at === "account") {
    const account = [...banks, wallet].find((a) => a.id === screen.id)!;
    const items = screen.id === "wallet" ? activity : BANK_ACTIVITY[screen.id];
    content = (
      <>
        {heading(account.name, "accounts")}
        <div className="lp-app-confirm is-account">
          <AccountIcon account={account} />
          <strong>{mask(naira(amounts[account.id] ?? 0, true))}</strong>
          <p>{account.meta}</p>
        </div>
        <div className="lp-activity">
          <div className="lp-activity-head">Recent activity</div>
          {items.length > 0 ? (
            <ActivityRows items={items.slice(0, 5)} />
          ) : (
            <p className="lp-app-note">Nothing yet. Send some money or buy data to see it here.</p>
          )}
        </div>
      </>
    );
  } else if (screen.at === "savings") {
    const pct = Math.min(1, saved / GOAL.target);
    content = (
      <>
        {heading("Savings")}
        <div className="lp-app-confirm is-account">
          <span className="lp-row-icon">
            <Icon name="goal" size={18} />
          </span>
          <strong>{mask(naira(saved))}</strong>
          <p>
            {GOAL.name} · {Math.round(pct * 100)}% of {naira(GOAL.target)}
          </p>
          <span className="lp-app-bar" aria-hidden>
            <i style={{ width: `${pct * 100}%` }} />
          </span>
        </div>
        <button type="button" className="lp-app-main" onClick={() => go({ at: "flow", flow: "save" })}>
          Add money
        </button>
        <p className="lp-app-note">Move it back to your wallet any time, for free.</p>
      </>
    );
  } else if (screen.at === "link") {
    content = (
      <LinkBankDemo
        banks={linkable}
        onBack={() => go({ at: "home" })}
        onLinked={link}
        onFinish={() => go({ at: "home" }, linked[0]?.id)}
      />
    );
  } else if (screen.at === "flow") {
    const { flow } = screen;
    const home: Screen = { at: flow === "save" ? "savings" : "home" };
    content = (
      <FlowScreen
        key={flow}
        id={flow}
        available={flow === "add" ? amounts.gtbank : amounts.wallet}
        onBack={() => go(home)}
        onPaid={paid(flow)}
        onFinish={() => go(home)}
        onAddMoney={() => go({ at: "flow", flow: "add" })}
      />
    );
  }

  const tab: Tab | null =
    screen.at === "account"
      ? "accounts"
      : screen.at === "flow" || screen.at === "link"
        ? null
        : screen.at;
  const key = screen.at === "flow" ? screen.flow : screen.at === "account" ? screen.id : screen.at;

  return (
    <div className="lp-phone" role="group" aria-label="Demo of the Balanz app with sample money">
      <div className="lp-phone-screen">
        <div className="lp-phone-status" aria-hidden>
          <Clock />
          <span className="lp-phone-notch">
            <i />
          </span>
          <span className="lp-phone-bars">
            <i style={{ height: 4 }} />
            <i style={{ height: 6 }} />
            <i style={{ height: 8 }} />
            <i style={{ height: 10 }} />
          </span>
        </div>
        <m.div
          key={key}
          ref={body}
          tabIndex={-1}
          className="lp-app-body"
          initial={still || !moved.current ? false : { opacity: 0, x: 22 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.28, ease: EASE_OUT }}
        >
          {content}
        </m.div>
        <nav className="lp-app-tabs" aria-label="Demo sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={tab === t.id ? "page" : undefined}
              onClick={() => go({ at: t.id })}
            >
              <Icon name={t.icon} size={18} />
              {t.label}
            </button>
          ))}
          <span className="lp-phone-homebar" aria-hidden />
        </nav>
      </div>
    </div>
  );
}
