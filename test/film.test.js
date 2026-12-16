import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { brand } from "../src/brand/brand.js";
import { brief } from "../src/project/brief.js";
import { score } from "../src/project/score.js";

test("the composition, canvas and audio share one portrait timeline", () => {
  const html = readFileSync("index.html", "utf8");
  assert.match(html, /data-width="1080"\s+data-height="1920"/);
  assert.match(html, /<canvas[^>]*width="1080"\s+height="1920"/);
  assert.match(html, /data-fps="60"/);
  const lengths = Array.from(html.matchAll(/data-duration="([^"]+)"/g), (m) => Number(m[1]));
  assert.deepEqual(lengths, Array(3).fill(brief.duration));
  const { start, timer, week, end } = brief.beats;
  assert(start === 0 && start < timer && timer < week && week < end && end < brief.duration);
  assert(brief.cover >= 0 && brief.cover < brief.duration);
});

test("the example has a name, readable copy and a full week of data", () => {
  assert.match(brief.campaign, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert(brand.name.trim());
  for (const line of [...brief.hook, ...brief.demo, ...brief.proof, brief.close]) assert(line.trim());
  assert.equal(brief.weeklyMinutes.length, 7);
  assert(brief.weeklyMinutes.every((v) => Number.isFinite(v) && v >= 0));
});

test("the score has the intended length and audible, unclipped samples", () => {
  const wav = score();
  assert.equal(wav.toString("ascii", 0, 4), "RIFF");
  assert.equal(wav.readUInt16LE(22), 2);
  assert.equal(wav.readUInt32LE(24), 48000);
  assert.equal(wav.length, 44 + 4 * Math.round(brief.duration * 48000));
  let peak = 0;
  for (let i = 44; i < wav.length; i += 2) peak = Math.max(peak, Math.abs(wav.readInt16LE(i)));
  assert(peak > 1000 && peak < 32767);
});
