// Positions along the alpha contour of the cropped official standing illustration.
const silhouette = [
  [.066, .356, .684], [.106, .299, .728], [.147, .268, .753],
  [.186, .251, .770], [.231, .243, .780], [.281, .245, .776],
  [.331, .276, .715], [.377, .318, .730], [.439, .287, .801],
  [.493, .201, .856], [.560, .203, .856], [.625, .186, .862],
  [.697, .178, .856], [.772, .169, .862],
];

const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

function contourAt(y, side) {
  const edge = side < 0 ? 1 : 2;
  const end = silhouette.findIndex(([height]) => height >= y);
  if (end < 0) return silhouette.at(-1)[edge];
  if (end === 0) return silhouette[0][edge];
  const a = silhouette[end - 1];
  const b = silhouette[end];
  return a[edge] + (b[edge] - a[edge]) * (y - a[0]) / (b[0] - a[0]);
}

function makeStrokes(count, front, seed) {
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  return Array.from({ length: count }, (_, index) => ({
    side: index % 2 === 0 ? -1 : 1,
    anchor: .072 + random() * .54,
    spread: front ? .012 + random() * .09 : .035 + random() * .24,
    length: .095 + random() * (front ? .26 : .38),
    lean: -.105 + random() * .21,
    down: random() < .33 ? 1 : -1,
    width: .46 + random() * (front ? 2.1 : 3.1),
    delay: .02 + random() * .19,
    swipe: .55 + random() * .8,
    brightness: .48 + random() * .5,
    phase: random() * Math.PI * 2,
  }));
}

function taper(context, x, y, dx, dy, width) {
  const length = Math.hypot(dx, dy);
  if (length < 1) return;
  const ux = -dy / length * width;
  const uy = dx / length * width;
  context.beginPath();
  context.moveTo(x + ux * .24, y + uy * .24);
  context.lineTo(x + dx * .26 + ux * .52, y + dy * .26 + uy * .52);
  context.lineTo(x + dx, y + dy);
  context.lineTo(x + dx * .39 - ux * .40, y + dy * .39 - uy * .40);
  context.lineTo(x - ux * .34, y - uy * .34);
  context.closePath();
  context.fill();
}

function pose(progress, distance) {
  const amount = ease(progress / .33) * (1 - ease((progress - .52) / .48));
  return { x: distance * amount, y: distance * -.29 * amount };
}

export class ThornPreview {
  constructor(stage, portrait, image, canvases) {
    this.stage = stage;
    this.portrait = portrait;
    this.image = image;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.layers = [
      { canvas: canvases[0], strokes: makeStrokes(36, false, 173), front: false },
      { canvas: canvases[1], strokes: makeStrokes(24, true, 910), front: true },
    ].map(layer => ({ ...layer, context: layer.canvas.getContext('2d') }));

    this.resize = new ResizeObserver(() => this.measure());
    this.resize.observe(portrait);
    this.resize.observe(image);
    this.onMotionChange = () => this.clear();
    this.motion.addEventListener('change', this.onMotionChange);
    this.measure();
  }

  dispose() {
    this.clear();
    this.resize.disconnect();
    this.motion.removeEventListener('change', this.onMotionChange);
  }

  measure() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const { clientWidth: width, clientHeight: height } = this.portrait;
    this.width = width;
    this.height = height;
    this.picture = {
      x: this.image.offsetLeft - this.image.offsetWidth / 2,
      y: this.image.offsetTop,
      width: this.image.offsetWidth,
      height: this.image.offsetHeight,
    };
    for (const { canvas, context } of this.layers) {
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      context.setTransform(scale, 0, 0, scale, 0, 0);
    }
    if (this.stage.dataset.thorns !== 'off') this.paint(this.progress);
  }

  play(kind) {
    this.clear();
    this.measure();
    this.duration = kind === 'story' ? 1050 : 800;
    this.distance = Math.min(this.width * .042, kind === 'story' ? 19 : 15);
    this.progress = 0;

    if (this.motion.matches) {
      this.stage.dataset.thorns = 'static';
      this.paint(.39);
      this.timer = setTimeout(() => this.clear(), this.duration);
      return;
    }

    this.stage.dataset.thorns = 'active';
    const began = performance.now();
    const tick = now => {
      if (now - began >= this.duration) {
        this.clear();
        return;
      }
      this.paint(clamp((now - began) / this.duration));
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  paint(progress) {
    this.progress = progress;
    const still = this.motion.matches;
    const current = pose(progress, still ? 0 : this.distance);
    const previous = pose(Math.max(0, progress - .13), still ? 0 : this.distance);
    const lagX = current.x - previous.x;
    const lagY = current.y - previous.y;
    const { width, height } = this;
    const picture = this.picture;
    const lineScale = Math.max(.56, Math.min(1.08, width / 460));

    this.image.style.setProperty('--portrait-x', `${current.x}px`);
    this.image.style.setProperty('--portrait-y', `${current.y}px`);

    for (const { context, strokes, front } of this.layers) {
      context.clearRect(0, 0, width, height);
      for (const stroke of strokes) {
        const start = ease((progress - stroke.delay) / .18);
        const end = 1 - ease((progress - (.49 + stroke.delay * .7)) / .33);
        const energy = start * end;
        if (energy < .015) continue;

        const drift = still ? 0 : Math.sin(stroke.phase + progress * 12) * 2.1 * lineScale;
        const outside = contourAt(stroke.anchor, stroke.side) + stroke.side * stroke.spread;
        const x = picture.x + current.x + outside * picture.width + drift;
        const y = picture.y + current.y + stroke.anchor * picture.height + stroke.down * progress * 24 * lineScale;
        const dy = stroke.down * stroke.length * picture.height * (.58 + energy * .42) - lagY * 3 * stroke.swipe;
        const dx = dy * stroke.lean - lagX * 4.4 * stroke.swipe;
        const thickness = stroke.width * lineScale * (.64 + energy * .36);
        const alpha = energy * stroke.brightness;

        context.fillStyle = `rgba(24, 5, 15, ${alpha * .88})`;
        taper(context, x + lineScale * 1.6, y, dx, dy, thickness * 2.2);
        context.fillStyle = `rgba(${front ? '247, 26, 54' : '207, 18, 44'}, ${alpha * (front ? .88 : .61)})`;
        taper(context, x, y, dx, dy, thickness);
      }
    }
  }

  clear() {
    cancelAnimationFrame(this.frame);
    clearTimeout(this.timer);
    this.stage.dataset.thorns = 'off';
    this.image.style.removeProperty('--portrait-x');
    this.image.style.removeProperty('--portrait-y');
    for (const { context } of this.layers) context.clearRect(0, 0, this.width, this.height);
  }
}

export function reachedMilestone(before, after) {
  return after > before && after % 50 === 0;
}
