/** Shared ink, flat colours and drawing primitives. All coordinates are in a 512px artboard. */
export const ink = "#0b322b";
export const cream = "#fffcee";
export const shade = "#c4e3cf";
export const jade = "#229958";
export const deep = "#11754c";
export const mint = "#73d77e";
export const light = "#b4f49a";
export const red = "#ff6260";
export const gold = "#ffcb37";

export const accents = {
  honey: { main: gold, dark: "#f99421", highlight: "#fff296", blush: "#ffac70" },
  cherry: { main: red, dark: "#d73d4b", highlight: "#ffb594", blush: "#ff8075" },
  sky: { main: "#64cbff", dark: "#3082d8", highlight: "#bbefff", blush: "#a0e5ff" },
  iris: { main: "#b9a2ff", dark: "#8760d4", highlight: "#e9deff", blush: "#ceafff" },
  peach: { main: "#ff9bb9", dark: "#e05180", highlight: "#ffd6ca", blush: "#ff98ae" },
};
export type FillyAccent = keyof typeof accents;
export type Paint = (typeof accents)[FillyAccent];

export function path(d: string, fill = "none", width = 7) {
  return `<path d="${d}" fill="${fill}" stroke-width="${width}"/>`;
}
export function flat(d: string, fill = ink) {
  return path(d, fill, 0);
}
export function line(d: string, width = 5, color = ink) {
  return `<path d="${d}" stroke="${color}" fill="none" stroke-width="${width}"/>`;
}
export function oval(x: number, y: number, rx: number, ry: number, fill = ink, width = 0) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="${width}"/>`;
}
export function block(x: number, y: number, w: number, h: number, r: number, fill: string, width = 7) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke-width="${width}"/>`;
}
export function move(transform: string, art: string) {
  return `<g transform="${transform}">${art}</g>`;
}
export function layer(name: string, art: string) {
  return art ? `<g data-part="${name}">${art}</g>` : "";
}
export function sparkle(x: number, y: number, scale = 1, color = gold) {
  return move(`translate(${x} ${y}) scale(${scale})`,
    path("M0 -25 Q3 -5 20 0 Q3 4 0 25 Q-4 4 -20 0 Q-4 -5 0 -25Z", color, 5));
}
export function star(x: number, y: number, size: number, rotation = 0, color = gold) {
  return move(`translate(${x} ${y}) rotate(${rotation}) scale(${size})`,
    path("M-7 -22 Q0 -36 7 -22 L12 -12 L23 -10 Q37 -8 26 3 L18 11 L20 22 Q22 36 9 29 L0 24 L-10 29 Q-24 36 -21 21 L-19 10 L-27 2 Q-37 -9 -22 -11 L-12 -12Z", color, 5));
}
