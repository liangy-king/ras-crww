const rate = 32000;
const tau = Math.PI * 2;
const roots = [40, 43, 38, 45];
const minor = [0, 3, 5, 7, 10, 12];
const frequency = midi => 440 * 2 ** ((midi - 69) / 12);

function renderTrack(context, track) {
  const buffer = context.createBuffer(2, Math.ceil(track.duration * rate), rate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);
  let seed = 73129;
  const noise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };

  function mix(time, duration, volume, pan, sample) {
    const start = Math.floor(time * rate);
    const length = Math.min(Math.floor(duration * rate), left.length - start);
    const l = volume * Math.sqrt((1 - pan) / 2);
    const r = volume * Math.sqrt((1 + pan) / 2);
    for (let i = 0; i < length; i += 1) {
      const value = sample(i / rate);
      left[start + i] += value * l;
      right[start + i] += value * r;
    }
  }

  function drum(type, time, amount) {
    let last = 0;
    if (type === 'kick') {
      mix(time, 0.25, amount, 0, t => {
        const pitch = 49 * t + 3.9 * (1 - Math.exp(-t * 33));
        return Math.sin(tau * pitch) * Math.exp(-t * 16) + noise() * 0.14 * Math.exp(-t * 130);
      });
    } else if (type === 'snare') {
      mix(time, 0.26, amount, -0.1, t => {
        const sample = noise();
        const high = sample - last * 0.7;
        last = sample;
        return high * Math.exp(-t * 21) * 0.68 + Math.sin(tau * 171 * t) * Math.exp(-t * 33) * 0.32;
      });
    } else {
      const crash = type === 'crash';
      mix(time, crash ? 0.66 : 0.085, amount, 0.38, t => {
        const sample = noise();
        const high = sample - last;
        last = sample;
        return high * Math.exp(-t * (crash ? 6 : 65));
      });
    }
  }

  function pluck(time, midi, duration, volume, pan, timbre) {
    const pitch = frequency(midi);
    const angular = pitch * tau;
    mix(time, duration, volume, pan, t => {
      const attack = Math.min(1, t / 0.005);
      const release = Math.min(1, (duration - t) / 0.035);
      const envelope = attack * release * Math.exp(-t * (timbre === 'drive' ? 2.1 : 4));
      const phase = angular * t;
      const fundamental = Math.sin(phase);
      const harmonics = Math.sin(phase * 2.003) * 0.45 + Math.sin(phase * 3) * 0.23;
      const tone = fundamental + harmonics;
      const driven = tone * 2.3 / (1 + Math.abs(tone * 2.3));
      return (timbre === 'drive' ? driven : tone * 0.68) * envelope;
    });
  }

  const live = track.id === 'live';
  track.bars.forEach((code, bar) => {
    const start = bar * 4 * track.beat;
    const root = roots[Math.floor(bar / (live ? 2 : 1)) % roots.length];
    const sparse = code === '_' || code === 'i' || code === 'j';
    const final = bar === track.bars.length - 1;
    if (bar % 8 === (live ? 2 : 1) || final) drum('crash', start, 0.16);
    const keyboardTone = root + (bar % 4 === 1 || bar % 4 === 2 ? 28 : 27);
    pluck(start + 0.02, keyboardTone, track.beat * 2.8, sparse ? 0.11 : 0.068, 0.58, 'clean');
    if (!final) pluck(start + track.beat * 2, root + 31, track.beat * 1.8, 0.059, 0.51, 'clean');

    for (let eighth = 0; eighth < (final ? 1 : 8); eighth += 1) {
      const time = start + eighth * track.beat / 2;
      drum('hat', time, sparse ? 0.065 : eighth % 2 === 0 ? 0.125 : 0.077);
      if (eighth === 0 || eighth === 4 || (!sparse && eighth === 3)) drum('kick', time, 0.59);
      if (eighth === 2 || eighth === 6) drum('snare', time, sparse ? 0.22 : 0.39);

      if (eighth % 2 === 0 || (!sparse && (eighth === 3 || eighth === 7))) {
        const length = final ? 1.55 : track.beat * (sparse ? 0.92 : 0.49);
        const bassNote = root - 12 + (eighth === 7 ? 7 : 0);
        pluck(time, bassNote, length, 0.34, 0, 'clean');
      }

      if ((sparse && eighth === 0) || (!sparse && [0, 2, 3, 4, 6, 7].includes(eighth))) {
        const length = final ? 1.7 : track.beat * (sparse ? 3.8 : eighth === 0 ? 0.92 : 0.48);
        const tone = sparse ? 'clean' : 'drive';
        pluck(time, root + 12, length, 0.2, -0.65, tone);
        pluck(time + 0.008, root + 19, length, 0.16, 0.64, tone);
      }
    }
  });

  let lastLead = -1;
  for (const { lane, time } of track.notes) {
    if (time === lastLead) continue;
    lastLead = time;
    const pitch = 64 + minor[lane] + (live && time > track.duration * 0.66 ? 12 : 0);
    pluck(time, pitch, track.beat * 0.66, 0.17, 0.26, 'clean');
    pluck(time + track.beat * 0.75, pitch, track.beat * 0.49, 0.032, -0.48, 'clean');
  }

  for (let i = 0; i < left.length; i += 1) {
    left[i] = Math.tanh(left[i] * 1.02) * 0.9;
    right[i] = Math.tanh(right[i] * 1.02) * 0.9;
  }
  return buffer;
}

export class StageAudio {
  constructor(muted) {
    this.muted = muted;
    this.buffers = new Map();
  }

  async unlock() {
    if (!this.context) {
      const Context = window.AudioContext ?? window.webkitAudioContext;
      if (!Context) throw new Error('AudioContext unavailable');
      this.context = new Context();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.context.destination);
    }
    await this.context.resume();
  }

  prepare(track) {
    if (!this.buffers.has(track.id)) this.buffers.set(track.id, renderTrack(this.context, track));
  }

  play(track, offset, delay) {
    this.stop();
    const source = this.context.createBufferSource();
    const startAt = this.context.currentTime + delay;
    source.buffer = this.buffers.get(track.id);
    source.connect(this.master);
    source.start(startAt, offset);
    this.source = source;
    return startAt;
  }

  time() {
    const current = this.context.currentTime;
    const output = this.context.getOutputTimestamp?.();
    if (!output?.performanceTime) return current;
    const aligned = output.contextTime + (performance.now() - output.performanceTime) / 1000;
    return Math.max(0, Math.min(current, Math.max(current - 0.25, aligned)));
  }

  stop() {
    if (!this.source) return;
    this.source.stop();
    this.source.disconnect();
    this.source = null;
  }

  setMuted(muted) {
    this.muted = muted;
    this.master?.gain.setTargetAtTime(muted ? 0 : 1, this.context.currentTime, 0.012);
  }
}
