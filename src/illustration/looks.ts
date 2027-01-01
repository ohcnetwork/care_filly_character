import { block, cream, deep, flat, gold, jade, layer, line, mint, move, oval, path, red, shade, sparkle, star, type Paint } from "./ink";
import { flower } from "./gear";

/**
 * The head fits at (0,0), with the chin at y=165 and a baseline at y=355.
 * Headwear uses head coordinates. Everything else uses the stage, so the
 * character can lean without rotating props. Draw front last to overlap the face.
 */
export interface Look {
  body: string;
  pose?: string;
  turn?: number;
  front?: string;
  details?: string;
}

const reflect = (art: string) => move("scale(-1 1)", art);

function neckerchief(p: Paint) {
  return layer("neckerchief",
    path("M-71 133 Q-58 188 0 190 Q59 187 65 135Z", p.main) +
    flat("M-57 153 Q0 175 53 151 L47 163 Q1 189 -46 169Z", p.dark) +
    path("M4 182 Q-39 182 -31 225 Q2 220 8 190 Q18 218 52 217 Q48 181 4 182Z", p.main, 6) +
    flat("M-23 213 Q-14 190 5 185 L5 195 Q-7 195 -23 213 M14 196 L12 184 Q35 190 41 206 Q24 195 14 196", p.dark) +
    path("M-8 178 Q-8 166 10 168 Q27 168 21 184 Q19 196 6 195 Q-5 195 -8 178Z", p.main, 6) +
    line("M0 177 L7 175", 3, p.highlight));
}

function shoes() {
  const shoe = block(12, 256, 60, 68, 15, cream) +
    path("M14 300 H71 C92 305 108 322 103 341 Q101 354 77 354 H37 Q11 354 11 331Z", jade, 8) +
    flat("M16 312 Q21 340 34 341 L94 344 Q91 350 74 350 H34 Q11 350 16 312", deep);
  return layer("feet", shoe + reflect(shoe));
}

function stride() {
  return layer("feet",
    // Planted left foot and lifted right sole.
    path("M-44 225 L9 256 L-26 315 L-83 290Z", cream) +
    path("M-71 283 Q-54 297 -21 298 L-26 310 C5 328 -1 355 -26 355 H-61 C-101 355 -113 315 -71 283Z", jade, 8) +
    flat("M-83 304 Q-92 332 -63 340 Q-37 348 -9 341 Q-12 351 -29 351 H-60 Q-98 348 -83 304", deep) +
    path("M21 262 L51 216 L105 255 L68 309Z", cream) +
    move("translate(93 271) rotate(38)",
      block(-42, -55, 74, 110, 34, jade, 8) +
      block(-16, -55, 53, 110, 27, deep, 6) +
      line("M1 -34 H21 M-4 -13 H23 M-4 9 H23 M0 30 H20", 4)));
}

export function classic(p: Paint): Look {
  return {
    turn: 11,
    pose: "rotate(-4)",
    body: stride() +
      layer("arms",
        path("M-31 137 C-92 132 -130 187 -95 233 L-50 241 L-30 201 L-57 194Z", cream, 8) +
        path("M40 154 Q109 146 126 96 L170 123 Q150 193 52 200Z", cream, 8) +
        flat("M60 179 Q109 177 136 156 Q115 187 58 196Z", shade)) +
      path("M-67 129 Q-89 260 -26 270 Q71 293 73 157 L39 121Z", cream, 8) +
      flat("M-60 170 Q-69 283 43 249 Q-23 296 -64 232Z", shade) +
      layer("scarf-tails",
        path("M-33 155 C-106 126 -129 177 -202 148 Q-191 181 -156 187 Q-184 198 -193 242 C-150 214 -116 252 -73 184 L-39 169Z", p.main, 8) +
        flat("M-185 234 Q-171 206 -135 191 Q-96 180 -67 165 C-92 185 -106 212 -138 216 Q-164 218 -185 234Z", p.dark) +
        flat("M-144 171 Q-118 153 -78 161 L-56 171 Q-98 166 -144 171", p.dark) +
        line("M-158 187 Q-121 191 -94 174", 5)) +
      path("M-98 205 Q-94 181 -73 170 Q-58 165 -39 185 L-58 206Z", cream, 6) +
      move("translate(8 3) rotate(-3 0 165)", neckerchief(p)) +
      path("M-89 193 Q-70 183 -57 199 C-31 198 -15 247 -53 258 Q-112 268 -101 216 Q-99 202 -89 193Z", jade, 8) +
      flat("M-98 217 Q-91 256 -39 242 Q-42 254 -70 254 Q-100 252 -98 217", deep),
    front: layer("wave",
      path("M111 125 C99 96 113 74 127 84 Q135 90 134 99 C147 58 201 76 188 115 C181 139 145 163 120 140Z", jade, 8) +
      flat("M113 118 Q135 156 182 118 Q147 172 113 118", deep) +
      line("M151 87 Q164 79 173 89", 5, mint)),
    details: move("translate(192 65) rotate(24) scale(.85)", rays(p)) +
      line("M-137 269 Q-156 281 -144 300 M-120 276 Q-133 287 -126 298", 6) +
      sparkle(-203, 83, 0.9, p.main),
  };
}

