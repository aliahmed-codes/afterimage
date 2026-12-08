import Scene from "../Scene";
import Sprite from "../Sprite";
import Motion from "../Motion";

const COPIES = 22;
const GAP = 3;
const LIMIT = 10;

export default class Write extends Scene {
  constructor(element) {
    super(element);

    this.input = element.querySelector("input");
    this.word = this.input.value;
    this.history = [];
    this.pointer = { x: 0.5, y: 0.5, seen: -10 };
    this.view = null;

    this.input.addEventListener("input", () => this.set(this.input.value));

    window.addEventListener("pointermove", (event) => {
      this.pointer.x = event.clientX / window.innerWidth;
      this.pointer.y = event.clientY / window.innerHeight;
      this.pointer.seen = performance.now() / 1000;
    });

    window.addEventListener("keydown", (event) => {
      if (!this.visible || event.target === this.input) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "Backspace") this.set(this.word.slice(0, -1));
      else if (/^[a-z0-9!?&.]$/i.test(event.key)) this.set(this.word + event.key);
    });
  }

  set(value) {
    this.word = value.toUpperCase().slice(0, LIMIT);
    this.input.value = this.word;
    this.render();
  }

  build(view) {
    this.view = view;
    this.head = { x: view.width / 2, y: view.height / 2 };
    this.velocity = { x: { v: 0 }, y: { v: 0 } };
    this.history = [];
    this.render();
  }

  render() {
    if (!this.view) return;

    const { width, height, dpr } = this.view;
    this.sprite = Sprite.fit(this.word.trim() || "TYPE", width * 0.55, height * 0.3, { line: 1.4 * dpr });
  }

  draw(ctx, { width, height, time, dt }) {
    const idle = time - this.pointer.seen > 2.5;
    const goal = idle
      ? { x: width * (0.5 + Math.sin(time * 0.9) * 0.2), y: height * (0.48 + Math.sin(time * 1.8) * 0.17) }
      : { x: width * this.pointer.x, y: height * this.pointer.y };

    this.head.x = Motion.spring(this.head.x, goal.x, this.velocity.x, 0.22, dt);
    this.head.y = Motion.spring(this.head.y, goal.y, this.velocity.y, 0.22, dt);

    const lean = Motion.clamp(this.velocity.x.v / (width * 4), -0.25, 0.25);
    const rush = Math.hypot(this.velocity.x.v, this.velocity.y.v) / height;

    this.history.unshift({ x: this.head.x, y: this.head.y, angle: lean });
    this.history.length = Math.min(this.history.length, COPIES * GAP + 1);

    for (let i = COPIES; i >= 1; i--) {
      const point = this.history[i * GAP];
      if (!point) continue;

      const age = i / COPIES;

      this.sprite.draw(ctx, point.x, point.y + this.offset, {
        angle: point.angle,
        alpha: Math.pow(1 - age, 1.3) * 0.8 + 0.03,
        wave: age * (5 + rush * 14),
        phase: time * 3 - i * 0.35,
      });
    }

    this.sprite.draw(ctx, this.head.x, this.head.y + this.offset, {
      solid: true,
      angle: lean,
      wave: Math.min(18, rush * 9),
      phase: time * 3,
    });
  }
}
