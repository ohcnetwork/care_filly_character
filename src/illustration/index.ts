import { fillyExpressions, head, type FillyExpression } from "./face";
import { fillyHeadwear, gear, type FillyHeadwear } from "./gear";
import { accents, ink, layer, move, type FillyAccent } from "./ink";
import { classic, doctor, coder, orbit, artist, onam } from "./looks";

export { fillyExpressions, fillyHeadwear, type FillyHeadwear, type FillyExpression, type FillyAccent };

const wardrobe = { classic, doctor, coder, orbit, artist, onam };
export type FillyLook = keyof typeof wardrobe;
export const fillyLooks = Object.keys(wardrobe) as readonly FillyLook[];
export const fillyAccents = Object.keys(accents) as readonly FillyAccent[];
export const defaultExpressions: Readonly<Record<FillyLook, FillyExpression>> = {
  classic: "grin", doctor: "smile", coder: "joy", orbit: "wink", artist: "wow", onam: "grin",
};

export const defaultHeadwear: Readonly<Record<FillyLook, FillyHeadwear>> = {
  classic: "bare", doctor: "bare", coder: "phones", orbit: "helmet", artist: "beret", onam: "flower",
};

export interface FillyArtOptions {
  /** Gentle idle motion in SVG viewers, respecting reduced motion. */
  motion?: boolean;
  headwear?: FillyHeadwear;
  look?: FillyLook;
  expression?: FillyExpression;
  accent?: FillyAccent;
  /** Include the hand-drawn motion lines and sparkles. */
  details?: boolean;
  /** Use the head alone, sized for a profile picture. */
  portrait?: boolean;
}

/** A self-contained SVG. Only allowlisted artwork enters the markup, even from JS. */
export function renderFillySvg(options: FillyArtOptions = {}): string {
  const look = options.look && fillyLooks.includes(options.look) ? options.look : "classic";
  const accent = options.accent && fillyAccents.includes(options.accent) ? options.accent : "honey";
  const mood = options.expression && fillyExpressions.includes(options.expression)
    ? options.expression : defaultExpressions[look];
  const scene = wardrobe[look](accents[accent]);
  const accessory = options.headwear && fillyHeadwear.includes(options.headwear)
    ? options.headwear : defaultHeadwear[look];
  const { behindHead, headwear } = gear(accessory, accents[accent], scene.turn ?? 0);
  const face = (behindHead ?? "") + head(mood, scene.turn, accents[accent].blush) + (headwear ?? "");
  // Keep the chin at the collar when moving the large helmet to another pose.
  let fit = "";
  if (look === "orbit" && accessory !== "helmet" && accessory !== "phones") fit = " translate(0 -8) scale(1.07)";
  if (look !== "orbit" && accessory === "helmet") fit = " scale(.83)";
  if (look !== "orbit" && look !== "coder" && accessory === "phones") fit = " translate(0 10) scale(.92)";
  if (look === "doctor" && accessory === "beret") fit = " translate(0 10) scale(.96)";
  const wide = accessory === "helmet" || accessory === "phones" || accessory === "beret";
  const art = options.portrait
    ? move(wide ? "translate(256 263) scale(1.04)" : "translate(256 267) scale(1.21)", layer("head", face))
    : move("translate(256 176) scale(.84)",
      layer("body", scene.body) +
      layer("head", move((scene.pose ?? "") + fit, face)) +
      layer("front", scene.front ?? "") +
      layer("details", options.details === false ? "" : (scene.details ?? "")));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round"><title>Filly — ${look}, ${mood}</title>${options.motion === true ? motion : ""}${art}</svg>`;
}

// Only SVG exports opt into these animations. Keeping the artwork still by
// default makes the exact same drawing safe to rasterise at any resolution.
const motion = `<style>
@media (prefers-reduced-motion: no-preference) {
  @keyframes fillyBlink { 0%,91%,96%,100%{transform:scaleY(1)} 94%{transform:scaleY(.07)} }
  @keyframes fillyWave { 0%,55%,100%{transform:rotate(0deg)} 65%,84%{transform:rotate(10deg)} 75%,94%{transform:rotate(-6deg)} }
  @keyframes fillyBreeze { to {transform:rotate(5deg)} }
  @keyframes fillyNod { to {transform:rotate(1.5deg)} }
  @keyframes fillyGlint { to {opacity:.66} }
  [data-part="eye"] { animation:fillyBlink 4.2s infinite }
  [data-part="head"] { transform-origin:0px 149px; animation:fillyNod 1.9s ease-in-out infinite alternate }
  [data-part="wave"] { transform-origin:127px 135px; animation:fillyWave 3.4s infinite }
  [data-part="scarf-tails"] { transform-origin:-58px 170px; animation:fillyBreeze 1s ease-in-out infinite alternate }
  [data-part="details"] { animation:fillyGlint 1.3s ease-in-out infinite alternate }
}
</style>`;
