import { cast, bandmates, training, chapters, freshStory, prepareLive, completeLive, advanceChapter, trainingPoints, performanceScore } from './story.mjs?v=ring1';
import { keys, tracks, judgments, Performance, bestRecord } from './music.mjs?v=ring1';
import { portraitMarkup, bindThorns, ringMarkup, RadialPlayfield } from './ring.mjs?v=ring1';
import { reachedMilestone } from './thorns.mjs?v=ring1';
import { StageAudio } from './audio.mjs?v=ring1';

const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const storageKey = 'gbc-tv-live-v1';

function readSave() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {};
  } catch {
    return {};
  }
}

const saved = readSave();
let run = saved.run ?? null;
let records = saved.records ?? {};
let muted = saved.muted ?? false;
const audio = new StageAudio(muted);
let storageUnavailable = false;
let scene = { line: 0, choice: null };
let game = null;
let storyThorns = null;
let elapsedFrame;
let dismissDialog;

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ run, records, muted }));
  } catch {
    storageUnavailable = true;
    const hint = document.querySelector('#save-status');
    if (hint) hint.textContent = '当前浏览器无法保存进度';
  }
}

const paths = {
  play: '<path d="m8 5 12 7-12 7z" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M7 17 17 7M8 7h9v9"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  book: '<path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1v15"/><path d="M6 8c1.4-.1 2.4.1 3 .5M6 12c1.4-.1 2.4.1 3 .5"/>',
  pulse: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  pick: '<path d="M12 3c4 0 8 1.2 8 4.5C20 12 15 21 12 21S4 12 4 7.5C4 4.2 8 3 12 3Z"/><path d="M9 8a3 3 0 0 1 3-2"/>',
  lights: '<path d="m7 5 4 4m6-4-4 4M12 2v5m-6 4-3 8h18l-3-8z"/><path d="M8 15h8"/>',
  keys: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M6 10h2m3 0h2m3 0h2m-12 4h2m3 0h7"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="3"/>',
  restart: '<path d="M4 11a8 8 0 1 1 1.9 6M4 4v7h7"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
};

const icon = (name, size = 20) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const button = (label, action, style = 'secondary', graphic = '', value = '') =>
  `<button type="button" class="button ${style}" data-action="${action}" data-value="${value}">${graphic && icon(graphic, 18)}<span>${label}</span></button>`;

