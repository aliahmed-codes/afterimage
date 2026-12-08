import Scene from "../Scene";
import Sprite from "../Sprite";
import Motion from "../Motion";

const COPIES = 14;

export default class Hero extends Scene {
  build({ width, height, dpr }) {
    const options = { line: 1.4 * dpr };
    const wide = width * 0.82;

    this.first = Sprite.fit("AFTER", wide, height * 0.33, options);
    this.second = Sprite.fit("IMAGE", wide, height * 0.33, options);
    this.reveal = 0;
  }

  draw(ctx, { width, height, time, speed, dt }) {
    this.reveal = Math.min(1, this.reveal + dt * 0.55);

    const shift = this.offset * -0.5;
    const centre = height * 0.5 - shift;
    const gap = this.first.height * 0.5;
    const spread = height * 0.17 + Math.abs(speed) * height * 0.05;
    const phase = (time * 0.9) % 1;
    const arrive = Motion.out(this.reveal);

    [
      [this.first, centre - gap, -1],
      [this.second, centre + gap, 1],
    ].forEach(([sprite, y, direction]) => {
      for (let i = COPIES - 1; i >= 0; i--) {
        const age = (i + phase) / COPIES;

        sprite.draw(ctx, width / 2, y + direction * age * spread * arrive, {
          alpha: Math.pow(1 - age, 1.7) * 0.75,
          wave: age * (8 + Math.abs(speed) * 26),
          phase: time * 2.4 - age * 5,
          scale: 1 + age * 0.03,
        });
      }

      sprite.draw(ctx, width / 2, y + direction * (1 - arrive) * height * 0.3, {
        solid: true,
        alpha: Motion.smooth(0, 0.7, this.reveal),
        wave: Math.abs(speed) * 14 + (1 - arrive) * 30,
        phase: time * 3,
      });
    });
  }
}
