export const lilySize = 440;

const petals = [
  {
    tip: [96, 38],
    base: [234, 211],
    edge: "M235 215 C184 206 144 167 126 112 C117 86 112 58 96 38 C122 59 165 53 199 94 C231 132 212 170 235 215 Z",
    veins: "M235 215 Q140 138 96 38 M223 198 Q145 161 128 110 M213 172 Q199 107 142 70",
    light: 184,
  },
  {
    tip: [274, 25],
    base: [232, 211],
    edge: "M232 214 C213 169 207 119 234 77 C247 56 264 49 274 25 C275 49 304 78 301 110 C296 163 255 176 232 214 Z",
    veins: "M232 213 C235 136 274 87 274 25 M237 194 Q275 149 285 90 M232 174 Q223 121 251 67",
    light: 201,
  },
  {
    tip: [403, 78],
    base: [239, 213],
    edge: "M233 215 C256 174 276 124 329 109 C360 101 389 99 403 78 C400 112 382 145 354 166 C313 196 273 191 233 215 Z",
    veins: "M235 213 C285 161 370 143 403 78 M261 198 Q331 179 363 153 M275 167 Q317 122 374 115",
    light: 205,
  },
  {
    tip: [36, 166],
    base: [229, 218],
    edge: "M240 218 C192 185 170 145 108 147 C75 150 58 173 36 166 C54 185 65 214 106 228 C153 243 198 219 240 218 Z",
    veins: "M234 218 C156 198 88 201 36 166 M210 209 Q142 159 91 164 M185 217 Q116 232 74 198",
    light: 224,
  },
  {
    tip: [421, 176],
    base: [230, 215],
    edge: "M228 216 C275 195 312 174 357 181 C383 185 405 191 421 176 C408 200 389 230 354 242 C312 256 268 231 228 216 Z",
    veins: "M232 216 C309 211 384 221 421 176 M270 215 Q330 188 391 199 M287 229 Q341 247 382 221",
    light: 220,
  },
  {
    tip: [140, 332],
    base: [232, 211],
    edge: "M238 211 C215 219 191 212 159 229 C117 252 111 292 140 332 C137 305 167 289 197 277 C227 265 240 236 238 211 Z",
    veins: "M236 213 C202 240 143 253 140 332 M221 230 Q176 221 144 252 M211 257 Q174 270 155 291",
    light: 246,
  },
] as const;

export function drawLily(context: CanvasRenderingContext2D) {
  const paint = (path: string, color: string | CanvasGradient) => {
    context.fillStyle = color;
    context.fill(new Path2D(path));
  };

  const stroke = (path: string, color: string, width: number) => {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke(new Path2D(path));
  };

  context.lineCap = "round";
  paint(
    "M225 206 C259 271 275 312 246 373 C234 398 226 419 222 440 L211 440 C215 410 231 379 240 349 C255 299 233 250 218 220 Z",
    "#686868",
  );
  stroke("M225 223 C255 286 265 320 242 377 Q226 410 217 440", "#b1b1b1", 2);

  const leaf = context.createLinearGradient(250, 395, 373, 302);
  leaf.addColorStop(0, "#393939");
  leaf.addColorStop(1, "#adadad");
  paint("M239 383 C285 318 341 343 376 288 C355 340 318 372 264 370 Z", leaf);
  stroke("M241 381 C278 347 338 349 365 308", "#a8a8a8", 1.5);

  for (const { tip, base, edge, veins, light } of petals) {
    const shading = context.createLinearGradient(base[0], base[1], tip[0], tip[1]);
    shading.addColorStop(0, "#343434");
    shading.addColorStop(0.35, `rgb(${light * 0.75} ${light * 0.75} ${light * 0.75})`);
    shading.addColorStop(0.68, `rgb(${light} ${light} ${light})`);
    shading.addColorStop(1, "#a9a9a9");
    paint(edge, shading);
    stroke(edge, "#cccccc", 1.2);
    stroke(veins, "#efefef99", 1.55);
  }

  for (const [x, y, bend] of [
    [163, 169, 211],
    [179, 145, 208],
    [211, 133, 231],
    [246, 139, 248],
    [272, 153, 258],
    [289, 175, 268],
  ]) {
    stroke(`M234 216 Q${bend} ${y + 23} ${x} ${y}`, "#ededed", 2.1);
    stroke(`M${x - 5} ${y - 3} l10 6`, "#424242", 6);
    stroke(`M${x - 5} ${y - 4} l9 5`, "#fafafa", 2.4);
  }
}
