import { brief } from "./project/brief.js";
import { createFilm } from "./project/film.js";

const canvas = document.getElementById("scene");
const paint = createFilm(canvas.getContext("2d"));
let time = 0;

// Seeking a GSAP property works for out-of-order frame capture as well as playback.
const playhead = {
  get seconds() {
    return time;
  },
  set seconds(t) {
    time = t;
    paint(t);
  },
};
const timeline = window.gsap.timeline({ paused: true });
timeline.to(playhead, { seconds: brief.duration, duration: brief.duration, ease: "none" }, 0);
window.__timelines ??= {};
window.__timelines.main = timeline;
paint(0);
Promise.all(["Display", "Italic", "Body"].map((f) => document.fonts.load("500 100px " + f))).then(() =>
  paint(time),
);