function rays(p: Paint) {
  return path("M-5 -15 L-14 -42 L0 -44 L3 -16Z M14 -12 L27 -43 L41 -35 L21 -8Z M32 -1 L60 -20 L66 -5 L36 6Z", p.main, 4.5);
}

export function doctor(p: Paint): Look {
  return {
    pose: "rotate(3)",
    body: shoes() +
      layer("coat",
        path("M-46 151 Q-123 155 -136 201 Q-146 229 -100 248 L-72 213 L-89 198 M54 151 Q97 149 113 127 L156 155 Q128 210 89 214", cream, 8) +
        path("M-74 136 Q-88 204 -108 278 Q-59 309 108 284 Q98 211 72 134Z", cream, 8) +
        flat("M-87 210 L-65 229 L-80 280 L-102 276Z", shade) +
        path("M-47 155 L-12 216 L-12 293 M48 154 L13 216 L13 292", "none", 6) +
        path("M-82 230 L-34 235 L-38 267 Q-75 273 -86 252Z M44 237 L87 231 L90 255 Q84 269 48 268Z", cream, 5) +
        line("M-75 240 L-45 244 M54 246 L79 242", 3, jade)) +
      layer("scope",
        line("M-56 144 C-86 229 -58 220 -56 232 M60 142 L58 211", 11) +
        line("M-56 144 C-86 229 -58 220 -56 232 M60 142 L58 211", 3, jade) +
        oval(58, 213, 16, 16, shade, 5) + oval(58, 213, 7, 7, cream, 4)) +
      neckerchief(p) +
      path("M-109 237 Q-98 214 -84 213 Q-52 226 -76 247 L-89 254 Q-109 258 -109 237Z", jade),
    front: layer("heart",
      move("translate(144 116) rotate(12)",
        path("M0 39 C-14 32 -58 11 -46 -21 Q-32 -52 0 -29 Q32 -53 46 -21 C57 11 15 32 0 39Z", red, 8) +
        line("M-34 -12 Q-33 -23 -22 -24", 6, "#ffc8a2")) +
      path("M101 167 C88 142 100 128 110 133 Q117 137 116 149 C144 122 181 152 143 179 Q117 196 101 167Z", jade, 8)),
    details: move("translate(192 78) rotate(22) scale(.88)", rays(p)) +
      sparkle(173, 242, 1, p.main) + sparkle(-179, 160, 0.85, p.main),
  };
}

function note(x: number, y: number, a: number, color: string) {
  return move(`translate(${x} ${y}) rotate(${a})`,
    path("M-5 8 V-30 Q18 -29 23 -10 Q10 -16 5 -15 V14 C5 33 -24 33 -24 19 Q-23 7 -5 8Z", color, 5));
}

export function coder(p: Paint): Look {
  const sleeve = path("M-38 170 Q-155 216 -133 274 Q-124 297 -88 296 L-51 229Z", cream, 8) +
    flat("M-134 253 Q-131 280 -98 277 L-93 292 Q-141 290 -134 253", shade) +
    line("M-88 234 Q-100 231 -109 234", 5);
  const hand = path("M-77 244 C-107 220 -131 271 -107 283 Q-79 298 -68 265Z", jade, 8);
  const leg = path("M-9 336 C-65 384 -170 330 -138 281 Q-117 245 -36 297Z", cream, 8) +
    flat("M-139 292 Q-118 338 -54 322 L-50 344 Q-133 342 -139 292", shade) +
    oval(-29, 326, 34, 37, jade, 8) +
    flat("M-58 320 Q-46 369 -1 339 Q-14 369 -45 354 Q-59 346 -58 320", deep);
  return {
    pose: "translate(0 33) scale(.96)",
    body: path("M-63 145 L-92 320 H92 L63 145Z", jade) + sleeve + reflect(sleeve),
    front: layer("laptop",
      path("M-88 301 L-74 190 Q-73 178 -60 178 H60 Q73 178 74 190 L88 301Z", "#864bbc", 8) +
      line("M-63 207 L-61 196 Q-61 190 -55 190 H54", 5, "#b981eb") +
      star(0, 237, .85, 5, p.main) +
      block(-91, 290, 182, 17, 8, "#633a9e", 6) +
      hand + reflect(hand)) +
      layer("crossed-legs", leg + reflect(leg)),
    details: note(-200, 190, -11, p.main) + note(193, -112, 19, p.main) +
      move("translate(146 212) rotate(48) scale(.86)", rays(p)) +
      sparkle(-183, -107, .78, p.main),
  };
}

