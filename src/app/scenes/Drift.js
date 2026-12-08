import Scene from "../Scene";
import Sprite from "../Sprite";
import Motion from "../Motion";

const COPIES = 18;

export default class Drift extends Scene {
  build({ width, height, dpr }) {
    const options = { line: 1.4 * dpr };
    const size = Math.min(height * 0.27, width * 0.3);

    this.words = [
      { sprite: new Sprite("NOTHING", size, options), from: 1, to: 0, row: 0.3, bend: 0.07, lag: 0 },
      { sprite: new Sprite("LEAVES", size, options), from: 0, to: 1, row: 0.71, bend: -0.07, lag: 0.04 },
    ];
  }

  path(word, t, width, height) {
    const reach = word.sprite.width * 0.55;
    const from = word.from ? width + reach : -reach;
    const to = word.to ? width + reach : -reach;
    const x = Motion.lerp(from, to, t);
    const y = height * word.row + Math.sin(t * Math.PI * 2) * height * word.bend;
    const angle = Math.cos(t * Math.PI * 2) * word.bend * 0.7;

    return { x, y, angle };
  }

  draw(ctx, { width, height, time, speed }) {
    const stretch = 0.011 + Math.abs(speed) * 0.016;

    this.words.forEach((word) => {
      const head = Motion.clamp(this.progress * 1.08 - word.lag);

      for (let i = COPIES; i >= 1; i--) {
        const t = head - i * stretch;
        if (t < 0) continue;

        const age = i / COPIES;
        const point = this.path(word, t, width, height);

        word.sprite.draw(ctx, point.x, point.y + this.offset, {
          angle: point.angle,
          alpha: Math.pow(1 - age, 1.4) * 0.85 + 0.04,
          wave: age * (6 + Math.abs(speed) * 30),
          phase: time * 3 - i * 0.4,
        });
      }

      const point = this.path(word, head, width, height);

      word.sprite.draw(ctx, point.x, point.y + this.offset, {
        solid: true,
        angle: point.angle,
        wave: Math.abs(speed) * 18,
        phase: time * 3,
      });
    });
  }
}
