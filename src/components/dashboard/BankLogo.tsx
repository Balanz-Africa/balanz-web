import { useEffect, useState } from "react";
import { fetchBankDirectory, resolveRemoteLogo, type BankDirectory } from "../../lib/bankLogos";

// One fetch per visit, shared by every logo on the page.
let directory: Promise<BankDirectory> | undefined;

function loadDirectory(): Promise<BankDirectory> {
  directory ??= fetchBankDirectory().catch((error) => {
    directory = undefined; // try again the next time a logo is shown
    throw error;
  });
  return directory;
}

/**
 * The bank's logo, or its initial while loading, when there's no logo, or when
 * the picture fails. Decorative: the bank's name is always written next to it.
 */
export function BankLogo({
  bankName,
  bankCode,
  small,
}: {
  bankName?: string | null;
  bankCode?: string | null;
  small?: boolean;
}) {
  const [banks, setBanks] = useState<BankDirectory>();
  const [failedUrl, setFailedUrl] = useState("");

  useEffect(() => {
    let gone = false;
    loadDirectory()
      .then((d) => !gone && setBanks(d))
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, []);

  const url = resolveRemoteLogo(banks, bankName ?? undefined, bankCode ?? undefined);
  const size = small ? " is-small" : "";

  if (url && url !== failedUrl) {
    return (
      <span className={`ap-bank-logo${size}`} aria-hidden>
        <img src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailedUrl(url)} />
      </span>
    );
  }
  return (
    <span className={`ap-bank-logo is-initial${size}`} aria-hidden>
      {(bankName ?? "").trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
