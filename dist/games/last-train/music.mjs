export const keys = ['W', 'E', 'D', 'C', 'X', 'Z', 'A', 'Q'];

const patterns = {
  a: '0 - 2 - 4 - 6 -',
  b: '7 - 5 - 3 - 1 -',
  c: '4 - 3 - 2 - 1 -',
  d: '0 - 6 - 5 - 7 1',
  e: '04 - 2 - 6 - 3 -',
  f: '0 - 2 3 5 - 7 6',
  g: '1 2 4 - 7 5 3 -',
  h: '15 - 3 2 06 - 1 -',
  j: '04 - 2 1 37 - 6 3',
  k: '05 1 3 4 16 3 2 -',
  l: '37 2 4 1 04 2 5 -',
  m: '0>2 - - - - - 4 -',
  n: '6>4 - - - - - 17 -',
  p: '3>5 - - - - - 04 -',
};

function makeTrack(config, sequence) {
  const duration = 30;
  const beat = 60 / config.tempo;
  const notes = [];
  const bars = sequence.replaceAll(' ', '').split('');

  bars.forEach((code, bar) => {
    patterns[code].split(' ').forEach((token, step) => {
      const time = config.firstBeat + (bar * 4 + step / 2) * beat;
      if (token === '-' || time >= duration - .65) return;
      if (token.includes('>')) {
        const [lane, endLane] = token.split('>').map(Number);
        const endTime = time + beat * 2;
        if (endTime < duration - .3) notes.push({ time, lane, endTime, endLane });
        return;
      }
      for (const lane of token) notes.push({ time, lane: Number(lane), paired: token.length > 1 });
    });
  });

  return { ...config, bpm: Math.round(config.tempo), duration, notes };
}

export const tracks = {
  box: makeTrack(
    { id: "box", title: "空の箱", english: "VOID", episode: "01",
      mix: "川崎站前演出版", difficulty: "入门", tempo: 98.725, firstBeat: 1.483, still: "episode-01",
      video: "pA-pzhQQFBA", preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/1c/c7/2d/1cc72d41-c3d0-cbb1-7c51-de972005af7c/mzaf_17919563812893782215.plus.aac.p.m4a", page: "https://music.apple.com/jp/album/1801648369?i=1801648848" },
    'abac mbcb denb aa',
  ),
  nameless: makeTrack(
    { id: "nameless", title: "名もなき何もかも", english: "NAMELESS NAME", episode: "07",
      mix: "无刺有刺单曲原版", difficulty: "标准", tempo: 187.025, firstBeat: 1.4659, still: "episode-07",
      video: "WrWga0k-fzE", preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/75/9a/0b/759a0b5a-87c0-2356-5ddf-2eab44f2885e/mzaf_9821844844153557601.plus.aac.p.m4a", page: "https://music.apple.com/jp/album/1688539265?i=1688539274" },
    'abcm bdec efgh canb efpd cab',
  ),
  catharsis: makeTrack(
    { id: "catharsis", title: "空白とカタルシス", english: "EMPTINESS AND CATHARSIS", episode: "11",
      mix: "BAYCAMP 演出版", difficulty: "进阶", tempo: 186, firstBeat: 1.8529, still: "band-room",
      video: "tr8psNtqYxg", preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ff/08/3a/ff083a60-b76b-bdab-61d1-e86830f370ce/mzaf_9565002006369742750.plus.aac.p.m4a", page: "https://music.apple.com/jp/album/1801648369?i=1801650369" },
    'adcb egmf ghjk lbnk gkhl jpl',
  ),
  fate: makeTrack(
    { id: "fate", title: "運命の華", english: "I’M HERE", episode: "13",
      mix: "CLUB CITTA’ 演出版", difficulty: "进阶", tempo: 190.025, firstBeat: 1.7663, still: "episode-13",
      video: "QwdXJv_gMQM", preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/2f/41/b1/2f41b1d3-d553-f79c-4406-5ed731d8b20b/mzaf_16405696218066927867.plus.aac.p.m4a", page: "https://music.apple.com/jp/album/1801648369?i=1801650666" },
    'bcad fhgm jkhl fbnc hklg jpl',
  ),
};

export const judgments = {
  perfect: { label: 'Perfect', weight: 100 },
  good: { label: 'Good', weight: 70 },
  okay: { label: 'OK', weight: 40 },
  miss: { label: 'Miss', weight: 0 },
};

const hitWindow = 0.12;
const epsilon = 1e-9;

export function classify(offset) {
  const distance = Math.abs(offset);
  if (distance <= 0.045 + epsilon) return 'perfect';
  if (distance <= 0.09 + epsilon) return 'good';
  if (distance <= hitWindow + epsilon) return 'okay';
  return 'miss';
}

export class Performance {
  constructor(track, onJudgment = () => {}) {
    this.notes = track.notes.map(note => ({ ...note, judgment: null }));
    this.lanes = keys.map((key, lane) => this.notes.filter(note => note.lane === lane));
    this.combo = 0;
    this.maxCombo = 0;
    this.onJudgment = onJudgment;
    this.counts = { perfect: 0, good: 0, okay: 0, miss: 0 };
  }

  apply(note, judgment, lane = note.lane) {
    note.judgment = judgment;
    this.counts[judgment] += 1;
    const previousCombo = this.combo;
    this.combo = judgment === 'miss' ? 0 : this.combo + 1;
    this.maxCombo = Math.max(this.combo, this.maxCombo);
    this.onJudgment(judgment, lane, previousCombo);
  }

  advance(time) {
    for (const note of this.notes) {
      if (note.time > time) break;
      const deadline = note.started ? note.endTime : note.time;
      if (!note.judgment && time - deadline > hitWindow + epsilon) this.apply(note, 'miss');
    }
  }

  completeSlide(lane, time, dueOnly = false) {
    const slide = this.notes.find(note =>
      note.started && !note.judgment && note.endLane === lane &&
      (!dueOnly || time >= note.endTime) && Math.abs(time - note.endTime) <= hitWindow + epsilon,
    );
    if (!slide) return false;
    const finish = classify(time - slide.endTime);
    const judgment = judgments[slide.started].weight < judgments[finish].weight ? slide.started : finish;
    this.apply(slide, judgment, lane);
    return true;
  }

  hit(lane, time) {
    this.advance(time);
    if (this.completeSlide(lane, time)) return 'complete';
    let closest;
    let distance = Infinity;
    for (const note of this.lanes[lane]) {
      if (note.judgment || note.started || time - note.time > hitWindow + epsilon) continue;
      if (note.time - time > hitWindow + epsilon) break;
      const offset = Math.abs(note.time - time);
      if (offset >= distance) break;
      distance = offset;
      closest = note;
    }
    if (!closest) return 'empty';
    const judgment = classify(distance);
    if (closest.endLane !== undefined) {
      closest.started = judgment;
      return 'slide';
    }
    this.apply(closest, judgment);
    return 'complete';
  }

  accuracy(noteCount = this.notes.length) {
    const weighted = Object.entries(this.counts).reduce((total, [judgment, count]) => {
      return total + judgments[judgment].weight * count;
    }, 0);
    return weighted / noteCount;
  }

  result() {
    return { accuracy: this.accuracy(), maxCombo: this.maxCombo, counts: { ...this.counts } };
  }
}

export function bestRecord(previous, result) {
  return {
    accuracy: Math.max(previous?.accuracy ?? 0, result.accuracy),
    maxCombo: Math.max(previous?.maxCombo ?? 0, result.maxCombo),
  };
}
