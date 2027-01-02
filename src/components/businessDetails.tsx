import type { ReactNode } from "react";
import { ToFill } from "./LegalLayout";

/**
 * Who runs Balanz, used by the Terms, Privacy and Delete account pages. Write
 * the name exactly as on the CAC certificate. The CAC number, street address and
 * NDPC number are left out on purpose. While any of these is empty the pages
 * show a highlighted gap and the "draft" notice.
 */
const DETAILS = {
  name: "Balanz Technologies",
  /** Town and state only. */
  place: "Akure, Ondo State, Nigeria",
  /** Full name of the person who answers for personal data. */
  dataContact: "Oluwademilade Akinola",
  /** The day these pages were last changed, for example "4 January 2027". */
  updated: "2 January 2027",
};

const orGap = (value: string, gap: string): ReactNode => value || <ToFill>{gap}</ToFill>;

export const BUSINESS = {
  name: orGap(DETAILS.name, "registered business name"),
  place: orGap(DETAILS.place, "town and state"),
  dataContact: orGap(DETAILS.dataContact, "your full name"),
  updated: orGap(DETAILS.updated, "date"),
  /** True until every detail above is filled in. */
  incomplete: Object.values(DETAILS).some((value) => !value),
};
