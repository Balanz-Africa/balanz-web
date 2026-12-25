// Same source and matching rules as the app (balanz: src/components/accounts/bankLogos.ts).
// Change both together. Kuda is only here so far: the app still misses "Kuda Microfinance Bank".

// ─── Remote directory (nigerianbanks.xyz) ─────────────────────────────────────
// Community dataset: [{ name, slug, code, ussd, logo }], fetched once. Logos are
// trademarks of their banks, used here only to identify the account.
const DIRECTORY_URL = "https://nigerianbanks.xyz";
const REQUEST_TIMEOUT_MS = 8000;

/** Banks that go by a different name in each list. */
const SAME_BANK: [RegExp, string][] = [
  [/^(opay|paycom)\b/, "opay"],
  [/^(gtb|gtbank|guaranty trust)\b/, "gtbank"],
  [/^(uba|united bank for africa)\b/, "uba"],
  [/^(fcmb(?! mfb)|first city monument)\b/, "fcmb"],
  [/^first bank\b/, "first bank"],
  [/^(moniepoint|teamapt)\b/, "moniepoint"],
  [/^kuda\b/, "kuda"],
  [/^citi ?bank\b/, "citibank"],
  [/^providus ?bank\b/, "providus"],
  [/^premium ?trust\b/, "premiumtrust"],
  [/^fairmoney\b/, "fairmoney"],
  [/^vfd\b/, "vfd"],
  [/^(mtn )?momo psb/, "momo"],
  [/^(airtel )?smartcash\b/, "smartcash"],
  [/^(9 ?mobile )?9 ?(payment|psb)/, "9psb"],
];

/** What a bank's name comes down to, so two lists can be compared. */
export function bankKey(name: string): string {
  const plain = name
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\bmicro ?finance( bank)?\b/g, "mfb")
    .replace(/\bpayment service bank\b/g, "psb")
    .replace(/\s+/g, " ")
    .trim();
  const known = SAME_BANK.find(([pattern]) => pattern.test(plain));
  if (known) return known[1];
  return plain
    .replace(/\b(bank|limited|ltd|plc|nigeria|of nigeria)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface BankDirectory {
  byKey: Record<string, string>;
  byCode: Record<string, { key: string; logo: string }>;
}

type DirectoryRow = { name?: string; code?: string; logo?: string };

export function indexBankDirectory(rows: DirectoryRow[]): BankDirectory {
  // A picture shared by several banks is the list's own placeholder, not a logo.
  const uses: Record<string, number> = {};
  for (const row of rows) if (row?.logo) uses[row.logo] = (uses[row.logo] ?? 0) + 1;

  const directory: BankDirectory = { byKey: {}, byCode: {} };
  for (const row of rows) {
    if (!row?.logo || !row.name || uses[row.logo]! > 2) continue;
    const key = bankKey(row.name);
    if (key) directory.byKey[key] ??= row.logo;
    if (row.code) directory.byCode[row.code] ??= { key, logo: row.logo };
  }
  return directory;
}

export async function fetchBankDirectory(): Promise<BankDirectory> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(DIRECTORY_URL, { signal: controller.signal });
    if (!res.ok) throw new Error(`Bank logo list: ${res.status}`);
    return indexBankDirectory(((await res.json()) as DirectoryRow[]) ?? []);
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * The logo for a bank, or null. Goes by name: the same code can mean different
 * banks in different lists (303 is Lotus Bank in one, ChamsMobile in another),
 * and a wrong logo is worse than none, so a code only counts if the names agree.
 */
export function resolveRemoteLogo(
  dir: BankDirectory | undefined,
  bankName?: string,
  bankCode?: string,
): string | null {
  if (!dir || !bankName) return null;
  const key = bankKey(bankName);
  if (!key) return null;
  if (dir.byKey[key]) return dir.byKey[key];
  const sameCode = bankCode ? dir.byCode[bankCode] : undefined;
  return sameCode && sameCode.key.split(" ")[0] === key.split(" ")[0] ? sameCode.logo : null;
}