const formatted = value => value.toFixed(1);
const accuracyLabel = value => `${formatted(value)}%`;
const durationLabel = value => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(Math.ceil(value) % 60).padStart(2, '0')}`;
const keycaps = () => keys.map(key => `<kbd>${key}</kbd>`).join('');

function updateSound() {
  const sound = document.querySelector('.sound');
  sound.setAttribute('aria-pressed', String(muted));
  sound.setAttribute('aria-label', muted ? '取消静音' : '静音');
  sound.title = sound.getAttribute('aria-label');
}

function render(name, html, { focus = true, scroll = true } = {}) {
  storyThorns?.dispose();
  storyThorns = null;
  document.body.dataset.screen = name;
  const nav = name === 'home' ? 'home' : name === 'free' ? 'free' : game?.mode ?? 'story';
  for (const link of document.querySelectorAll('[data-nav]')) {
    if (link.dataset.nav === nav) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  app.innerHTML = html;
  if (scroll) window.scrollTo(0, 0);
  if (focus) app.focus({ preventScroll: true });
}

function home(focus = true) {
  render('home', `
    <section class="hero" aria-labelledby="game-title">
      <div class="hero-art" aria-hidden="true"></div>
      <div class="hero-thorns" aria-hidden="true"></div>
      <div class="hero-content">
        <div class="hero-kicker"><span class="status-dot"></span> GIRLS BAND CRY <span class="kicker-divider"></span> 同人游戏</div>
        <h1 id="game-title"><span>末班车</span><span>之前<span class="title-stop">.</span></span></h1>
        <p class="hero-english">LAST TRAIN LIVE</p>
        <p class="hero-description">从川崎站前，到无刺有刺的舞台。</p>
        <div class="hero-actions">
          ${button(run ? '继续故事' : '开始故事', 'story', 'primary', 'play')}
          ${button('自由演出', 'free', 'ghost', 'arrow')}
        </div>
      </div>
      <div class="hero-credit"><span>无刺有刺</span><span>TOGENASHI TOGEARI</span></div>
    </section>
    <section class="home-modes" aria-labelledby="mode-title">
      <div class="section-heading">
        <div><h2 id="mode-title">选择模式</h2><span class="section-en">GAME MODES</span></div>
        <div class="key-legend"><span>八键操作</span><div>${keycaps()}</div></div>
      </div>
      <div class="mode-grid">
        <button type="button" class="mode-card story-mode" data-action="story">
          <span class="mode-icon">${icon('book', 24)}</span>
          <span class="mode-copy"><strong>动画正篇</strong><span>跟着仁菜走过第 1、7、11 和 13 集。</span></span>
          <span class="mode-arrow">${icon('diagonal', 21)}</span>
        </button>
        <button type="button" class="mode-card free-mode" data-action="free">
          <span class="mode-icon">${icon('pulse', 24)}</span>
          <span class="mode-copy"><strong>自由演出</strong><span>四首动画原唱试听，配八键谱面。</span></span>
          <span class="mode-arrow">${icon('diagonal', 21)}</span>
        </button>
      </div>
    </section>`, { focus });
}

function trackRecord(track) {
  const record = records[track.id];
  return record
    ? `<span>最高准确率 <b>${accuracyLabel(record.accuracy)}</b></span><span>最高连击 <b>${record.maxCombo}</b></span>`
    : '<span>暂无演出纪录</span>';
}

const episodeImage = item => `--episode-image: url('./assets/${item.still}.webp')`;

function trackLinks(track) {
  return `<div class="track-links">
    <a href="${track.page}" target="_blank" rel="noopener noreferrer">Apple Music 完整版 ↗</a>
    <a href="https://www.youtube.com/watch?v=${track.video}" target="_blank" rel="noopener noreferrer">官方影像 ↗</a>
  </div>`;
}

function free() {
  render('free', `
    <div class="inner-screen">
      <header class="screen-heading">
        <p class="eyebrow">FREE LIVE</p>
        <h1>自由演出<span>.</span></h1>
        <p>选择曲目，每张谱面使用 30 秒官方原唱试听。音符到外圈时点按，沿青色箭头滑向终点。</p>
      </header>
      <div class="track-grid">
        ${Object.values(tracks).map(track => `
          <article class="track-card track-${track.id}">
            <div class="track-art" style="${episodeImage(track)}"><span class="episode-label">EP. ${track.episode}</span><span class="track-difficulty">${track.difficulty}</span></div>
            <div class="track-info">
              <p class="eyebrow">${track.english}</p>
              <h2>${track.title}</h2>
              <p>${track.mix}</p>
              <div class="track-details"><span>${track.bpm} BPM</span><span>${durationLabel(track.duration)}</span><span>${track.notes.length} 音符</span></div>
              <div class="track-record">${trackRecord(track)}</div>
              ${button('开始演出', 'play-track', 'primary', 'play', track.id)}
              ${trackLinks(track)}
            </div>
          </article>`).join('')}
      </div>
      <div class="controls-note"><div>${keycaps()}</div><span>键盘八键 · 手机多点触控 · Esc 暂停</span></div>
    </div>`);
}

function chaptersNav() {
  return `<ol class="chapters-nav" aria-label="动画正篇进度">${chapters.map((chapter, index) =>
    `<li class="${index < run.chapter ? 'complete' : ''}" ${index === run.chapter ? 'aria-current="step"' : ''}>
      <span>${index < run.chapter ? icon('check', 13) : chapter.episode}</span><small>${chapter.title}</small>
    </li>`).join('')}</ol>`;
}

function statusPanel() {
  return `<aside class="band-panel">
    <div class="panel-title"><span class="status-dot"></span><h2>无刺有刺</h2><span>TOGENASHI TOGEARI</span></div>
    <div class="panel-stats">
      ${training.map(item => `<div class="stat"><div>${icon(item.icon, 17)} <span>${item.name}</span><b>${run.stats[item.id]}</b></div><progress max="${chapters.length * 2}" value="${run.stats[item.id]}" aria-label="${item.name}"></progress></div>`).join('')}
    </div>
    <p class="training-score">演出加成 <b>+${trainingPoints(run)}</b></p>
    <div class="affinities">
      ${bandmates.map(id => `<div class="affinity"><div class="avatar portrait-${id}" aria-hidden="true"></div><div><strong>${cast[id].name}</strong><span>${cast[id].role}</span></div><b aria-label="好感 ${run.affinity[id]}"><span>♥</span> ${run.affinity[id]}</b></div>`).join('')}
    </div>
    <p class="save-status" id="save-status">${storageUnavailable ? '当前浏览器无法保存进度' : '演出准备与结算后自动存档'}</p>
  </aside>`;
}

function story() {
  if (!run) {
    run = freshStory();
    persist();
  }
  const chapter = chapters[run.chapter];
  if (run.phase === 'complete') showCredits();
  else if (run.phase === 'result') showResult(run.results[run.chapter], 'story', tracks[chapter.track]);
  else if (run.phase === 'live') showChapterLive(chapter);
  else showScene(chapter);
}

function scenePortrait(chapter) {
  const speaker = chapter.lines[scene.line]?.[0];
  if (scene.choice !== null) return chapter.choices[scene.choice].person ?? chapter.focus;
  return Object.keys(cast).find(id => cast[id].short === speaker) ?? chapter.focus;
}

function hasThorns(chapter) {
  return chapter.lines[scene.line]?.[2] === 'thorn';
}

function buildSceneContent(chapter) {
  const line = chapter.lines[scene.line];
  if (line) {
    return `<div class="dialogue-body">
      <span class="speaker">${line[0]}</span>
      <p id="current-line" aria-live="polite">${line[1]}</p>
      <div class="dialogue-bottom"><span>${scene.line + 1} / ${chapter.lines.length}</span>${button(scene.line + 1 === chapter.lines.length ? '做出选择' : '下一句', 'next-line', 'secondary', 'arrow')}</div>
    </div>`;
  }

  if (scene.choice === null) {
    return `<div class="dialogue-body choice-body">
      <span class="speaker">对话选择</span>
      <p>${chapter.prompt}</p>
      <div class="choices">${chapter.choices.map((choice, i) => button(choice.label, 'choice', 'choice', 'arrow', i)).join('')}</div>
    </div>`;
  }

  const choice = chapter.choices[scene.choice];
  return `<div class="dialogue-body training-body">
    <span class="speaker">演出前准备</span>
    <p>${choice.reply}</p>
    ${choice.person ? `<p class="affinity-gain">${cast[choice.person].name} 好感 +1</p>` : ''}
    <div class="training-options">${training.map(item => `<button type="button" data-action="train" data-value="${item.id}">
      ${icon(item.icon, 22)}<strong>${item.action}</strong><small>${item.description}</small><b>${item.name} +2 · 得分 +${item.points * 2}</b>
    </button>`).join('')}</div>
  </div>`;
}

function storyHeading(chapter, title) {
  return `<header class="story-heading">
    <div><p class="eyebrow">EP. ${chapter.episode} / ${chapter.japanese}</p><h1>${title}<span>.</span></h1></div>
    ${button('重新开始', 'restart-story', 'quiet', 'restart')}
  </header>`;
}

function showScene(chapter) {
  const portrait = scenePortrait(chapter);
  render('story', `
    <div class="inner-screen">
      ${storyHeading(chapter, chapter.title)}
      ${chaptersNav()}
      <div class="story-grid">
        <article class="scene-panel">
          <div class="scene-art scene-${portrait}" style="${episodeImage(chapter)}" data-thorns="off" aria-hidden="true">
            <div class="scene-portrait portrait-${portrait}" ${portrait === 'nina' ? 'hidden' : ''}></div>
            ${portraitMarkup('story-nina')}
            <span>${chapter.place}</span>
          </div>
          <div id="scene-content">${buildSceneContent(chapter)}</div>
        </article>
        ${statusPanel()}
      </div>
    </div>`);
  showStoryPortrait(chapter, portrait);
}

function showStoryPortrait(chapter, portrait) {
  const art = app.querySelector('.scene-art');
  const character = art.querySelector('.scene-portrait');
  const nina = art.querySelector('.thorn-portrait');
  character.className = `scene-portrait portrait-${portrait}`;
  character.hidden = portrait === 'nina';
  nina.hidden = portrait !== 'nina';
  storyThorns ??= bindThorns(art);
  if (hasThorns(chapter)) storyThorns.play('story');
  else storyThorns.clear();
}

function updateScene(focusAction) {
  const chapter = chapters[run.chapter];
  const portrait = scenePortrait(chapter);
  const art = document.querySelector('.scene-art');
  art.className = `scene-art scene-${portrait}`;
  showStoryPortrait(chapter, portrait);
  const panel = document.querySelector('#scene-content');
  panel.innerHTML = buildSceneContent(chapter);
  panel.querySelector(`[data-action="${focusAction}"]`)?.focus({ preventScroll: true });
}

function showChapterLive(chapter) {
  const track = tracks[chapter.track];
  render('story', `
    <div class="inner-screen">
      ${storyHeading(chapter, track.title)}
      ${chaptersNav()}
      <div class="story-grid">
        <article class="scene-panel final-live">
          <div class="scene-art final-art" style="${episodeImage(chapter)}"><span>${chapter.place}</span></div>
          <div class="dialogue-body">
            <span class="speaker">${track.mix}</span>
            <p>跟着 30 秒原唱录音演出。圆点到外圈时点按，沿青色箭头滑向终点。</p>
            <div class="controls-note final-controls"><div>${keycaps()}</div><span>也可以用手机多指触击轨道</span></div>
            ${button('开始八键演出', 'play-story', 'primary', 'play')}
            ${trackLinks(track)}
          </div>
        </article>
        ${statusPanel()}
      </div>
    </div>`);
}

function showCredits() {
  const chapter = chapters.at(-1);
  render('story', `
    <div class="inner-screen result-screen">
      <header class="result-banner" style="${episodeImage(chapter)}">
        <div><p class="eyebrow">EP. ${chapter.episode} / 正篇完</p><h1>${chapter.title}<span>.</span></h1></div>
      </header>
      <article class="result-panel tour-log">
        <h2>演出记录</h2>
        <dl class="score-list">${chapters.map((item, index) => {
          const result = run.results[index];
          return `<div><dt>${tracks[item.track].title}</dt><dd>${result ? `${result.grade} / ${accuracyLabel(result.accuracy)}` : '已略过'}</dd></div>`;
        }).join('')}</dl>
      </article>
      <div class="result-actions">${button('自由演出', 'free', 'primary', 'play')}${button('重看正篇', 'restart-story', 'secondary', 'restart')}</div>
    </div>`);
}

function gameMarkup(track) {
  const background = track.id === 'nameless' ? {still: 'clubrockhearts'} : track;
  return `
    <div class="game-shell">
      <section class="radial-stage" data-thorns="off" style="${episodeImage(background)}" aria-labelledby="live-title">
        <div class="radial-lead">
          <header class="radial-heading">
            <p class="eyebrow">EP. ${track.episode} LIVE / ${track.bpm} BPM</p>
            <h1 id="live-title" lang="ja">${track.title}</h1>
            <span class="radial-track-mix">${track.mix}</span>
          </header>
          ${portraitMarkup('live-nina')}
          <div class="radial-scores">
            <div><span>准确率</span><b id="live-accuracy">0.0%</b></div>
            <div><span>连击</span><b id="live-combo">0</b></div>
          </div>
        </div>
        <div class="radial-board">${ringMarkup()}</div>
        <div class="radial-transport">
          ${button('暂停', 'pause', 'secondary', 'pause')}
          <progress id="play-progress" class="play-progress" max="${track.duration}" value="0" aria-label="曲目进度"></progress>
          <span><b id="live-time">00:00</b> / ${durationLabel(track.duration)}</span>
        </div>
      </section>
      <p class="stage-instruction">圆点到外圈时点按。黄音符双押，青色箭头滑向终点。<span>键盘可依次按滑动起点、终点 · Esc 暂停</span></p>
      <p id="game-status" class="sr-only" aria-live="polite"></p>
    </div>`;
}

function startGame(track, mode) {
  const session = { track, mode, status: 'loading', offset: 0, pointers: new Map() };
  game = session;
  render('game', gameMarkup(track));
  const get = id => document.getElementById(id);
  session.ring = new RadialPlayfield(app.querySelector('.radial-field'));
  session.thorns = bindThorns(app.querySelector('.radial-stage'));
  session.ui = {
    progress: get('play-progress'), combo: get('live-combo'), accuracy: get('live-accuracy'),
    time: get('live-time'), overlay: get('stage-overlay'), status: get('game-status'),
  };
  session.performance = new Performance(track, (judgment, lane, previousCombo) => {
    const { ui, performance: live } = session;
    session.ring.judge(judgment);
    if (judgment !== 'miss') session.ring.pulse(lane);
    if (reachedMilestone(previousCombo, live.combo)) session.thorns.play('live');
    ui.combo.textContent = live.combo;
    const total = Object.values(live.counts).reduce((sum, count) => sum + count, 0);
    ui.accuracy.textContent = accuracyLabel(live.accuracy(total));
  });
  void armGame(session);
}

async function armGame(session) {
  const request = new AbortController();
  session.request = request;
  session.status = 'loading';
  session.ui.overlay.hidden = false;
  session.ui.overlay.innerHTML = '<div class="overlay-card"><strong>准备演出</strong><p>正在连接官方试听音源</p></div>';
  session.ui.status.textContent = '正在连接官方试听音源';
  const timeout = setTimeout(() => request.abort(), 21000);
  try {
    await audio.unlock();
    if (game !== session || session.request !== request || session.status !== 'loading') return;
    await audio.prepare(session.track, request.signal);
    if (game !== session || session.request !== request || session.status !== 'loading') return;
    request.signal.throwIfAborted();
    if (document.hidden) {
      session.status = 'paused';
      showPaused(session);
      return;
    }
    session.start = audio.play(session.track, session.offset, 3);
    session.status = 'countdown';
    session.countdown = null;
    session.ui.status.textContent = '三秒后开始演出';
    tick();
  } catch {
    if (game !== session || session.request !== request || session.status !== 'loading') return;
    session.status = 'error';
    session.ui.overlay.hidden = false;
    session.ui.status.textContent = '官方试听音源暂时无法播放';
    session.ui.overlay.innerHTML = `<div class="overlay-card"><strong>试听暂时无法播放</strong><p>可以重试，或打开官方来源。</p>
      <div class="overlay-actions">${button('重试', 'resume', 'primary', 'restart')}${session.mode === 'story' ? button('略过演出', 'skip-live', 'secondary') : button('返回曲目', 'exit-game', 'secondary', 'back')}</div>
      ${trackLinks(session.track)}</div>`;
    session.ui.overlay.querySelector('[data-action="resume"]').focus({ preventScroll: true });
  } finally {
    clearTimeout(timeout);
  }
}

function sessionTime(session) {
  return audio.time() - session.start + session.offset;
}

function tick() {
  const session = game;
  if (!session || !['countdown', 'playing'].includes(session.status)) return;
  const time = sessionTime(session);
  const beforeStart = time < session.offset;
  if (beforeStart) {
    const countdown = Math.ceil(session.offset - time);
    if (session.countdown !== countdown) {
      session.countdown = countdown;
      session.ui.overlay.hidden = false;
      session.ui.overlay.innerHTML = `<div class="overlay-card countdown-card"><strong>${countdown}</strong><p>准备演出</p></div>`;
    }
  } else {
    if (session.status === 'countdown') {
      session.status = 'playing';
      session.ui.overlay.hidden = true;
      session.ui.status.textContent = '演出开始';
    }
    session.performance.advance(time);
    for (const lane of session.pointers.values()) {
      if (lane !== null) session.performance.completeSlide(lane, time, true);
    }
    session.ui.progress.value = time;
    session.ui.time.textContent = durationLabel(Math.floor(time));
    if (time >= session.track.duration) {
      finishPerformance(session);
      return;
    }
  }
  const displayTime = session.offset > 0 && beforeStart ? session.offset : time;
  session.ring.draw(session.performance.notes, displayTime);
  elapsedFrame = requestAnimationFrame(tick);
}

function showPaused(session) {
  session.ui.overlay.hidden = false;
  session.ui.overlay.innerHTML = `<div class="overlay-card"><strong>演出已暂停</strong><p>继续后重新倒数三秒。</p><div class="overlay-actions">${button('继续演出', 'resume', 'primary', 'play')}${button('退出演出', 'exit-game', 'quiet', 'back')}</div></div>`;
  session.ui.status.textContent = '演出已暂停';
}

function pauseGame() {
  const session = game;
  if (!session || !['loading', 'countdown', 'playing'].includes(session.status)) return;
  if (session.status === 'loading') session.request?.abort();
  if (session.status === 'playing') {
    session.offset = Math.min(session.track.duration - 0.001, Math.max(session.offset, sessionTime(session)));
    session.performance.advance(session.offset);
  }
  session.status = 'paused';
  session.pointers.clear();
  session.ring.clearFeedback();
  session.thorns.clear();
  cancelAnimationFrame(elapsedFrame);
  audio.stop();
  showPaused(session);
}

function endGame() {
  game?.request?.abort();
  game?.ring.clearFeedback();
  game?.thorns.dispose();
  cancelAnimationFrame(elapsedFrame);
  audio.stop();
  game = null;
}

function finishPerformance(session) {
  session.performance.advance(Infinity);
  let result = session.performance.result();
  const { mode, track } = session;
  endGame();
  if (mode === 'story') {
    const bonus = trainingPoints(run);
    result = { ...result, bonus, ...performanceScore(result.accuracy, bonus) };
    run = completeLive(run, result);
  } else {
    records[track.id] = bestRecord(records[track.id], result);
  }
  persist();
  showResult(result, mode, track);
}

function showResult(result, mode, track) {
  const storyMode = mode === 'story';
  const chapter = storyMode ? chapters[run.chapter] : null;
  render(storyMode ? 'story' : 'free', `
    <div class="inner-screen result-screen">
      <header class="result-banner" style="${episodeImage(track)}">
        <div><p class="eyebrow">EP. ${track.episode} / ${result ? '演出结算' : '演出已略过'}</p><h1>${track.title}<span>.</span></h1>
        <p>${chapter?.after ?? '演出已结束。你的纪录保存在此浏览器。'}</p></div>
      </header>
      ${result ? `<div class="result-grid">
        <article class="result-panel"><h2>演出成绩</h2><div class="result-numbers"><div><span>准确率</span><b>${accuracyLabel(result.accuracy)}</b></div><div><span>最高连击</span><b>${result.maxCombo}</b></div></div><div class="result-judgments">${Object.entries(result.counts).map(([key, count]) => `<div data-judgment="${key}"><span>${judgments[key].label}</span><b>${count}</b></div>`).join('')}</div></article>
        <article class="result-panel"><h2>${storyMode ? '综合评价' : '个人纪录'}</h2>
          ${storyMode ? `<dl class="score-list"><div><dt>演出得分</dt><dd>${formatted(result.accuracy * .84)} / 84</dd></div><div><dt>排练加成</dt><dd>+${result.bonus}</dd></div><div><dt>综合评价</dt><dd>${result.grade} / ${formatted(result.score)}</dd></div></dl>`
          : `<div class="result-record">${trackRecord(track)}</div>`}
        </article>
      </div>` : ''}
      <div class="result-actions">${storyMode ? button(run.chapter === chapters.length - 1 ? '查看演出记录' : '下一章', 'next-chapter', 'primary', 'arrow') + button('返回首页', 'home', 'secondary', 'back') : button('再演一次', 'play-track', 'primary', 'restart', track.id) + button('返回曲目选择', 'free', 'secondary', 'back')}</div>
      ${trackLinks(track)}
    </div>`);
}

function confirm(title, message, label, action) {
  dismissDialog = action;
  dialog.innerHTML = `
    <form method="dialog">
      <h2 id="dialog-title">${title}</h2><p>${message}</p>
      <div class="dialog-actions"><button value="cancel" class="button secondary" autofocus>取消</button><button value="confirm" class="button primary">${label}</button></div>
    </form>`;
  dialog.returnValue = '';
  dialog.showModal();
}

dialog.addEventListener('close', () => {
  const action = dismissDialog;
  dismissDialog = null;
  if (dialog.returnValue === 'confirm') action?.();
});

function navigate(action) {
  if (game) {
    pauseGame();
    confirm('退出这场演出？', '本场还未结算，退出后可从曲目开头重来。', '确认退出', () => {
      endGame();
      action();
    });
  } else {
    action();
  }
}

const actions = {
  home: () => navigate(home),
  story: () => navigate(story),
  free: () => navigate(free),
  sound: () => {
    muted = !muted;
    audio.setMuted(muted);
    updateSound();
    persist();
  },
  'next-line': () => {
    scene.line += 1;
    updateScene(scene.line < chapters[run.chapter].lines.length ? 'next-line' : 'choice');
  },
  choice: value => {
    scene.choice = Number(value);
    updateScene('train');
  },
  train: value => {
    run = prepareLive(run, chapters[run.chapter].choices[scene.choice], value);
    scene = { line: 0, choice: null };
    persist();
    story();
  },
  'restart-story': () => confirm('重新开始故事？', '这会替换当前的故事存档。自由演出纪录会保留。', '重新开始', () => {
    run = freshStory();
    scene = { line: 0, choice: null };
    persist();
    story();
  }),
  'play-track': value => startGame(tracks[value], 'free'),
  'play-story': () => startGame(tracks[chapters[run.chapter].track], 'story'),
  'skip-live': () => {
    if (game?.mode !== 'story' || game.status !== 'error') return;
    endGame();
    run = completeLive(run, null);
    persist();
    story();
  },
  'next-chapter': () => {
    run = advanceChapter(run);
    scene = { line: 0, choice: null };
    persist();
    story();
  },
  pause: () => {
    pauseGame();
    game?.ui.overlay.querySelector('[data-action="resume"]')?.focus();
  },
  resume: () => {
    if (!game || !['paused', 'error'].includes(game.status)) return;
    void armGame(game);
    app.focus({ preventScroll: true });
  },
  'exit-game': () => navigate(game?.mode === 'story' ? story : free),
};

document.addEventListener('click', event => {
  const control = event.target.closest('[data-action]');
  if (control) actions[control.dataset.action]?.(control.dataset.value);
});

function playLane(lane) {
  if (game?.status !== 'playing') return;
  const result = game.performance.hit(lane, sessionTime(game));
  if (result !== 'complete') game.ring.pulse(lane);
}

app.addEventListener('pointerdown', event => {
  const pad = event.target.closest('.radial-pad');
  if (!pad || game?.status !== 'playing' || event.button !== 0) return;
  event.preventDefault();
  const lane = Number(pad.dataset.lane);
  game.pointers.set(event.pointerId, lane);
  game.ring.element.setPointerCapture(event.pointerId);
  playLane(lane);
});

app.addEventListener('pointermove', event => {
  if (game?.status !== 'playing' || !game.pointers.has(event.pointerId)) return;
  const pad = document.elementFromPoint(event.clientX, event.clientY)?.closest('.radial-pad');
  const lane = pad ? Number(pad.dataset.lane) : null;
  if (lane === game.pointers.get(event.pointerId)) return;
  game.pointers.set(event.pointerId, lane);
  if (lane !== null) game.performance.completeSlide(lane, sessionTime(game));
});

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  app.addEventListener(type, event => game?.pointers.delete(event.pointerId));
}

app.addEventListener('click', event => {
  const pad = event.target.closest('.radial-pad');
  if (event.detail === 0 && pad) playLane(Number(pad.dataset.lane));
});

document.addEventListener('keydown', event => {
  if (!game || dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === 'Escape') {
    event.preventDefault();
    if (game.status === 'paused') actions.resume();
    else actions.pause();
    return;
  }
  const lane = keys.findIndex(key => event.code === `Key${key}`);
  if (lane === -1) return;
  event.preventDefault();
  if (!event.repeat) playLane(lane);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pauseGame();
    storyThorns?.clear();
  }
});

updateSound();
home(false);
