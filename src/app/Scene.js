import Motion from "./Motion";

export default class Scene {
  constructor(element) {
    this.element = element;
    this.top = 0;
    this.length = 1;
    this.progress = 0;
    this.offset = 0;
    this.visible = false;
  }

  measure() {
    this.top = this.element.offsetTop;
    this.length = this.element.offsetHeight;
  }

  place(scroll, view) {
    const end = this.top + this.length - view;
    const span = Math.max(1, end - this.top);

    this.progress = Motion.clamp((scroll - this.top) / span);
    this.offset = Math.max(0, this.top - scroll) + Math.min(0, end - scroll);
    this.visible = this.offset > -view && this.offset < view;
  }

  build() {}

  draw() {}
}
