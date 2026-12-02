export const keys = ['S', 'D', 'F', 'J', 'K', 'L'];

const warmupPatterns = {
  a: '0 - 2 - 3 - 5 -',
  b: '1 - 3 - 4 - 2 -',
  c: '5 - 3 - 2 - 0 -',
  d: '4 - 2 - 1 - - -',
  e: '0 - 1 2 3 - 4 -',
  f: '5 - 4 3 2 - 1 -',
  g: '0 - 24 - 1 - 35 -',
  h: '05 - - - 2 - - -',
};

const livePatterns = {
  a: '0 - 2 1 3 - 5 -',
  b: '1 - 4 - 3 2 0 -',
  c: '2 - 3 4 1 - 5 4',
  d: '04 - 2 - 15 - 3 -',
  e: '0 1 2 - 3 4 5 -',
  f: '5 4 3 - 2 1 0 -',
  g: '03 - 2 1 25 - 4 3',
  h: '14 - 3 2 05 - 1 -',
  i: '0 - - 2 3 - 4 -',
  j: '5 - 4 - 2 - - -',
  k: '02 1 3 4 15 3 2 -',
  l: '35 2 4 1 04 2 5 -',
  m: '05 - 2 - 14 - 35 -',
  n: '05 - - - - - - -',
};

function makeTrack(config, patterns, sections) {
  const notes = [];
  const bars = sections.join('').split('');
  const beat = 60 / config.bpm;

  bars.forEach((code, bar) => {
    if (code === '_') return;
    patterns[code].split(' ').forEach((chord, step) => {
      if (chord === '-') return;
      for (const lane of chord) {
        notes.push({ lane: Number(lane), time: (bar * 4 + step / 2) * beat });
      }
    });
  });

  return { ...config, bars, beat, notes, duration: bars.length * 4 * beat };
}

export const tracks = {
  warmup: makeTrack(
    { id: 'warmup', title: '试音之后', english: 'AFTER SOUNDCHECK', bpm: 112, difficulty: '入门', description: '用清晰的四拍找准落点，再试几个双键。' },
    warmupPatterns, ['_', 'abcd', 'abdc', 'efeg', 'fbga', 'gfeh'],
  ),
  live: makeTrack(
    { id: 'live', title: '末班车之前', english: 'LAST TRAIN LIVE', bpm: 144, difficulty: '进阶', description: '副歌加快换手，用双键打出最后八小节。' },
    livePatterns, ['__', 'ababcdcd', 'efghefgh', 'ijabcdij', 'ekflekfl', 'ghklghmn'],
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
    this.next = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.onJudgment = onJudgment;
    this.counts = { perfect: 0, good: 0, okay: 0, miss: 0 };
  }

  apply(note, judgment) {
    note.judgment = judgment;
    this.counts[judgment] += 1;
    this.combo = judgment === 'miss' ? 0 : this.combo + 1;
    this.maxCombo = Math.max(this.combo, this.maxCombo);
    this.onJudgment(judgment, note.lane);
  }

  advance(time) {
    while (this.next < this.notes.length) {
      const note = this.notes[this.next];
      if (!note.judgment && time - note.time <= hitWindow + epsilon) break;
      if (!note.judgment) this.apply(note, 'miss');
      this.next += 1;
    }
  }

  hit(lane, time) {
    this.advance(time);
    let closest;
    let distance = Infinity;
    for (const note of this.lanes[lane]) {
      if (note.judgment || time - note.time > hitWindow + epsilon) continue;
      if (note.time - time > hitWindow + epsilon) break;
      const offset = Math.abs(note.time - time);
      if (offset >= distance) break;
      distance = offset;
      closest = note;
    }
    if (closest) this.apply(closest, classify(distance));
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
