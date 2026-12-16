import { execFileSync } from "node:child_process";
import { brief } from "../src/project/brief.js";

const args = process.argv.slice(2);
const check = args[0] === "--check";
if (check) args.shift();
const tag = args[0];
const version = /^([a-z0-9]+(?:-[a-z0-9]+)*)\/v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
if (args.length !== 1 || version.exec(tag)?.[1] !== brief.campaign) {
  console.error("Expected a tag for this campaign, e.g. " + brief.campaign + "/v1.0.0");
  process.exit(1);
}

if (!check) {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
  if (git("status", "--porcelain")) {
    console.error("Commit or stash your changes before tagging this video.");
    process.exit(1);
  }
  git("tag", "-a", tag, "-m", "Release " + tag, "HEAD");
  console.log("Local tag created. To publish the video, run git push origin " + tag);
}
