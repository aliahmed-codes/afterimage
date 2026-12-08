import Scene from "../Scene";
import Sprite from "../Sprite";
import Motion from "../Motion";

const COPIES = 12;
const WORD = "MEMORY";

export default class Arrival extends Scene {
  build({ width, height, dpr }) {
    const options = { line: 1.4 * dpr };
    const accent = { line: 1.4 * dpr, color: "#ff3b1f" };
    const probe = Sprite.fit(WORD, width * 0.86, height * 0.55, options);
    const size = Sprite.fit(WORD, width * 0.86, height * 0.55, options).height * 0.92;
    const random = Motion.random(7);

    this.letters = [...WORD].map((char, i) => ({
      sprite: new Sprite(char, size, i === 3 ? accent : options),
    }));

    const gap = size * 0.015;
    const total = this.letters.reduce((sum, letter) => sum + letter.sprite.width - 8, 0) + gap * (WORD.length - 1);
    const fit = Math.min(1, (width * 0.9) / total, probe.width / total);
    let cursor = (width - total * fit) / 2;

    this.scale = fit;
    this.letters.forEach((letter, i) => {
      const advance = (letter.sprite.width - 8) * fit;
      const side = i % 2 ? 1 : -1;

      letter.end = { x: cursor + advance / 2, y: height / 2 };
      letter.start = { x: width * random(), y: height / 2 + side * height * (0.75 + random() * 0.3) };
      letter.bend = { x: width * (random() * 1.4 - 0.2), y: height / 2 - side * height * (0.2 + random() * 0.35) };
      letter.spin = (random() - 0.5) * 2.4;
      letter.delay = i * 0.075;
      cursor += advance + gap * fit;
    });
  }

  point(letter, t) {
    const e = Motion.out(t);
    const k = 1 - e;

    return {
      x: k * k * letter.start.x + 2 * k * e * letter.bend.x + e * e * letter.end.x,
      y: k * k * letter.start.y + 2 * k * e * letter.bend.y + e * e * letter.end.y,
      angle: letter.spin * k * k,
    };
  }

  draw(ctx, { time, speed }) {
    const settled = Motion.smooth(0.82, 1, this.progress);

    this.letters.forEach((letter) => {
      const head = Motion.clamp((this.progress * 1.12 - letter.delay) / 0.55);
      if (head <= 0) return;

      const stretch = 0.045 + Math.abs(speed) * 0.02;

      for (let i = COPIES; i >= 1; i--) {
        const t = head - i * stretch;
        if (t < 0) continue;

        const age = i / COPIES;
        const point = this.point(letter, t);

        letter.sprite.draw(ctx, point.x, point.y + this.offset, {
          angle: point.angle,
          scale: this.scale,
          alpha: (1 - age) * 0.8 * (1 - settled * 0.85),
          wave: age * (4 + Math.abs(speed) * 20),
          phase: time * 3 - i * 0.5,
        });
      }

      const point = this.point(letter, head);

      letter.sprite.draw(ctx, point.x, point.y + this.offset, {
        solid: true,
        angle: point.angle,
        scale: this.scale,
        wave: (1 - head) * 16 + Math.abs(speed) * 8,
        phase: time * 3,
      });
    });
  }
}
