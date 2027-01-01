import { block, cream, flat, gold, jade, layer, line, move, oval, path, red, shade, star, type Paint } from "./ink";

export const fillyHeadwear = ["bare", "glasses", "phones", "beret", "helmet", "flower"] as const;
export type FillyHeadwear = (typeof fillyHeadwear)[number];

const reflect = (art: string) => move("scale(-1 1)", art);

export function flower(x: number, y: number, size: number, color: string) {
  return move(`translate(${x} ${y}) scale(${size})`,
    path("M-8 -13 C-7 -29 9 -29 9 -12 C24 -19 29 -3 15 3 C29 15 10 27 4 15 C-4 31 -20 22 -13 9 C-30 9 -26 -14 -8 -13Z", color, 3.5) +
    oval(0, 0, 7, 7, gold, 3));
}

function phones(p: Paint) {
  const headphone = oval(-169, 8, 40, 60, p.main, 8) +
    oval(-181, 8, 32, 60, cream, 7) +
    flat("M-202 30 Q-173 69 -154 20 Q-163 90 -202 30", shade) +
    star(-183, 8, .69, -8, p.main);
  return {
    behindHead: layer("headband",
      line("M-174 -2 C-172 -250 172 -250 174 -2", 32) +
      line("M-174 -2 C-172 -250 172 -250 174 -2", 18, p.main) +
      line("M-164 -57 Q-152 -48 -141 -47 M164 -57 Q152 -48 141 -47", 7)),
    headwear: layer("headphones", headphone + reflect(headphone)),
  };
}
function helmet(p: Paint) {
  return {
    behindHead: layer("helmet",
      oval(0, 2, 212, 203, "#b1e1e5", 10) +
      '<g stroke="#f9ffff">' + oval(0, 2, 202, 193, "none", 7) + "</g>" +
      line("M131 -127 Q161 -98 170 -62", 16, "#f9ffff") +
      line("M116 -140 L112 -142", 12, "#f9ffff") +
      line("M-181 -39 Q-179 -52 -172 -64", 9, "#f9ffff")),
    headwear: layer("receiver", move("translate(-191 33) rotate(-10)",
      oval(0, 0, 32, 54, jade, 8) + oval(-10, -2, 28, 51, cream, 7) +
      oval(-17, -2, 20, 36, p.main, 6))),
  };
}
function beret() {
  return {
    behindHead: layer("beret", move("translate(-96 -105) rotate(-20)",
      block(-13, -92, 22, 42, 9, "#d84049") +
      path("M-80 39 C-190 -55 31 -113 91 -33 Q123 7 81 27Z", red, 9) +
      flat("M-81 33 Q-30 -5 65 -22 L83 17Z", "#d84049") +
      line("M-73 -20 Q-57 -37 -29 -43", 8, "#ffac82"))),
  };
}

function glasses() {
  const frame = oval(55, 17, 42, 44, "none", 7) +
    line("M96 10 L112 7", 7) + line("M70 -14 Q77 -11 80 -6", 4, cream);
  return layer("glasses", frame + reflect(frame) + line("M-12 12 Q0 2 12 12", 7));
}

export function gear(id: FillyHeadwear, p: Paint, turn: number): {
  headwear?: string;
  behindHead?: string;
} {
  switch (id) {
    case "bare": return {};
    case "phones": return phones(p);
    case "helmet": return helmet(p);
    case "beret": return beret();
    case "glasses": return { headwear: move(`translate(${turn} 0)`, glasses()) };
    case "flower": return { headwear: flower(turn - 97, -89, 1.65, p.main) };
  }
}
