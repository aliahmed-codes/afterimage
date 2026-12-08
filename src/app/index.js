import "@fontsource/anton/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/800.css";
import Motion from "./Motion";
import Hero from "./scenes/Hero";
import Drift from "./scenes/Drift";
import Arrival from "./scenes/Arrival";
import Frames from "./scenes/Frames";
import Write from "./scenes/Write";

const SCENES = { hero: Hero, drift: Drift, arrival: Arrival, frames: Frames, write: Write };

class App {
  constructor() {
    this.canvas = document.getElementById("stage");
    this.ctx = this.canvas.getContext("2d");
    this.bar = document.querySelector("[data-bar]");
    this.label = document.querySelector("[data-label]");
    this.scenes = [...document.querySelectorAll("[data-scene]")].map((element) => {
      const Type = SCENES[element.dataset.scene];
      return new Type(element);
    });

    this.scroll = window.scrollY;
    this.spring = { v: 0 };
    this.speed = 0;
    this.time = 0;
    this.last = performance.now();

    window.addEventListener("resize", () => this.queue());
    this.resize();
    document.documentElement.classList.add("is-ready");
    requestAnimationFrame((now) => this.tick(now));
  }

  queue() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.resize(), 150);
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.width = Math.round(window.innerWidth * this.dpr);
    this.height = Math.round(window.innerHeight * this.dpr);
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    const view = { width: this.width, height: this.height, dpr: this.dpr };

    this.scenes.forEach((scene) => {
      scene.measure();
      scene.build(view);
    });
  }

  tick(now) {
    const dt = Math.min((now - this.last) / 1000, 1 / 20);
    this.last = now;
    this.time = now / 1000;

    this.scroll = Motion.spring(this.scroll, window.scrollY, this.spring, 0.2, dt);
    this.speed = Motion.damp(this.speed, Motion.clamp(this.spring.v / window.innerHeight, -2, 2), dt, 8);

    this.ctx.clearRect(0, 0, this.width, this.height);

    const view = window.innerHeight;
    let current = null;

    this.scenes.forEach((scene) => {
      scene.place(this.scroll, view);
      scene.offset *= this.dpr;

      if (!(scene.offset > -this.height && scene.offset < this.height)) {
        scene.visible = false;
        return;
      }

      scene.visible = true;
      if (!current && scene.offset > -this.height / 2) current = scene;

      scene.draw(this.ctx, {
        width: this.width,
        height: this.height,
        time: this.time,
        speed: this.speed,
        dt,
      });
    });

    this.hud(current);
    requestAnimationFrame((time) => this.tick(time));
  }

  hud(scene) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.bar.style.transform = `scaleX(${Motion.clamp(this.scroll / Math.max(1, max))})`;

    if (scene && this.shown !== scene) {
      this.shown = scene;
      this.label.textContent = scene.element.dataset.label;
    }
  }
}

document.fonts.load("100px Anton").finally(() => new App());
