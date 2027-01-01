import { describe, expect, it } from "vitest";
import {
  defaultExpressions, defaultHeadwear, fillyAccents, fillyExpressions,
  fillyHeadwear, fillyLooks, renderFillySvg, type FillyArtOptions,
} from "./index";

// Ignore the accessible title when checking for actual changes to the drawing.
function drawing(options: FillyArtOptions) {
  return renderFillySvg(options).replace(/<title>.*?<\/title>/s, "");
}

describe("renderFillySvg", () => {
  it("gives each of the six looks a distinct body and its default accessories and expression", () => {
    expect([...fillyLooks].sort()).toEqual(["artist", "classic", "coder", "doctor", "onam", "orbit"]);
    expect(renderFillySvg()).toBe(renderFillySvg({ look: "classic" }));
    const bodies = fillyLooks.map((look) => {
      const svg = renderFillySvg({ look });
      expect(svg).toBe(renderFillySvg({
        look, expression: defaultExpressions[look], headwear: defaultHeadwear[look],
      }));
      expect(svg).toContain('viewBox="0 0 512 512"');
      expect(svg).toContain('data-part="body"');
      expect(svg).toContain('data-part="details"');
      return drawing({ look }).split('data-part="head"')[0];
    });
    expect(new Set(bodies).size).toBe(fillyLooks.length);
  });

  it("keeps the four CARE pixels and face intact across costumes and portraits", () => {
    const care = renderFillySvg().match(/<g data-part="care">.*?(?=<g data-part="expression">)/s)?.[0];
    expect(care?.match(/<rect\b/g)).toHaveLength(4);
    expect(care).toContain("<path");
    for (const look of fillyLooks) {
      for (const headwear of fillyHeadwear) {
        for (const portrait of [true, false]) {
          const svg = renderFillySvg({ look, headwear, portrait });
          expect(svg).toContain(care);
          expect(svg).not.toMatch(/<image\b|\bhref\s*=\s*["'](?!#)|url\(\s*["']?(?:https?:|\/\/)/i);
          const ids = Array.from(svg.matchAll(/\sid=["']([^"']+)["']/g), match => match[1]);
          expect(new Set(ids).size).toBe(ids.length);
        }
      }
    }
  });

  it("allows independent expression, accent and headwear changes on the same pose", () => {
    const pose = { look: "doctor", expression: "calm", accent: "sky", headwear: "glasses" } as const;
    const moods = fillyExpressions.map(expression => drawing({ ...pose, expression }));
    const colors = fillyAccents.map(accent => drawing({ ...pose, accent }));
    const hats = fillyHeadwear.map(headwear => drawing({ ...pose, headwear }));
    expect(new Set(moods).size).toBe(fillyExpressions.length);
    expect(new Set(colors).size).toBe(fillyAccents.length);
    expect(new Set(hats).size).toBe(fillyHeadwear.length);

    const plain = drawing({ ...pose, details: false });
    expect(plain).not.toContain('data-part="details"');
    expect(plain).toContain('data-part="coat"');
    expect(plain).toContain('data-part="glasses"');
    const portrait = drawing({ ...pose, portrait: true });
    expect(portrait).toContain('data-part="glasses"');
    expect(portrait).not.toMatch(/data-part="(body|front|details)"/);
  });

  it("keeps exports still by default and respects reduced motion in animated SVGs", () => {
    expect(renderFillySvg()).not.toContain("@keyframes");
    const motion = renderFillySvg({ motion: true });
    expect(motion).toContain("prefers-reduced-motion: no-preference");
    expect(motion).toContain("@keyframes fillyWave");
  });

  it("falls back to built-in artwork for untrusted values from JavaScript", () => {
    for (const value of ['"><script>alert(1)</script>', "__proto__", "constructor"]) {
      const input = { expression: value, accent: value, headwear: value } as FillyArtOptions;
      expect(renderFillySvg({ ...input, look: value } as FillyArtOptions)).toBe(renderFillySvg());
      expect(renderFillySvg({ ...input, look: "orbit" })).toBe(renderFillySvg({ look: "orbit" }));
    }
  });
});
