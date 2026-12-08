import Scene from "../Scene";
import Sprite from "../Sprite";
import Motion from "../Motion";

const COPIES = 11;
const SHOTS = [
  { file: "01", title: "WEATHERED" },
  { file: "04", title: "SEATED" },
  { file: "02", title: "PLATFORM" },
  { file: "10", title: "SILVER" },
  { file: "05", title: "ENCORE" },
  { file: "08", title: "PAUSE" },
];

export default class Frames extends Scene {
  constructor(element) {
    super(element);

    this.images = SHOTS.map(({ file }) => {
      const image = new Image();
      image.src = `/frames/${file}.jpg`;
      return image;
    });
  }

  build({ width, height, dpr }) {
    const options = { line: 1.4 * dpr };
    const narrow = width < height;

    this.cardHeight = narrow ? height * 0.52 : height * 0.66;
    this.cardWidth = Math.min(this.cardHeight * 0.8, width * 0.78);
    this.cardHeight = this.cardWidth * 1.25;
    this.line = 1.2 * dpr;
    this.titles = SHOTS.map(({ title }) => Sprite.fit(title, width * (narrow ? 0.9 : 0.62), height * 0.22, options));
  }

  point(i, t, width, height) {
    const side = i % 2 ? 1 : -1;
    const e = Motion.out(t);

    return {
      x: width / 2 + side * width * 0.46 * (1 - e) * (1 - e) + side * width * 0.07 * e,
      y: height * 0.49 + height * 1.15 * (1 - e),
      angle: side * 0.5 * (1 - e) + side * 0.018,
    };
  }

  frame(ctx, image, point, alpha, wave, phase, filled) {
    const w = this.cardWidth;
    const h = this.cardHeight;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(point.x, point.y + this.offset);
    ctx.rotate(point.angle);

    if (filled && image.complete && image.naturalWidth) {
      if (wave < 0.6) {
        ctx.drawImage(image, -w / 2, -h / 2, w, h);
      } else {
        const step = 6;
        const ratio = image.naturalHeight / h;

        for (let top = 0; top < h; top += step) {
          const slice = Math.min(step, h - top);
          const shift = Math.sin((top / h) * 6 + phase) * wave;
          ctx.drawImage(image, 0, top * ratio, image.naturalWidth, slice * ratio, -w / 2 + shift, -h / 2 + top, w, slice + 0.5);
        }
      }
    } else {
      ctx.strokeStyle = "#efece4";
      ctx.lineWidth = this.line;
      ctx.strokeRect(-w / 2, -h / 2, w, h);
    }

    ctx.restore();
  }

  draw(ctx, { width, height, time, speed }) {
    const count = SHOTS.length;
    const reel = this.progress * (count - 0.2) + 0.75;
    let front = 0;

    this.images.forEach((image, i) => {
      const head = Motion.clamp(reel - i);
      if (head <= 0) return;

      const buried = Motion.clamp(reel - i - 1);
      const stretch = 0.034 + Math.abs(speed) * 0.02;

      if (head < 0.999) {
        for (let n = COPIES; n >= 1; n--) {
          const t = head - n * stretch;
          if (t < 0) continue;

          const age = n / COPIES;
          this.frame(ctx, image, this.point(i, t, width, height), (1 - age) * 0.7, 0, 0, false);
        }
      }

      const point = this.point(i, head, width, height);
      point.y -= buried * height * 0.04;

      ctx.fillStyle = "#0a0a0a";
      this.frame(ctx, image, point, 1, (1 - head) * 22 + Math.abs(speed) * 10, time * 4, true);

      if (buried > 0) this.shade(ctx, point, buried * 0.6);
      if (head > 0.45) front = i;
    });

    const local = Motion.clamp(reel - front);
    const title = this.titles[front];
    const y = height * 0.8 + this.offset;

    for (let n = 6; n >= 1; n--) {
      title.draw(ctx, width / 2, y + n * height * 0.022 * (1.4 - local), {
        alpha: (1 - n / 7) * 0.65,
        wave: n * 1.4,
        phase: time * 3 - n,
      });
    }

    title.draw(ctx, width / 2, y, { solid: true, wave: (1 - local) * 24, phase: time * 3 });
  }

  shade(ctx, point, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(point.x, point.y + this.offset);
    ctx.rotate(point.angle);
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(-this.cardWidth / 2, -this.cardHeight / 2, this.cardWidth, this.cardHeight);
    ctx.restore();
  }
}
