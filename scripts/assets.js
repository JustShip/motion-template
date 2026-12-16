import { mkdirSync, copyFileSync, writeFileSync } from "node:fs";
import { score } from "../src/project/score.js";

const out = "assets/generated";
mkdirSync(out, { recursive: true });
const fonts = "@fontsource-variable";
const files = {
  "gsap.min.js": "gsap/dist/gsap.min.js",
  "display.woff2": fonts + "/fraunces/files/fraunces-latin-wght-normal.woff2",
  "italic.woff2": fonts + "/fraunces/files/fraunces-latin-wght-italic.woff2",
  "body.woff2": fonts + "/manrope/files/manrope-latin-wght-normal.woff2",
  "OFL-Fraunces.txt": fonts + "/fraunces/LICENSE",
  "OFL-Manrope.txt": fonts + "/manrope/LICENSE",
};
for (const [name, path] of Object.entries(files)) copyFileSync("node_modules/" + path, out + "/" + name);
writeFileSync(out + "/score.wav", score());
