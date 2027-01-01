import type { CSSProperties } from "react";
import { renderFillySvg, type FillyArtOptions } from "../illustration";

export interface FillyIllustrationProps extends FillyArtOptions {
  size?: number | string;
  alt?: string;
  className?: string;
  style?: CSSProperties;
}

/** An isolated SVG image. No WebGL, DOM IDs or document styles required. */
export function FillyIllustration({
  alt = "Filly, the CARE mascot", size = 160, className, style, ...art
}: FillyIllustrationProps) {
  const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(renderFillySvg(art));
  return <img src={src} alt={alt} className={className} style={{ width: size, height: "auto", ...style }} />;
}
