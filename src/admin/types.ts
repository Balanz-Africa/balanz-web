/** Admin back-office types — mirrors the backend AdminKycDocumentSummary + login result. */

export interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

export interface AdminSession {
  admin: AdminUser;
  token: string;
}

/** One KYC document as returned by the admin review endpoints (never exposes the object key). */
export interface AdminKycDocument {
  id: string;
  user_id: string;
  /** Owner's email — present on list responses (null if the profile is gone). */
  owner_email?: string | null;
  document_type: string;
  status: string;
  file_size: number;
  content_type: string;
  original_filename: string | null;
  rejection_reason: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminDocumentView {
  document: AdminKycDocument;
  url: string;
  expires_in: number;
}

/** Review queues, matching the backend status values. */
export type ReviewStatus = "uploaded" | "approved" | "rejected";

/** VTU order lifecycle (data_orders / airtime_orders). */
export type VtuOrderStatus =
  | "created"
  | "pending"
  | "success"
  | "refunding"
  | "refunded"
  | "failed";

export type VtuOrderType = "data" | "airtime" | "electricity" | "tv" | "exam";

export interface AdminCustomer {
  userId: string;
  email: string | null;
  name: string | null;
}

/** One data/airtime/bill order from GET /admin/vtu/orders (bills: plan = product name, recipient = meter/smartcard). */
export interface AdminVtuOrder {
  id: string;
  reference: string;
  type: VtuOrderType;
  network: string;
  recipient: string;
  /** VTpass variation code for data; null for airtime. */
  plan: string | null;
  amountMinor: number;
  amountFormatted: string;
  status: VtuOrderStatus | string;
  failureReason: string | null;
  providerReference: string | null;
  createdAt: string;
  updatedAt: string;
  customer: AdminCustomer;
}

export interface AdminVtuOrderPage {
  orders: AdminVtuOrder[];
  limit: number;
  offset: number;
  hasMore: boolean;
}

/** One still-processing payout from GET /admin/payouts/stuck. */
export interface AdminStuckPayout {
  id: string;
  reference: string;
  amountMinor: number;
  feeMinor?: number;
  stampDutyMinor?: number;
  amountFormatted: string;
  status: string;
  bankCode: string;
  bankName: string | null;
  accountNumber: string;
  accountName: string | null;
  narration: string | null;
  failureReason: string | null;
  createdAt: string;
  flwTransferId: string | null;
  ageMinutes: number;
  customer: AdminCustomer | null;
}

/** What we know about a stuck payout after asking Flutterwave. */
export interface AdminPayoutAnswer {
  state: "sent" | "refunded" | "not_taken" | "sending" | "too_soon" | "never_received";
  message: string;
  canRefund: boolean;
}

/** One customer from POST /admin/customers/find (amounts in kobo). */
export interface AdminCustomerDetail {
  id: string;
  email: string;
  name: string | null;
  joinedAt: string;
  emailConfirmed: boolean;
  level: string;
  closed: boolean;
  wallet: { balanceMinor: number; frozen: boolean } | null;
  savings: { goals: number; savedMinor: number };
  activity: {
    id: string;
    reference: string;
    type: string;
    description: string | null;
    amountMinor: number;
    balanceAfterMinor: number;
    at: string;
  }[];
  actions: {
    id: string;
    action: string;
    reason: string | null;
    adminEmail: string | null;
    at: string;
  }[];
}

export interface VtpassBalance {
  balanceNaira: number;
  balanceFormatted: string;
  fetchedAt: string;
}

/** GET /admin/earnings — kobo. earned = commission + fees; net = earned − what Flutterwave charges us. */
export interface EarningsBreakdown {
  dataMinor: number;
  airtimeMinor: number;
  electricityMinor: number;
  tvMinor: number;
  /** Missing until the server knows exam PINs. */
  examMinor?: number;
  withdrawalFeesMinor: number;
  transferCostsMinor: number;
  /** What Flutterwave keeps of each deposit; customers get the full amount. */
  depositCostsMinor: number;
  earnedMinor: number;
  netMinor: number;
  purchases: number;
  paidWithdrawals: number;
  freeWithdrawals: number;
}

export interface EarningsWeek extends EarningsBreakdown {
  weekStart: string;
}

export interface Earnings {
  generatedAt: string;
  totals: {
    thisWeek: EarningsBreakdown;
    lastWeek: EarningsBreakdown;
    thisMonth: EarningsBreakdown;
    allTime: EarningsBreakdown;
  };
  weeks: EarningsWeek[];
}

/** GET /admin/flutterwave/balance — naira; ledger includes settlements still on the way. */
export interface FlutterwaveBalance {
  availableNaira: number;
  availableFormatted: string;
  ledgerNaira: number;
  ledgerFormatted: string;
  fetchedAt: string;
}

/** GET /admin/funds — kobo. What customers are owed, and what Balanz can take out. */
export interface WithdrawableFunds {
  owedMinor: number;
  inProgressMinor: number;
  /** Stamp duty taken on sent withdrawals: the government's, already left out of safeMinor. */
  stampDutyMinor: number;
  safeMinor: number;
  /** How far Flutterwave is below what customers are owed; 0 when it covers it. */
  shortMinor: number;
  fetchedAt: string;
}

/** GET /admin/metrics — amounts are kobo, shares are 0..1, weeks are Monday dates (Lagos). */
export interface TractionWeek {
  weekStart: string;
  signups: number;
  activeUsers: number;
  moneyMinor: {
    funding: number;
    transfers: number;
    data: number;
    airtime: number;
    bills: number;
    withdrawals: number;
    total: number;
  };
}

export interface RetentionCohort {
  cohortWeek: string;
  size: number;
  /** Weeks 1..4 after sign-up; null when that week hasn't started yet. */
  weeks: ({ active: number; rate: number } | null)[];
}

export interface FunnelStep {
  key: string;
  label: string;
  users: number;
  shareOfSignups: number;
}

export interface TractionMetrics {
  generatedAt: string;
  currentWeek: string;
  activityDefinition: string;
  signups: { thisWeek: number; lastWeek: number; total: number };
  activeUsers: { thisWeek: number; lastWeek: number };
  weeks: TractionWeek[];
  retention: RetentionCohort[];
  bankLinking: {
    linkedUsers: number;
    linkedAccounts: number;
    linkedShare: number;
    accountsPerLinkedUser: number;
  };
  funnel: FunnelStep[];
}

export interface SentNotification {
  id: string;
  sentAt: string;
  title: string;
  body: string;
  toEveryone: boolean;
  /** The customer's email, when it went to one person. */
  to: string | null;
  recipients: number;
  status: "sending" | "sent" | "failed";
  accepted?: number;
  /** Confirmed by Apple/Google; missing until they answer. */
  delivered?: number;
  problem?: string;
  adminEmail: string;
}

export interface SentEmail {
  id: string;
  sentAt: string;
  subject: string;
  body: string;
  toEveryone: boolean;
  /** The customer's email, when it went to one person. */
  to: string | null;
  recipients: number;
  status: "sending" | "sent" | "failed";
  accepted?: number;
  problem?: string;
  adminEmail: string;
}

export interface EmailsOverview {
  customers: number;
  /** Confirmed their email and haven't unsubscribed. */
  reachable: number;
  unsubscribed: number;
  history: SentEmail[];
}

export interface NotificationsOverview {
  customers: number;
  phones: number;
  history: SentNotification[];
}

export type ContactStatus = "new" | "done";

/** Sent from the website's contact page. The email is only what they typed. */
export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: ContactStatus;
  reply: string | null;
  repliedAt: string | null;
  handledBy: string | null;
  sentAt: string;
}

export interface ContactInbox {
  waiting: number;
  messages: ContactMessage[];
}
