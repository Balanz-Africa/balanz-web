import { domAnimation, LazyMotion } from "framer-motion";
import "../site.css";
import { Hero } from "./landing/Hero";
import { Problem } from "./landing/Problem";
import { Features } from "./landing/Features";
import { Security } from "./landing/Security";
import { Steps } from "./landing/Steps";
import { Fees } from "./landing/Fees";
import { LandingFaq } from "./landing/LandingFaq";
import { Cta } from "./landing/Cta";
import { SiteFooter } from "./SiteFooter";

interface LandingPageProps {
  onStart: () => void;
  onDownload: () => void;
}

// Built with the frontend-unslop skill. Plan, copy and tokens live in /design;
// the live token reference is /design-system.
// No trust section yet: no real testimonials or logos.
export function LandingPage({ onStart, onDownload }: LandingPageProps) {
  return (
    <LazyMotion features={domAnimation} strict>
      <main className="lp">
        <Hero onStart={onStart} onDownload={onDownload} />
        <Problem />
        <Features />
        <Security />
        <Steps />
        <Fees />
        <LandingFaq />
        <Cta onDownload={onDownload} />
        <SiteFooter />
      </main>
    </LazyMotion>
  );
}
