import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { brief } from "../src/project/brief.js";

// Fail before publishing a malformed file, a silent soundtrack or a blank composition.
export function verify(path, fps) {
  const { streams } = JSON.parse(
    execFileSync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", path]),
  );
  const video = streams.find((s) => s.codec_type === "video");
  const audio = streams.find((s) => s.codec_type === "audio");
  assert(video && audio, "The export needs both audio and video");
  assert.equal(video.codec_name, "h264");
  assert.equal(video.pix_fmt, "yuv420p");
  assert.equal(video.width, 1080);
  assert.equal(video.height, 1920);
  assert.equal(video.avg_frame_rate, fps + "/1");
  assert.equal(Number(video.nb_frames), Math.round(brief.duration * fps));
  assert.equal(audio.codec_name, "aac");
  assert.equal(audio.channels, 2);
  for (const stream of [audio, video]) {
    assert(Math.abs(Number(stream.duration) - brief.duration) < 0.06, "Wrong stream duration");
  }

  const decode = (args) =>
    execFileSync("ffmpeg", ["-v", "error", "-i", path, ...args, "pipe:1"], { maxBuffer: 16 * 1024 * 1024 });
  const pcm = decode(["-vn", "-ac", "1", "-ar", "8000", "-f", "s16le"]);
  let peak = 0;
  for (let i = 0; i < pcm.length; i += 2) peak = Math.max(peak, Math.abs(pcm.readInt16LE(i)));
  assert(peak > 100, "The audio appears silent");

  // Allow solid opening and closing frames. Sample the rest once a second.
  const frames = decode(["-an", "-vf", "fps=1,scale=54:96,format=gray", "-f", "rawvideo"]);
  const size = 54 * 96;
  const first = frames.subarray(size, 2 * size);
  let changed = false;
  for (let p = size; p + size < frames.length; p += size) {
    const frame = frames.subarray(p, p + size);
    assert(Math.max(...frame) - Math.min(...frame) > 8, "Blank frame near " + (p / size + 0.5) + "s");
    if (frame.some((v, i) => Math.abs(v - first[i]) > 16)) changed = true;
  }
  assert(changed, "No visible change across sampled frames");
  console.log(
    "Verified",
    path,
    video.width + "×" + video.height,
    fps + " fps,",
    video.nb_frames,
    "frames, stereo AAC",
  );
}