function planet(p: Paint) {
  return move("translate(220 -132) rotate(26)",
    oval(0, 0, 51, 15, "none", 6) +
    oval(0, 0, 35, 35, p.main, 7) +
    flat("M-30 10 Q2 26 31 5 Q3 56 -30 10", p.dark) +
    line("M-21 -13 Q-19 -19 -12 -22", 5, p.highlight) +
    path("M-38 -10 Q-65 5 0 7 Q65 5 38 -10 L39 -13 C112 13 -23 34 -52 6 Q-64 -6 -38 -14Z", p.main, 4));
}

export function orbit(p: Paint): Look {
  const boot = path("M20 208 Q83 211 90 272 H22 L-4 233Z", cream, 8) +
    path("M15 257 Q43 237 88 253 L92 281 H18Z", p.main, 6) +
    block(17, 270, 83, 75, 23, cream, 8) +
    block(11, 304, 97, 50, 25, jade, 8) +
    oval(60, 340, 45, 20, deep, 6) +
    line("M36 336 L44 347 M55 334 L64 348 M74 334 L82 346", 4);
  return {
    pose: "translate(-30 -13) rotate(-23) scale(.85)",
    body: move("translate(10 6) rotate(-26 0 150)",
      block(-103, 109, 77, 143, 31, jade, 9) +
      line("M-101 193 H-68", 6) +
      move("translate(-13 14) rotate(-44 54 206)", boot) +
      path("M-75 104 C-83 220 -73 265 -6 266 Q83 265 78 130Z", cream, 9) +
      flat("M-68 183 Q-40 247 24 241 L15 260 Q-59 273 -68 183", shade) +
      move("translate(-64 -12) rotate(-12 55 242)", boot) +
      block(1, 179, 62, 40, 10, shade, 6) +
      oval(19, 198, 7, 7, red, 4) + oval(44, 198, 7, 7, p.main, 4)),
    front: layer("star",
      path("M127 82 Q162 122 110 176 L78 136Z", cream, 8) +
      star(87, 96, 1.69, 14, p.main) +
      line("M86 77 L97 62", 7, p.highlight) +
      path("M-18 159 Q-4 151 23 116 L62 153 Q2 232 -41 200 Q-54 190 -41 173Z", cream, 8) +
      path("M-9 147 Q-8 177 28 185 L42 169 Q10 159 6 131Z", p.main, 6) +
      oval(45, 128, 31, 30, jade, 8) +
      move("rotate(-19 147 98)", oval(147, 98, 20, 30, jade, 8))),
    details: planet(p) + sparkle(-198, 209, 1.1, p.main) + sparkle(223, 15, 1, p.main) +
      path("M-157 250 C-233 348 -140 359 -41 334 C-169 378 -247 334 -157 250Z", p.main, 4) +
      path("M189 72 Q292 86 230 157 Q321 73 189 72Z", p.main, 4),
  };
}

