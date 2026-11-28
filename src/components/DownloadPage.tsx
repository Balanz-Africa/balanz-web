import { useEffect, useState } from "react";
import "../site.css";
import { ANDROID_DOWNLOAD_URL, IOS_DOWNLOAD_URL } from "./StoreBadges";
import { SiteFooter } from "./SiteFooter";
import { BtnArrow, Icon } from "./site/Icon";

type Platform = "android" | "ios" | "other";

function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent.toLowerCase();
  if (/android/.test(ua)) return "android";
  if (/iphone|ipad|ipod/.test(ua)) return "ios";
  return "other";
}

interface DownloadPageProps {
  onStart: () => void;
}

const PLATFORMS = [
  {
    id: "android",
    name: "Android",
    detail: "APK download from Balanz",
    href: ANDROID_DOWNLOAD_URL,
  },
  {
    id: "ios",
    name: "iPhone",
    detail: "Install through TestFlight",
    href: IOS_DOWNLOAD_URL,
  },
];

/**
 * Branded download page. Copy: design/copy/download.md. Every link points at
 * the BACKEND's stable /download/* redirects (see StoreBadges), so new builds
 * never require editing or redeploying this site. Platform detection only
 * picks the primary button; both platforms are always listed.
 */
export function DownloadPage({ onStart }: DownloadPageProps) {
  const [platform, setPlatform] = useState<Platform>("other");
  useEffect(() => setPlatform(detectPlatform()), []);

  const primaryHref = platform === "ios" ? IOS_DOWNLOAD_URL : ANDROID_DOWNLOAD_URL;
  const primaryLabel = platform === "ios" ? "Download for iPhone" : "Download for Android";

  return (
    <main className="lp">
      <section className="lp-subhero lp-subhero-center s-backdrop">
        <div className="container lp-subhero-inner">
          <span className="s-eyebrow">Get the Balanz app</span>
          <h1>
            Your wallet, data and savings,{" "}
            <br />
            on your phone.
          </h1>
          <p className="s-lead">
            Install Balanz on Android or iPhone. Sign in with the same account you use on
            the web.
          </p>
          <div className="lp-hero-actions">
            <a className="s-btn s-btn-primary" href={primaryHref}>
              {primaryLabel}
              <BtnArrow name="download" />
            </a>
            <button className="s-btn s-btn-secondary" onClick={onStart}>
              Use it on the web
            </button>
          </div>
        </div>
      </section>

      <section className="lp-platforms-section">
        <div className="container lp-platforms">
          <ul>
            {PLATFORMS.map((p) => (
              <li key={p.id}>
                <a href={p.href} className={platform === p.id ? "is-current" : undefined}>
                  <span className="lp-platform-icon">
                    <Icon name="device" size={20} />
                  </span>
                  <span className="lp-platform-main">
                    <strong>
                      {p.name}
                      {platform === p.id ? <span className="s-caption"> · this device</span> : null}
                    </strong>
                    <span className="s-caption">{p.detail}</span>
                  </span>
                  <BtnArrow name="download" />
                </a>
              </li>
            ))}
          </ul>
          <div className="s-alert" role="note">
            <Icon name="info" size={20} />
            <p>
              Android may ask you to allow installs from your browser. That's expected for
              apps installed outside the Play Store.
            </p>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
