/** Source artwork for the static 1200 × 630 social sharing card (?social=1). */
import { Heart } from "@phosphor-icons/react";
import { FillyIllustration } from "../src/react/FillyIllustration";
import careMark from "../reference/care-logo-mark.svg?inline";
import "./social-preview.css";

export function SocialPreviewMode() {
  return (
    <main className="social-card" data-ready="1">
      <div className="social-copy">
        <div className="social-brand">
          <img src={careMark} alt="" width="46" height="46"/>
          <span className="care-wordmark">CARE</span>
          <span className="brand-divider" />
          <span>Open Healthcare Network</span>
        </div>
        <div className="social-intro">
          <h1>Hello,<br />I’m Filly<span className="social-period">.</span></h1>
          <p className="social-description">The CARE mascot.</p>
        </div>
        <div className="social-address">
          <Heart size={21} weight="fill" aria-hidden="true" />
          <span>mascot.ohc.network</span>
        </div>
      </div>
      <div className="social-portrait">
        <FillyIllustration size={600} />
      </div>
    </main>
  );
}
