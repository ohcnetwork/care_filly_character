import { block, cream, deep, flat, ink, jade, layer, light, line, mint, move, oval, path, red, shade } from "./ink";

export const fillyExpressions = ["grin", "smile", "wink", "joy", "wow", "calm"] as const;
export type FillyExpression = (typeof fillyExpressions)[number];

const mirror = (art: string) => move("scale(-1 1)", art);

// Two square tips and two side pixels sit behind one continuous, notched CARE face.
function pixels() {
  const ear = move("rotate(-4 -69 -98)",
    block(-106, -164, 78, 104, 26, mint, 8) +
    flat("M-102 -102 Q-75 -114 -32 -101 V-72 H-101Z", "#48b75e") +
    line("M-94 -136 Q-94 -152 -77 -152 H-68", 6, light));
  const cheek = move("rotate(-2 -130 -9)",
    block(-176, -50, 86, 78, 22, mint, 8) +
    flat("M-171 -3 Q-167 15 -147 15 H-96 V24 H-149 Q-171 24 -171 -3", "#48b75e") +
    line("M-164 -24 Q-164 -38 -151 -38 L-143 -38", 5, light));
  return ear + mirror(ear) + cheek + mirror(cheek);
}

function eye(x: number, state: FillyExpression) {
  const closed = state === "joy" || state === "calm" || (state === "wink" && x > 0);
  const brow = line("M-11 -48 Q-2 -59 11 -50", 5, ink);
  let shape = oval(0, 0, 28, 35) +
    flat("M-5 -30 C-31 -23 -31 21 -6 29 C-24 17 -23 -18 -5 -30Z", cream) +
    oval(7, -13, 9.6, 10.5, cream) + oval(13, 6, 3.7, 3.7, cream);
  if (closed) {
    if (state === "calm") shape = line("M-21 1 Q0 27 21 1", 9);
    else if (state === "wink") shape = line("M17 -17 L-17 3 L17 11", 11);
    else shape = flat("M-25 7 C-18 -29 18 -29 25 7 Q26 17 17 10 Q0 -9 -17 10 Q-26 17 -25 7");
  }
  return move(`translate(${x} 17)`, (x < 0 ? brow : mirror(brow)) + (closed ? shape : layer("eye", shape)));
}

function mouth(mood: FillyExpression) {
  if (mood === "smile" || mood === "calm")
    return line("M-18 45 Q-2 68 18 45", 7);
  if (mood === "wow")
    return oval(0, 54, 14, 18) + oval(0, 62, 8, 5, red);
  return path("M-24 44 Q-25 39 -19 41 Q0 49 19 41 Q25 39 24 45 C22 90 -21 90 -24 44Z", "#502b29", 6) +
    flat("M-17 61 Q-2 50 16 62 C8 77 -10 78 -17 61", red);
}

/** Face only. Also used for the expression buttons so their previews match the result. */
export function expression(mood: FillyExpression, tint = "#ffac70") {
  const blush = oval(-70, 61, 16, 7.8, tint) +
    line("M-81 69 L-71 52 M-70 70 L-60 52", 2.6, jade);
  return eye(-54, mood) + eye(54, mood) + mouth(mood) + blush + mirror(blush);
}

/** Head in local space, centred at (0,0), from y=-164 to y=165. */
export function head(mood: FillyExpression, turn = 0, tint?: string) {
  const shell = path("M0 -124 C108 -124 170 -57 177 15 C186 110 103 165 0 165 C-103 165 -186 110 -177 15 C-170 -57 -108 -124 0 -124Z", cream, 9) +
    flat("M-173 15 Q-151 146 13 147 Q123 147 167 68 C151 114 90 161 0 161 C-106 161 -181 104 -173 15", shade);
  const mask = path("M-101 -67 Q-101 -89 -80 -89 H-48 Q-27 -89 -27 -70 V-69 Q-27 -57 -15 -57 H15 Q27 -57 27 -69 V-70 Q27 -89 48 -89 H80 Q101 -89 101 -67 V89 Q101 110 81 110 H51 Q34 110 34 128 Q34 148 14 148 H-14 Q-34 148 -34 128 Q-34 110 -51 110 H-81 Q-101 110 -101 89Z", jade, 8) +
    flat("M-97 73 Q-96 95 -74 95 H-52 Q-25 95 -25 121 Q-25 137 -7 137 H10 Q30 137 30 121 Q30 144 14 144 H-14 Q-30 144 -30 128 Q-30 106 -51 106 H-81 Q-97 106 -97 89Z", deep);
  return layer("shell", shell) + move(`translate(${turn} 0)`,
    layer("care", pixels() + mask) + layer("expression", expression(mood, tint)));
}
