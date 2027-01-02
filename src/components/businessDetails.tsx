import type { ReactNode } from "react";
import { ToFill } from "./LegalLayout";

/**
 * Who runs Balanz, used by the Terms, Privacy and Delete account pages. Write
 * the name, number and address exactly as on the CAC certificate. While any of
 * these is empty the pages show a highlighted gap and the "draft" notice.
 */
const DETAILS = {
  name: "",
  /** With the prefix, for example "BN 1234567". */
  number: "",
  address: "",
  /** Full name of the person who answers for personal data. */
  dataContact: "",
  /** The day these pages were last changed, for example "4 January 2027". */
  updated: "",
};

const orGap = (value: string, gap: string): ReactNode => value || <ToFill>{gap}</ToFill>;

export const BUSINESS = {
  name: orGap(DETAILS.name, "registered business name"),
  number: orGap(DETAILS.number, "BN number"),
  address: orGap(DETAILS.address, "registered address"),
  dataContact: orGap(DETAILS.dataContact, "your full name"),
  updated: orGap(DETAILS.updated, "date"),
  /** True until every detail above is filled in. */
  incomplete: Object.values(DETAILS).some((value) => !value),
};
