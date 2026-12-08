const FAMILY = "Anton";
const SLICE = 4;

export default class Sprite {
  constructor(text, size, { color = "#efece4", line = 2 } = {}) {
    const probe = document.createElement("canvas").getContext("2d");
    probe.font = `${size}px ${FAMILY}`;
    const metrics = probe.measureText(text);
    const ascent = metrics.actualBoundingBoxAscent;
    const descent = metrics.actualBoundingBoxDescent;
    const pad = Math.ceil(line * 3);

    this.text = text;
    this.width = Math.ceil(metrics.width) + pad * 2;
    this.height = Math.ceil(ascent + descent) + pad * 2;

    this.solid = this.render(size, pad, ascent, (ctx, x, y) => {
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    });
    this.outline = this.render(size, pad, ascent, (ctx, x, y) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = line;
      ctx.lineJoin = "round";
      ctx.strokeText(text, x, y);
    });
  }

  static fit(text, width, maxHeight, options) {
    const probe = document.createElement("canvas").getContext("2d");
    probe.font = `100px ${FAMILY}`;
    const measured = probe.measureText(text).width || 1;
    const size = Math.min((width / measured) * 100, maxHeight);

    return new Sprite(text, Math.max(8, size), options);
  }

  render(size, pad, ascent, paint) {
    const canvas = document.createElement("canvas");
    canvas.width = this.width;
    canvas.height = this.height;
    const ctx = canvas.getContext("2d");
    ctx.font = `${size}px ${FAMILY}`;
    ctx.textBaseline = "alphabetic";
    paint(ctx, pad, pad + ascent);
    return canvas;
  }

  draw(ctx, x, y, { solid = false, alpha = 1, scale = 1, angle = 0, wave = 0, phase = 0 } = {}) {
    if (alpha < 0.01) return;

    const image = solid ? this.solid : this.outline;
    const { width, height } = this;

    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    if (scale !== 1) ctx.scale(scale, scale);

    if (wave < 0.6) {
      ctx.drawImage(image, -width / 2, -height / 2);
    } else {
      for (let top = 0; top < height; top += SLICE) {
        const slice = Math.min(SLICE, height - top);
        const shift = Math.sin((top / height) * 7 + phase) * wave;
        ctx.drawImage(image, 0, top, width, slice, -width / 2 + shift, -height / 2 + top, width, solid ? slice + 1.4 : slice + 0.5);
      }
    }

    ctx.restore();
  }
}
