import type { ReactNode } from "react";
import { ToFill } from "./LegalLayout";

/**
 * Who runs Balanz, used by the Terms, Privacy and Delete account pages. Write
 * the name exactly as on the CAC certificate. The CAC number, address, NDPC
 * number and owner's name are left out on purpose. While any of these is empty the pages
 * show a highlighted gap and the "draft" notice.
 */
const DETAILS = {
  name: "Balanz Technologies",
  /** The day these pages were last changed, for example "4 January 2027". */
  updated: "2 January 2027",
};

const orGap = (value: string, gap: string): ReactNode => value || <ToFill>{gap}</ToFill>;

export const BUSINESS = {
  name: orGap(DETAILS.name, "registered business name"),
  updated: orGap(DETAILS.updated, "date"),
  /** True until every detail above is filled in. */
  incomplete: Object.values(DETAILS).some((value) => !value),
};
