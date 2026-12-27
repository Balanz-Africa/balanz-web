/** Admin API helpers + session storage, layered over the shared request() client. */
import { request } from "../lib/api";
import type {
  AdminCustomerDetail,
  AdminDocumentView,
  AdminKycDocument,
  AdminPayoutAnswer,
  AdminSession,
  AdminStuckPayout,
  AdminUser,
  AdminVtuOrderPage,
  ContactInbox,
  ContactStatus,
  ReviewStatus,
  TractionMetrics,
  Earnings,
  FlutterwaveBalance,
  EmailsOverview,
  NotificationsOverview,
  VtpassBalance,
  VtuOrderStatus,
  VtuOrderType,
  WithdrawableFunds,
} from "./types";

const TOKEN_KEY = "balanz_admin_token";
const ADMIN_KEY = "balanz_admin_user";

/**
 * The admin token is kept in sessionStorage (not localStorage): it survives a
 * page refresh but is cleared when the tab closes, limiting how long a token
 * that guards KYC PII lives in a browser that could be exposed to XSS.
 */
export function loadSession(): AdminSession | null {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const raw = sessionStorage.getItem(ADMIN_KEY);
    if (!token || !raw) return null;
    return { token, admin: JSON.parse(raw) as AdminUser };
  } catch {
    return null;
  }
}

export function saveSession(session: AdminSession): void {
  sessionStorage.setItem(TOKEN_KEY, session.token);
  sessionStorage.setItem(ADMIN_KEY, JSON.stringify(session.admin));
}

export function clearSession(): void {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(ADMIN_KEY);
}

