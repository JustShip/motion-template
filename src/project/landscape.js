import { brand as b } from "../brand/brand.js";

// Build deterministic silhouettes and grain once. Rendering has no frame history.
export function landscape(c) {
  let seed = 182;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 135 }, () => [
    1080 * random(),
    1100 * random(),
    2 * random() + 0.5,
    random() * 6,
  ]);
  const peaks = [
    [0, 34, 86, 144, 125, 245, 206, 232, 289, 242, 192, 231, 152, 101, 156, 66, 78],
    [134, 100, 141, 167, 207, 212, 297, 345, 316, 343, 287, 201, 241, 144, 93, 124, 145],
    [162, 186, 278, 278, 313, 380, 417, 422, 385, 368, 305, 252, 213, 247, 167, 155, 98],
    [211, 253, 224, 289, 411, 484, 460, 550, 505, 445, 439, 385, 361, 327, 252, 223, 196],
    [395, 356, 374, 498, 499, 523, 589, 649, 674, 606, 575, 562, 492, 439, 365, 332, 262],
    [501, 516, 534, 563, 612, 640, 704, 771, 768, 738, 680, 634, 605, 589, 601, 473, 407],
  ];
  const ridges = peaks.map((values, index) => {
    const path = new Path2D();
    path.moveTo(-100, 1960);
    for (let i = 0; i < 640; i++) {
      const j = (i / 40) | 0,
        p = (i % 40) / 40,
        x = i * 2;
      const y =
        832 +
        values[j] * (1 - p) +
        values[j + 1] * p +
        10 * Math.sin(0.052 * x + index) +
        3 * Math.sin(x * 0.17) +
        random() * 4;
      path.lineTo(x - 100, y);
      if (index >= 3 && i % 2 === 0) {
        const height = random() ** 2 * 7 * (index - 2);
        path.lineTo(x - 99, y - height);
        path.lineTo(x - 97, y);
      }
    }
    path.lineTo(1180, 1960);
    path.closePath();
    return path;
  });
  const grain = document.createElement("canvas");
  grain.width = grain.height = 256;
  const g = grain.getContext("2d"),
    noise = g.createImageData(256, 256);
  for (let i = 0; i < noise.data.length; i += 4) {
    const v = random() > 0.5 ? 255 : 0;
    noise.data.set([v, v, v, random() * 10], i);
  }
  g.putImageData(noise, 0, 0);
  const paper = c.createPattern(grain, "repeat");
  const sky = c.createLinearGradient(0, 0, 0, 1280);
  for (const [p, color] of [
    [0, b.ink],
    [0.35, b.dusk],
    [0.58, b.violet],
    [0.75, b.coral],
    [0.91, b.amber],
    [1, b.paper],
  ])
    sky.addColorStop(p, color);
  return (t, day, zoom) => {
    c.fillStyle = sky;
    c.fillRect(0, 0, 1080, 1920);
    for (const [x, y, r, phase] of stars) {
      c.globalAlpha = (0.49 + 0.3 * Math.sin(phase + t * 1.8)) * (1 - y / 1100);
      c.fillStyle = b.paper;
      c.beginPath();
      c.arc(x + 7 * Math.sin(t * 0.19 + phase), y, r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    const sx = 500 + 78 * Math.sin(0.17 * t),
      sy = 1125 - 277 * day;
    const bloom = c.createRadialGradient(sx, sy, 18, sx, sy, 565);
    bloom.addColorStop(0, b.amber + "f5");
    bloom.addColorStop(0.47, b.coral + "6b");
    bloom.addColorStop(1, b.coral + "00");
    c.fillStyle = bloom;
    c.fillRect(0, 0, 1080, 1600);
    const sun = c.createLinearGradient(0, sy - 194, 0, sy + 198);
    sun.addColorStop(0, b.paper);
    sun.addColorStop(0.65, b.amber);
    sun.addColorStop(1, b.coral);
    c.fillStyle = sun;
    c.beginPath();
    c.arc(sx, sy, 191 - 16 * zoom, 0, Math.PI * 2);
    c.fill();
    // The two orbit lines echo the dial on the next shot.
    for (const r of [227, 283]) {
      c.strokeStyle = b.paper + "5c";
      c.lineWidth = 1.7;
      c.beginPath();
      c.arc(sx, sy, r + Math.sin(t * 1.16 + r) * 5, 0, Math.PI * 2);
      c.stroke();
    }
    const layers = ["#CD746F", "#A75865", "#773F60", "#4B3356", "#2B2448", b.ink];
    ridges.forEach((path, i) => {
      c.save();
      c.translate(Math.sin(0.15 * t + 0.25) * (i + 1) * 9, (zoom - 0.3) * (i + 1) * 19);
      const shade = c.createLinearGradient(0, 900 + i * 100, 0, 1470 + i * 106);
      shade.addColorStop(0, layers[i]);
      shade.addColorStop(1, i < 3 ? b.coral : b.dusk);
      c.fillStyle = shade;
      c.fill(path);
      c.restore();
    });
    c.fillStyle = paper;
    c.fillRect(0, 0, 1080, 1920);
  };
}
