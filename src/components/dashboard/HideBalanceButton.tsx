import { Icon } from "../site/Icon";
import { useBalancePrivacy } from "./balancePrivacy";

/** The eye next to a balance. Hides or shows every balance in the dashboard. */
export function HideBalanceButton() {
  const { hidden, toggle } = useBalancePrivacy();
  const label = hidden ? "Show balances" : "Hide balances";
  return (
    <button type="button" className="ap-eye" aria-label={label} title={label} onClick={toggle}>
      <Icon name={hidden ? "eyeOff" : "eye"} size={20} />
    </button>
  );
}
