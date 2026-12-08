export default class Motion {
  static clamp(value, min = 0, max = 1) {
    return Math.min(max, Math.max(min, value));
  }

  static lerp(from, to, t) {
    return from + (to - from) * t;
  }

  static smooth(edge0, edge1, value) {
    const t = Motion.clamp((value - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  static out(t) {
    return 1 - Math.pow(1 - Motion.clamp(t), 3);
  }

  static damp(current, target, dt, rate) {
    return current + (target - current) * (1 - Math.exp(-rate * dt));
  }

  static spring(current, target, state, smoothTime, dt) {
    const omega = 2 / smoothTime;
    const x = omega * dt;
    const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const change = current - target;
    const temp = (state.v + omega * change) * dt;

    state.v = (state.v - omega * temp) * decay;
    return target + (change + temp) * decay;
  }

  static random(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
}
