import { brand as b } from "../brand/brand.js";
import { brief as film } from "./brief.js";
import { landscape } from "./landscape.js";

const tau = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(x, 1));
function ease(a, b, t) {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}

export function createFilm(c) {
  const sky = landscape(c);
  const { timer, week, end } = film.beats;
  function layer(alpha, x, y, scale, paint) {
    if (alpha <= 0) return;
    c.save();
    c.globalAlpha *= alpha;
    c.translate(x, y);
    c.scale(scale, scale);
    paint();
    c.restore();
  }
  function text(
    str,
    x,
    y,
    size,
    font = "Body",
    color = b.paper,
    weight = 500,
    spacing = 0,
    maxWidth = 896,
  ) {
    c.font = weight + " " + size + "px " + font;
    c.fillStyle = color;
    c.textAlign = "center";
    c.letterSpacing = spacing + "px";
    c.fillText(str, x, y, maxWidth);
  }
  function rect(x, y, w, h, r, color) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = color;
    c.fill();
  }
  function disc(x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function emblem(x, y, s, phase) {
    layer(1, x, y, s, () => {
      c.strokeStyle = b.amber;
      c.lineWidth = 6;
      c.lineCap = "round";
      for (let i = 0; i < 11; i++) {
        const a = Math.PI * (i / 10 - 1);
        const r = 78 + 5 * Math.sin(phase + i * 0.6);
        c.beginPath();
        c.moveTo(56 * Math.cos(a), 56 * Math.sin(a));
        c.lineTo(r * Math.cos(a), r * Math.sin(a));
        c.stroke();
      }
      c.beginPath();
      c.arc(0, 0, 39, Math.PI, tau);
      c.fillStyle = b.amber;
      c.fill();
      for (let i = 0; i < 3; i++) rect(-55 + i * 13, 11 + 13 * i, 110 - i * 26, 5, 3, b.amber);
    });
  }
  function headline(lines, y, t, a) {
    lines.forEach((line, i) => {
      const q = ease(0.03 + 0.13 * i, 0.79 + 0.13 * i, t);
      layer(q * a, 540, y + i * 119 + 58 * (1 - q), 1, () =>
        text(line, 0, 0, 124, i ? "Italic" : "Display", b.paper, 445, -4),
      );
    });
  }
  function phone(t) {
    const press = ease(2.35, 2.61, t) - ease(2.61, 2.84, t);
    const run = Math.max(0, t - 2.61);
    const remaining = 300 - Math.floor(run);
    const label = "0" + Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0");
    c.shadowBlur = 55;
    c.shadowOffsetY = 28;
    c.shadowColor = "#110c2d77";
    rect(-304, -548, 608, 1096, 92, b.paper);
    c.shadowColor = "transparent";
    rect(-300, -544, 600, 1088, 88, "#0d1024");
    rect(-285, -529, 570, 1058, 74, b.ink);
    rect(-72, -507, 144, 34, 25, "#090b17");
    emblem(0, -337, 0.55, t);
    text(b.name, 0, -257, 49, "Display", b.paper, 480, -1, 489);
    const amount = ease(0.43, 1.84, t) * 0.833 - run / 360;
    for (let i = 0; i < 60; i++) {
      c.save();
      c.rotate((tau * i) / 60);
      rect(-2.2, -196, i % 5 ? 4.4 : 6, i % 5 ? 13 : 24, 4, i / 60 < amount ? b.amber : b.dusk);
      c.restore();
    }
    disc(Math.sin(tau * amount) * 220, -Math.cos(tau * amount) * 220, 10, b.coral);
    text(label, 0, 24, 96, "Body", b.paper, 500, -3);
    text("FOCUS", 0, 84, 22, "Body", b.amber, 700, 5);
    layer(1, 0, 337, 1 - 0.066 * press, () => {
      rect(-208, -57, 416, 114, 57, b.amber);
      text(run > 0 ? "Pause" : "Start", 0, 15, 42, "Body", b.ink, 730);
    });
    rect(-90, 487, 180, 8, 5, b.paper);
  }
  function stats(t) {
    const minutes = film.weeklyMinutes;
    const total = minutes.reduce((sum, x) => sum + x, 0);
    c.shadowBlur = 50;
    c.shadowOffsetY = 30;
    c.shadowColor = "#20133761";
    rect(-386, -360, 772, 720, 66, b.paper);
    c.shadowColor = "transparent";
    text("THIS WEEK", 0, -247, 27, "Body", b.dusk, 800, 4);
    text(Math.round(total * ease(0.24, 2.17, t)) + " min", 0, -93, 119, "Display", b.ink, 460, -5);
    rect(-315, -39, 630, 2, 1, b.ink + "1e");
    const highest = Math.max(1, ...minutes);
    minutes.forEach((v, i) => {
      const fill = ease(0.21 + i * 0.133, 1.44 + i * 0.133, t);
      const x = 84 * (i - 3),
        y = 195;
      rect(x - 24, y - 180, 48, 180, 24, "#EEE2D4");
      const height = ((fill * v) / highest) * 180;
      if (height > 0) rect(x - 24, y - height, 48, height, 24, v === highest ? b.coral : b.violet);
      text("MTWTFSS"[i], x, 266, 31, "Body", b.ink, 700);
    });
  }
  return (t) => {
    const zoom = ease(timer - 0.67, timer + 1, t) - ease(end - 0.45, end + 1, t);
    const day = 0.09 + 0.74 * ease(-0.6, 3.84, t) - 0.25 * zoom + 0.037 * ease(week, film.duration, t);
    sky(t, day, zoom);
    const intro = 1 - ease(timer - 0.62, timer + 0.09, t);
    layer(intro, 540, 248, 0.51, () => emblem(0, 0, 1, t));
    headline(film.hook, 432 - 50 * (1 - intro), t, intro);
    const show = ease(timer - 0.54, timer + 0.66, t),
      hide = ease(week - 0.73, week + 0.04, t);
    headline(film.demo, 305, t - timer + 0.18, 1 - hide);
    layer(
      show * (1 - hide),
      540,
      1058 + (1 - show) * 435 - hide * 81,
      0.89 + 0.064 * show + 0.011 * Math.sin(t * 1.4),
      () => phone(t - timer),
    );
    const card = ease(week - 0.23, week + 0.62, t),
      exit = ease(end - 0.79, end + 0.03, t);
    headline(film.proof, 366, t - week + 0.1, 1 - exit);
    layer(card * (1 - exit), 540, 1042 + (1 - card) * 181 - 57 * exit, 0.925 + 0.064 * card, () =>
      stats(t - week),
    );
    const lock = ease(end - 0.36, end + 0.62, t);
    layer(lock, 540, 274 + (1 - lock) * 64, 0.94 + 0.12 * lock, () => emblem(0, 0, 1, t));
    const name = ease(end - 0.06, end + 0.79, t);
    layer(name, 540, 466 + (1 - name) * 52, 1, () => text(b.name, 0, 0, 164, "Display", b.paper, 430, -7));
    layer(ease(end + 0.25, end + 1.12, t), 540, 575, 1, () =>
      text(film.close, 0, 0, 53, "Body", b.paper, 500, -1),
    );
  };
}