export function adminLogin(
  email: string,
  password: string,
): Promise<AdminSession> {
  return request<AdminSession>("/admin/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function listDocuments(
  token: string,
  status: ReviewStatus,
  limit: number,
  offset: number,
): Promise<AdminKycDocument[]> {
  const query = new URLSearchParams({
    status,
    limit: String(limit),
    offset: String(offset),
  });
  return request<AdminKycDocument[]>(
    `/admin/kyc/documents?${query.toString()}`,
    {},
    token,
  );
}

export function getDocument(
  token: string,
  documentId: string,
): Promise<AdminDocumentView> {
  return request<AdminDocumentView>(
    `/admin/kyc/documents/${documentId}`,
    {},
    token,
  );
}

export function approveDocument(
  token: string,
  documentId: string,
): Promise<AdminKycDocument> {
  return request<AdminKycDocument>(
    `/admin/kyc/documents/${documentId}/approve`,
    { method: "POST" },
    token,
  );
}

export function rejectDocument(
  token: string,
  documentId: string,
  reason: string,
): Promise<AdminKycDocument> {
  return request<AdminKycDocument>(
    `/admin/kyc/documents/${documentId}/reject`,
    { method: "POST", body: JSON.stringify({ reason }) },
    token,
  );
}

/** Data/airtime orders, newest first. Omit type/status for all. */
export function listVtuOrders(
  token: string,
  params: {
    type?: VtuOrderType;
    status?: VtuOrderStatus;
    limit: number;
    offset: number;
  },
): Promise<AdminVtuOrderPage> {
  const query = new URLSearchParams({
    limit: String(params.limit),
    offset: String(params.offset),
  });
  if (params.type) query.set("type", params.type);
  if (params.status) query.set("status", params.status);
  return request<AdminVtuOrderPage>(
    `/admin/vtu/orders?${query.toString()}`,
    {},
    token,
  );
}

/** Our VTpass wallet float. Throws ApiError (503) when VTpass can't be read. */
export function getVtpassBalance(token: string): Promise<VtpassBalance> {
  return request<VtpassBalance>("/admin/vtpass/balance", {}, token);
}

/** What Balanz has earned, per period and per week (kobo). */
export function getEarnings(token: string, weeks: number): Promise<Earnings> {
  return request<Earnings>(
    `/admin/earnings?weeks=${encodeURIComponent(String(weeks))}`,
    {},
    token,
  );
}

/** Our Flutterwave NGN wallet (available + ledger). Throws ApiError (503) when it can't be read. */
export function getFlutterwaveBalance(token: string): Promise<FlutterwaveBalance> {
  return request<FlutterwaveBalance>("/admin/flutterwave/balance", {}, token);
}

/** What is safe to take out of Flutterwave. Throws ApiError (503) when it can't be worked out. */
export function getWithdrawableFunds(token: string): Promise<WithdrawableFunds> {
  return request<WithdrawableFunds>("/admin/funds", {}, token);
}

/** Payouts still "processing" after `minutes`. */
export function listStuckPayouts(
  token: string,
  minutes: number,
  limit = 100,
): Promise<AdminStuckPayout[]> {
  const query = new URLSearchParams({
    minutes: String(minutes),
    limit: String(limit),
  });
  return request<AdminStuckPayout[]>(
    `/admin/payouts/stuck?${query.toString()}`,
    {},
    token,
  );
}

/** Ask Flutterwave about a payout. A clear answer settles or refunds it. */
export function checkPayout(token: string, payoutId: string): Promise<AdminPayoutAnswer> {
  return request(`/admin/payouts/${payoutId}/check`, { method: "POST" }, token);
}

/** Give a payout back to the customer. The server refuses unless Flutterwave never got it. */
export function refundPayout(
  token: string,
  payoutId: string,
  reason: string,
): Promise<AdminPayoutAnswer> {
  return request(
    `/admin/payouts/${payoutId}/refund`,
    { method: "POST", body: JSON.stringify({ reason }) },
    token,
  );
}

/** POST, so the email stays out of addresses and logs. */
export function findCustomer(token: string, email: string): Promise<AdminCustomerDetail> {
  return request("/admin/customers/find", { method: "POST", body: JSON.stringify({ email }) }, token);
}

export function setCustomerFrozen(
  token: string,
  customerId: string,
  frozen: boolean,
  reason: string,
): Promise<{ frozen: boolean }> {
  return request(
    `/admin/customers/${customerId}/freeze`,
    { method: "POST", body: JSON.stringify({ frozen, reason }) },
    token,
  );
}

/** Traction numbers for the last `weeks` weeks (backend caps it at 26). */
export function getTractionMetrics(
  token: string,
  weeks: number,
): Promise<TractionMetrics> {
  return request<TractionMetrics>(
    `/admin/metrics?weeks=${encodeURIComponent(String(weeks))}`,
    {},
    token,
  );
}

/** Customers who can be emailed, and the last emails sent. */
export function getEmails(token: string): Promise<EmailsOverview> {
  return request<EmailsOverview>("/admin/emails", {}, token);
}

/** The finished email, as a customer called Ada would see it. Sends nothing. */
export function previewEmail(token: string, body: string): Promise<{ html: string }> {
  return request("/admin/emails/preview", { method: "POST", body: JSON.stringify({ body }) }, token);
}

/** Email everyone, or one customer when `email` is given. The same id is never sent twice. */
export function sendEmail(
  token: string,
  message: { id: string; subject: string; body: string; email?: string },
): Promise<{ id: string; recipients: number }> {
  return request("/admin/emails", { method: "POST", body: JSON.stringify(message) }, token);
}

/** Phones that can be reached, and the last messages sent. */
export function getNotifications(token: string): Promise<NotificationsOverview> {
  return request<NotificationsOverview>("/admin/notifications", {}, token);
}

/** Push to everyone, or to one customer when `email` is given. The same id is never sent twice. */
export function sendNotification(
  token: string,
  message: { id: string; title: string; body: string; email?: string },
): Promise<{ id: string; recipients: number }> {
  return request("/admin/notifications", { method: "POST", body: JSON.stringify(message) }, token);
}

/** Messages from the contact page, and how many still wait for an answer. */
export function listContact(token: string, status: ContactStatus): Promise<ContactInbox> {
  return request<ContactInbox>(`/admin/contact?status=${status}`, {}, token);
}

export function setContactStatus(token: string, id: string, status: ContactStatus): Promise<unknown> {
  return request(`/admin/contact/${id}/status`, { method: "POST", body: JSON.stringify({ status }) }, token);
}

/** Emails them from Balanz. The server allows one reply per message. */
export function replyContact(token: string, id: string, reply: string): Promise<unknown> {
  return request(`/admin/contact/${id}/reply`, { method: "POST", body: JSON.stringify({ reply }) }, token);
}
