async function fetchPreview(url, signal) {
  let lastError;
  for (const timeLimit of [4500, 6500, 7200]) {
    signal.throwIfAborted();
    const request = new AbortController();
    const abort = () => request.abort();
    const timer = setTimeout(abort, timeLimit);
    signal.addEventListener('abort', abort, {once: true});
    try {
      const response = await fetch(url, {signal: request.signal, credentials: 'omit'});
      if (!response.ok) throw new Error('Preview unavailable');
      return await response.arrayBuffer();
    } catch (error) {
      signal.throwIfAborted();
      lastError = error;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
    }
  }
  throw lastError;
}

export class StageAudio {
  constructor(muted) {
    this.muted = muted;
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

  async prepare(track, signal) {
    if (this.bufferedTrack === track.id) return;
    const data = await fetchPreview(track.preview, signal);
    const buffer = await this.context.decodeAudioData(data);
    if (signal.aborted) return;
    if (buffer.duration < track.duration - .12) throw new Error('Preview is incomplete');
    this.buffer = buffer;
    this.bufferedTrack = track.id;
  }

  play(track, offset, delay) {
    this.stop();
    const source = this.context.createBufferSource();
    const startAt = this.context.currentTime + delay;
    source.buffer = this.buffer;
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