export function onam(p: Paint): Look {
  // A palm-leaf parasol, pleated gold-edged mundu and a handful of flowers.
  const parasol = move("translate(158 -96) rotate(10) scale(.82 1)",
    block(-7, -78, 14, 390, 7, "#c5793d", 6) +
    path("M-157 10 Q0 -139 157 10 Q140 36 115 12 Q89 43 56 14 Q29 46 0 18 Q-24 48 -57 14 Q-86 46 -115 12 Q-138 35 -157 10Z", "#f4af45", 8) +
    path("M-149 4 Q-13 -110 151 6 Q129 -4 110 1 Q96 -8 70 -3 Q29 -13 0 -5 Q-34 -14 -55 -4 Q-97 -10 -115 1 Q-132 -5 -149 4", "#ffdf79", 3) +
    line("M-115 12 Q-69 -47 0 -64 Q-38 -43 -57 14 M0 -64 V18 M115 12 Q69 -47 0 -64 Q38 -43 56 14", 4) +
    oval(0, -66, 15, 10, "#f9ac36", 5));
  return {
    pose: "translate(-37 11) rotate(8) scale(.91)",
    body: layer("parasol", parasol) +
      move("translate(-22 0)", shoes() +
        path("M-34 150 Q-101 136 -138 187 Q-143 224 -110 234 L-69 208 L-80 254 L88 239 L73 191 Q135 237 161 196 L149 154 Q123 177 66 139Z", cream, 8) +
        path("M-84 202 Q-116 275 -101 301 Q-28 317 94 297 L83 206Z", cream, 8) +
        path("M-100 267 Q-64 288 90 262 L92 283 Q-22 302 -101 286Z", p.main, 4) +
        path("M-79 201 L-87 257 Q-63 274 20 259 L25 208Z", cream, 6) +
        path("M-84 230 Q-48 243 22 230 L21 247 Q-41 258 -86 245Z", p.main, 4) +
        path("M80 134 Q79 188 -73 222 L-83 199 Q7 186 66 125Z", p.main, 6) +
        line("M54 156 Q30 178 -12 191", 4, p.highlight)),
    front: layer("hands", oval(113, 170, 26, 27, jade, 8) +
      line("M112 172 Q97 170 96 163", 5) +
      path("M-161 186 Q-145 151 -105 168 C-62 183 -81 222 -119 215 Q-157 213 -161 186Z", jade, 8) +
      flower(-160, 152, .9, "#ff9230") + flower(-103, 144, .99, red) +
      flower(-133, 160, .94, "#ffdb49")),
    details: flower(179, 259, .88, "#ff9647") + flower(-236, 79, .68, red) +
      sparkle(-224, -79, .8, p.main) + sparkle(203, 46, .88, p.main),
  };
}

export function artist(p: Paint): Look {
  const palette = move("translate(-118 203) rotate(-22)",
    path("M30 -47 C-22 -102 -112 -40 -78 32 C-44 100 59 70 20 25 C0 4 79 -4 30 -47Z", "#e6a76e", 8) +
    oval(12, -19, 10, 14, "#633d2c", 5) +
    oval(-20, -41, 14, 12, red, 4) + oval(-53, -18, 13, 14, gold, 4) +
    oval(-53, 18, 14, 12, mint, 4) + oval(-20, 40, 13, 12, "#58acfd", 4));
  const brush = move("translate(157 158) rotate(27)",
    path("M-13 -73 Q-9 88 0 89 Q9 89 13 -73Z", "#fdb557", 7) +
    path("M-21 -120 L-13 -63 H13 L21 -120Z", "#88baba", 7) +
    line("M-14 -79 H14", 4) +
    path("M-21 -107 C-58 -162 8 -167 -8 -212 C19 -199 61 -130 21 -107Z", p.main, 8) +
    path("M-21 -107 Q-34 -125 -30 -140 Q-12 -127 1 -146 Q18 -159 33 -149 Q39 -125 21 -107Z", cream, 5) +
    line("M1 -184 Q5 -175 2 -167", 5, p.highlight));
  return {
    pose: "translate(1 5) rotate(-7) scale(.94)",
    body: shoes() +
      path("M-44 126 Q-145 140 -133 220 L-55 229 L31 204 Q149 243 153 169 L125 149 Q106 174 65 133Z", cream, 8) +
      path("M-69 144 L-100 278 Q-33 294 94 278 L67 139Z", "#628ce2", 8) +
      path("M-57 214 Q-6 224 46 213 L48 253 Q-12 274 -62 250Z", "#84b8ff", 5) +
      oval(41, 218, 13, 10, p.main) + oval(66, 233, 6, 7, p.main) + oval(-18, 252, 9, 10, red) +
      neckerchief(p),
    front: layer("tools", brush + palette +
      oval(-80, 226, 28, 26, jade, 8) + oval(140, 166, 31, 29, jade, 8) +
      line("M-77 230 Q-72 221 -61 222 M124 157 Q132 164 145 158", 5)),
    details: oval(279, 31, 8, 8, p.main, 4) + oval(269, 62, 14, 12, p.main, 5) +
      sparkle(-219, 85, .9, p.main) + sparkle(142, -140, .84, p.main),
  };
}
