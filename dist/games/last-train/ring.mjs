import { keys, judgments } from './music.mjs?v=ring1';
import { ThornPreview } from './thorns.mjs?v=ring1';

const leadTime = 1.45;

function coordinates(lane, distance = .96) {
  const angle = lane * Math.PI / 4;
  return [50 + Math.sin(angle) * 50 * distance, 50 - Math.cos(angle) * 50 * distance];
}

function place(element, lane, distance) {
  const [x, y] = coordinates(lane, distance);
  element.style.left = `${x}%`;
  element.style.top = `${y}%`;
}

const clamp = value => Math.max(0, Math.min(1, value));

export function portraitMarkup(className = '') {
  return `<div class="thorn-portrait ${className}" aria-hidden="true">
    <canvas></canvas>
    <img src="./assets/nina-ring.webp" width="478" height="832" alt="" draggable="false">
    <canvas class="thorn-front"></canvas>
  </div>`;
}

export function bindThorns(stage) {
  const portrait = stage.querySelector('.thorn-portrait');
  return new ThornPreview(stage, portrait, portrait.querySelector('img'), portrait.querySelectorAll('canvas'));
}

export function ringMarkup() {
  return `<div class="radial-field" aria-label="八键环形判定盘">
    <div class="radial-shell" aria-hidden="true"></div>
    <div class="radial-guides" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="radial-line" aria-hidden="true"></div>
    <div class="radial-ambient" aria-hidden="true"></div>
    <div class="radial-notes" aria-hidden="true"></div>
    <div class="radial-pads">
      ${keys.map((key, lane) => {
        const [x, y] = coordinates(lane);
        return `<button type="button" class="radial-pad" data-lane="${lane}" style="left:${x}%;top:${y}%;--angle:${lane * 45}deg" aria-label="${key} 触点" aria-keyshortcuts="${key}"><span>${key}</span><i aria-hidden="true"></i></button>`;
      }).join('')}
    </div>
    <span class="radial-judgment" aria-hidden="true" hidden></span>
    <div class="stage-overlay" id="stage-overlay"></div>
  </div>`;
}

export class RadialPlayfield {
  constructor(element) {
    this.element = element;
    this.notesLayer = element.querySelector('.radial-notes');
    this.pads = [...element.querySelectorAll('.radial-pad')];
    this.feedback = element.querySelector('.radial-judgment');
    this.pulses = new Map();
    this.visuals = new Map();
    this.nextVisual = 0;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
  }

  pulse(lane) {
    const pad = this.pads[lane];
    this.pulses.get(pad)?.cancel();
    pad.dataset.hit = 'true';
    const animation = pad.querySelector('i').animate(
      this.motion.matches
        ? [{opacity: 1}, {opacity: 1}]
        : [
          {opacity: .8, transform: 'translate(-50%, -50%) scale(.58)'},
          {opacity: 1, transform: 'translate(-48%, -63%) scale(1)', offset: .22},
          {opacity: 0, transform: 'translate(-46%, -85%) scale(1.15)'},
        ],
      {duration: 380, fill: 'both', easing: 'ease-out'},
    );
    this.pulses.set(pad, animation);
    animation.onfinish = () => {
      if (this.pulses.get(pad) !== animation) return;
      animation.cancel();
      this.pulses.delete(pad);
      delete pad.dataset.hit;
    };
  }

  judge(judgment) {
    this.feedbackAnimation?.cancel();
    this.feedback.hidden = false;
    this.feedback.textContent = judgments[judgment].label;
    this.feedback.dataset.judgment = judgment;
    this.feedbackAnimation = this.feedback.animate(
      this.motion.matches
        ? [{opacity: 1}, {opacity: 1}]
        : [
          {opacity: 0, transform: 'translateY(6px) scale(.94)'},
          {opacity: 1, transform: 'translateY(0) scale(1)', offset: .18},
          {opacity: 1, transform: 'translateY(-1px) scale(1)', offset: .64},
          {opacity: 0, transform: 'translateY(-6px) scale(1)'},
        ],
      {duration: 510, fill: 'both', easing: 'ease-out'},
    );
    this.feedbackAnimation.onfinish = () => { this.feedback.hidden = true; };
  }

  clearFeedback() {
    for (const [pad, animation] of this.pulses) {
      animation.cancel();
      delete pad.dataset.hit;
    }
    this.pulses.clear();
    this.feedbackAnimation?.cancel();
    this.feedback.hidden = true;
  }

  addNote(note) {
    const element = document.createElement('div');
    element.className = 'radial-note' + (note.paired ? ' paired' : '');
    const isSlide = note.endLane !== undefined;
    let route;
    let laneDelta;
    if (isSlide) {
      element.classList.add('slide-marker');
      route = document.createElement('div');
      route.className = 'slide-route';
      laneDelta = (note.endLane - note.lane + 12) % 8 - 4;
      for (let i = 1; i <= 5; i += 1) {
        const arrow = document.createElement('i');
        const lane = note.lane + laneDelta * i / 5;
        place(arrow, lane, .87);
        arrow.style.rotate = `${lane * 45 + (laneDelta < 0 ? 180 : 0)}deg`;
        route.append(arrow);
      }
      this.notesLayer.append(route);
    }
    this.notesLayer.append(element);
    this.visuals.set(note, {element, route, laneDelta});
  }

  draw(notes, time) {
    while (this.nextVisual < notes.length && notes[this.nextVisual].time <= time + leadTime) {
      const note = notes[this.nextVisual++];
      if (!note.judgment) this.addNote(note);
    }
    for (const [note, view] of this.visuals) {
      if (note.judgment) {
        view.element.remove();
        view.route?.remove();
        this.visuals.delete(note);
        continue;
      }
      if (view.route) {
        view.route.hidden = !note.started && note.time - time > .48;
        view.route.classList.toggle('active', Boolean(note.started));
      }
      if (note.started) {
        const progress = clamp((time - note.time) / (note.endTime - note.time));
        place(view.element, note.lane + view.laneDelta * progress, .96);
      } else {
        const distance = .08 + .88 * clamp(1 - (note.time - time) / leadTime);
        place(view.element, note.lane, distance);
      }
    }
  }
}
