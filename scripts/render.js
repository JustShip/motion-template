import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";
import { brief } from "../src/project/brief.js";
import { verify } from "./verify.js";
import "./assets.js";

const mode = process.argv[2];
if (!["draft", "master"].includes(mode)) throw new Error("Choose draft or master");
const draft = mode === "draft";
const fps = draft ? 30 : 60;
const path = draft ? "renders/preview.mp4" : "renders/master.mp4";
mkdirSync("renders", { recursive: true });
execFileSync(
  "hyperframes",
  [
    "render",
    "--strict",
    "--quality",
    draft ? "draft" : "delivery",
    "--workers",
    "2",
    "--fps",
    String(fps),
    "--output",
    path,
  ],
  { stdio: "inherit" },
);
verify(path, fps);
execFileSync(
  "ffmpeg",
  [
    "-v",
    "error",
    "-y",
    "-ss",
    String(brief.cover),
    "-i",
    path,
    "-frames:v",
    "1",
    "-q:v",
    "2",
    "renders/cover.jpg",
  ],
  { stdio: "inherit" },
);
copyFileSync("STORYBOARD.md", "renders/STORYBOARD.md");
