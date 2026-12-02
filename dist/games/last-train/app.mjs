import { cast, bandmates, training, days, endings, freshStory, finishDay, storyResult, trainingPoints } from './story.mjs';
import { keys, tracks, judgments, Performance, bestRecord } from './music.mjs';
import { StageAudio } from './audio.mjs';

const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const storageKey = 'gbc-last-train-live-v1';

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
let section = 'home';
let scene = { line: 0, choice: null };
let game = null;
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
  section = name;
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
        <p class="hero-description">末班车开走前，还有一首歌要唱完。</p>
        <div class="hero-actions">
          ${button(run ? '继续故事' : '开始故事', 'story', 'primary', 'play')}
          ${button('自由演出', 'free', 'ghost', 'arrow')}
        </div>
      </div>
      <div class="hero-credit"><span>无刺有刺 / TOGENASHI TOGEARI</span><span>川崎 · 第七出口 LIVEHOUSE</span></div>
    </section>
    <section class="home-modes" aria-labelledby="mode-title">
      <div class="section-heading">
        <div><h2 id="mode-title">选择模式</h2><span class="section-en">GAME MODES</span></div>
        <div class="key-legend"><span>六键操作</span><div>${keycaps()}</div></div>
      </div>
      <div class="mode-grid">
        <button type="button" class="mode-card story-mode" data-action="story">
          <span class="mode-icon">${icon('book', 24)}</span>
          <span class="mode-copy"><strong>故事模式</strong><span>扮演仁菜，和无刺有刺筹备一场 Live。</span></span>
          <span class="mode-arrow">${icon('diagonal', 21)}</span>
        </button>
        <button type="button" class="mode-card free-mode" data-action="free">
          <span class="mode-icon">${icon('pulse', 24)}</span>
          <span class="mode-copy"><strong>自由演出</strong><span>两首原创曲目，挑战六键准确率和连击。</span></span>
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

function free() {
  render('free', `
    <div class="inner-screen">
      <header class="screen-heading">
        <p class="eyebrow">FREE LIVE</p>
        <h1>自由演出<span>.</span></h1>
        <p>选择曲目。音符到达判定线时，按下键盘或轻触对应轨道。</p>
      </header>
      <div class="track-grid">
        ${Object.values(tracks).map(track => `
          <article class="track-card track-${track.id}">
            <div class="track-art"><span class="track-difficulty">${track.difficulty}</span></div>
            <div class="track-info">
              <p class="eyebrow">${track.english}</p>
              <h2>${track.title}</h2>
              <p>${track.description}</p>
              <div class="track-details"><span>${track.bpm} BPM</span><span>${durationLabel(track.duration)}</span><span>${track.notes.length} 音符</span></div>
              <div class="track-record">${trackRecord(track)}</div>
              ${button('开始演出', 'play-track', 'primary', 'play', track.id)}
            </div>
          </article>`).join('')}
      </div>
      <div class="controls-note"><div>${keycaps()}</div><span>键盘六键 · 手机多点触控 · Esc 暂停</span></div>
    </div>`);
}

function daysNav() {
  return `<ol class="days-nav" aria-label="筹备进度">${Array.from({ length: 7 }, (_, index) =>
    `<li class="${index < run.day ? 'complete' : ''}" ${index === run.day ? 'aria-current="step"' : ''}><span>${index < run.day ? icon('check', 13) : String(index + 1).padStart(2, '0')}</span><small>${index === 6 ? '演出' : '第 ' + (index + 1) + ' 天'}</small></li>`).join('')}</ol>`;
}

function statusPanel() {
  return `<aside class="band-panel">
    <div class="panel-title"><span class="status-dot"></span><h2>无刺有刺</h2><span>TOGENASHI TOGEARI</span></div>
    <div class="panel-stats">
      ${training.map(item => `<div class="stat"><div>${icon(item.icon, 17)} <span>${item.name}</span><b>${run.stats[item.id]}</b></div><progress max="12" value="${run.stats[item.id]}" aria-label="${item.name}"></progress></div>`).join('')}
    </div>
    <p class="training-score">养成得分 <b>${trainingPoints(run)} / 20</b></p>
    <div class="affinities">
      ${bandmates.map(id => `<div class="affinity"><div class="avatar portrait-${id}" aria-hidden="true"></div><div><strong>${cast[id].name}</strong><span>${cast[id].role}</span></div><b aria-label="好感 ${run.affinity[id]}"><span>♥</span> ${run.affinity[id]}</b></div>`).join('')}
    </div>
    <p class="save-status" id="save-status">${storageUnavailable ? '当前浏览器无法保存进度' : '每天结束后自动存档'}</p>
  </aside>`;
}

function story() {
  const opening = !run;
  if (opening) {
    run = freshStory();
    scene = { line: 0, choice: null };
    persist();
  }
  if (run.result) showResult(run.result, 'story', tracks.live);
  else if (run.day === days.length) showFinalLive();
  else showScene();
}

function currentLines(day) {
  return day.events
    ? [...day.lines, run.affinity[day.events.person] >= 2 ? day.events.high : day.events.low]
    : day.lines;
}

function scenePortrait(day) {
  if (scene.choice !== null) return day.choices[scene.choice].person ?? day.focus;
  const speaker = currentLines(day)[scene.line]?.[0];
  return Object.keys(cast).find(id => cast[id].short === speaker) ?? day.focus;
}

function hasThorns(day) {
  return currentLines(day)[scene.line]?.[2] === 'thorn';
}

function buildSceneContent() {
  const day = days[run.day];
  const lines = currentLines(day);
  const line = lines[scene.line];
  if (line) {
    return `<div class="dialogue-body">
      <span class="speaker">${line[0]}</span>
      <p id="current-line" aria-live="polite">${line[1]}</p>
      <div class="dialogue-bottom"><span>${scene.line + 1} / ${lines.length}</span>${button(scene.line + 1 === lines.length ? '做出选择' : '下一句', 'next-line', 'secondary', 'arrow')}</div>
    </div>`;
  }

  if (scene.choice === null) {
    return `<div class="dialogue-body choice-body">
      <span class="speaker">对话选择</span>
      <p>${day.prompt}</p>
      <div class="choices">${day.choices.map((choice, i) => button(choice.label, 'choice', 'choice', 'arrow', i)).join('')}</div>
    </div>`;
  }

  const choice = day.choices[scene.choice];
  return `<div class="dialogue-body training-body">
    <span class="speaker">排练安排</span>
    <p>${choice.reply}</p>
    ${choice.person ? `<p class="affinity-gain">${cast[choice.person].name} 好感 +1 · 完成排练后生效</p>` : ''}
    <div class="training-options">${training.map(item => `<button type="button" data-action="train" data-value="${item.id}">
      ${icon(item.icon, 22)}<strong>${item.action}</strong><small>${item.description}</small><b>${item.name} +2 · 得分 +${Math.min(20 - trainingPoints(run), item.score * 2)}</b>
    </button>`).join('')}</div>
  </div>`;
}

function showScene() {
  const day = days[run.day];
  const portrait = scenePortrait(day);
  render('story', `
    <div class="inner-screen">
      <header class="story-heading">
        <div><p class="eyebrow">STORY MODE / DAY ${String(run.day + 1).padStart(2, '0')}</p><h1>${day.title}<span>.</span></h1></div>
        ${button('重新开始', 'restart-story', 'quiet', 'restart')}
      </header>
      ${daysNav()}
      <div class="story-grid">
        <article class="scene-panel">
          <div class="scene-art scene-${portrait}" data-thorn="${hasThorns(day)}" aria-hidden="true">
            <div class="scene-thorns"></div><div class="scene-portrait portrait-${portrait}"></div>
            <span>${day.place} <i></i> ${day.time}</span>
          </div>
          <div id="scene-content">${buildSceneContent()}</div>
        </article>
        ${statusPanel()}
      </div>
    </div>`);
}

function updateScene(focusAction) {
  const day = days[run.day];
  const portrait = scenePortrait(day);
  const art = document.querySelector('.scene-art');
  art.className = `scene-art scene-${portrait}`;
  art.dataset.thorn = String(hasThorns(day));
  document.querySelector('.scene-portrait').className = `scene-portrait portrait-${portrait}`;
  const panel = document.querySelector('#scene-content');
  panel.innerHTML = buildSceneContent();
  panel.querySelector(`[data-action="${focusAction}"]`)?.focus({ preventScroll: true });
}

function showFinalLive() {
  render('story', `
    <div class="inner-screen">
      <header class="story-heading"><div><p class="eyebrow">STORY MODE / DAY 07</p><h1>灯光亮起<span>.</span></h1></div>${button('重新开始', 'restart-story', 'quiet', 'restart')}</header>
      ${daysNav()}
      <div class="story-grid">
        <article class="scene-panel final-live">
          <div class="scene-art final-art"><span>第七出口 LIVEHOUSE <i></i> 周日 · 20:00</span></div>
          <div class="dialogue-body">
            <span class="speaker">仁菜</span>
            <p>昴举起鼓棒。Rupa 朝我点了点头，智已经把手放在琴键上了。我看了一眼桃香。这一次，电车声不会盖住我了。</p>
            <div class="controls-note final-controls"><div>${keycaps()}</div><span>按下对应键，或触击轨道。</span></div>
            ${button('开始最终 Live', 'play-story', 'primary', 'play')}
          </div>
        </article>
        ${statusPanel()}
      </div>
    </div>`);
}

function gameMarkup(track, mode) {
  return `
    <div class="game-shell">
      <header class="game-top">
        <div><p class="eyebrow">${mode === 'story' ? 'STORY LIVE' : 'FREE LIVE'} / ${track.bpm} BPM</p><h1>${track.title}<span>.</span></h1></div>
        ${button('暂停', 'pause', 'secondary', 'pause')}
      </header>
      <div class="game-stats"><div><span>准确率</span><b id="live-accuracy">0.0%</b></div><div><span>连击</span><b id="live-combo">0</b></div><div><span>时间</span><b id="live-time">00:00</b></div></div>
      <progress id="play-progress" class="play-progress" max="${track.duration}" value="0" aria-label="曲目进度"></progress>
      <div class="game-stage">
        <div class="playfield" aria-label="六键轨道">
          ${keys.map((key, lane) => `
            <div class="lane lane-${lane}">
              <div class="lane-notes" aria-hidden="true"></div>
              <button type="button" class="lane-key" data-lane="${lane}" aria-label="${key} 轨道"><kbd>${key}</kbd></button>
            </div>`).join('')}
          <div class="line-marker" aria-hidden="true"></div>
          <div class="rhythm-feedback" id="rhythm-feedback" aria-hidden="true"></div>
          <div class="stage-overlay" id="stage-overlay"><div class="overlay-card"><strong>准备演出</strong><p>正在准备音轨</p></div></div>
        </div>
      </div>
      <p class="stage-instruction">音符碰到红线时按键，也可直接触击轨道。<span>Esc 暂停</span></p>
      <p id="game-status" class="sr-only" aria-live="polite"></p>
    </div>`;
}

function startGame(track, mode) {
  const session = { track, mode, status: 'loading', offset: 0, nextVisual: 0, visuals: new Map() };
  game = session;
  render('game', gameMarkup(track, mode));
  const get = id => document.getElementById(id);
  session.ui = {
    lanes: Array.from(document.querySelectorAll('.lane')),
    noteLayers: Array.from(document.querySelectorAll('.lane-notes')),
    progress: get('play-progress'), combo: get('live-combo'), accuracy: get('live-accuracy'),
    time: get('live-time'), feedback: get('rhythm-feedback'), overlay: get('stage-overlay'), status: get('game-status'),
  };
  session.performance = new Performance(track, (judgment, lane) => {
    const { ui, performance: live } = session;
    ui.feedback.textContent = judgments[judgment].label;
    ui.feedback.dataset.judgment = judgment;
    session.lastFeedback = performance.now();
    if (judgment !== 'miss') {
      const element = ui.lanes[lane];
      element.classList.add('hit');
      setTimeout(() => element.classList.remove('hit'), 115);
    }
    ui.combo.textContent = live.combo;
    const total = Object.values(live.counts).reduce((sum, count) => sum + count, 0);
    ui.accuracy.textContent = accuracyLabel(live.accuracy(total));
  });
  void armGame(session, true);
}

async function armGame(session, initial = false) {
  session.status = 'loading';
  try {
    await audio.unlock();
    if (game !== session) return;
    audio.prepare(session.track);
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
    if (game !== session) return;
    session.status = 'error';
    session.ui.overlay.hidden = false;
    session.ui.overlay.innerHTML = `<div class="overlay-card"><strong>无法播放音轨</strong><p>请确认浏览器允许网页播放音频。</p>${button('重试', 'resume', 'primary', 'restart')}${button('返回', 'exit-game', 'quiet', 'back')}</div>`;
    if (!initial) session.ui.overlay.querySelector('[data-action="resume"]').focus();
  }
}

function sessionTime(session) {
  return audio.time() - session.start + session.offset;
}

function drawNotes(session, time) {
  const leadTime = 1.65;
  const notes = session.performance.notes;
  while (session.nextVisual < notes.length) {
    const note = notes[session.nextVisual];
    if (note.time > time + leadTime) break;
    session.nextVisual += 1;
    if (note.judgment) continue;
    const element = document.createElement('div');
    element.className = 'falling-note';
    session.ui.noteLayers[note.lane].append(element);
    session.visuals.set(note, element);
  }

  for (const [note, element] of session.visuals) {
    if (note.judgment) {
      element.remove();
      session.visuals.delete(note);
    } else {
      const y = (1 - (note.time - time) / leadTime) * 100;
      element.style.top = `${y}%`;
    }
  }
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
    session.ui.progress.value = time;
    session.ui.time.textContent = durationLabel(Math.floor(time));
    if (session.lastFeedback && performance.now() - session.lastFeedback > 440) session.ui.feedback.textContent = '';
    if (time >= session.track.duration) {
      finishPerformance(session);
      return;
    }
  }
  const displayTime = session.offset > 0 && beforeStart ? session.offset : time;
  drawNotes(session, displayTime);
  elapsedFrame = requestAnimationFrame(tick);
}

function showPaused(session) {
  session.ui.overlay.hidden = false;
  session.ui.overlay.innerHTML = `<div class="overlay-card"><strong>演出已暂停</strong><p>继续后重新倒数三秒。</p><div class="overlay-actions">${button('继续演出', 'resume', 'primary', 'play')}${button('退出演出', 'exit-game', 'quiet', 'back')}</div></div>`;
  session.ui.status.textContent = '演出已暂停';
}

function pauseGame() {
  const session = game;
  if (!session || !['countdown', 'playing'].includes(session.status)) return;
  if (session.status === 'playing') {
    session.offset = Math.min(session.track.duration - 0.001, Math.max(session.offset, sessionTime(session)));
    session.performance.advance(session.offset);
  }
  session.status = 'paused';
  cancelAnimationFrame(elapsedFrame);
  audio.stop();
  showPaused(session);
}

function endGame() {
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
    result = storyResult(run, result);
    run = { ...run, result };
  } else {
    records[track.id] = bestRecord(records[track.id], result);
  }
  persist();
  showResult(result, mode, track);
}

function showResult(result, mode, track) {
  const storyMode = mode === 'story';
  const ending = storyMode ? endings[result.ending] : null;
  render(storyMode ? 'story' : 'free', `
    <div class="inner-screen result-screen">
      <header class="result-banner">
        <div><p class="eyebrow">${storyMode ? '故事结局' : 'FREE LIVE / 演出结算'}</p><h1>${ending?.title ?? track.title}<span>.</span></h1>
        <p>${ending?.text ?? '演出已结束。你的纪录保存在此浏览器。'}</p></div>
      </header>
      <div class="result-grid">
        <article class="result-panel"><h2>演出成绩</h2><div class="result-numbers"><div><span>准确率</span><b>${accuracyLabel(result.accuracy)}</b></div><div><span>最高连击</span><b>${result.maxCombo}</b></div></div><div class="result-judgments">${Object.entries(result.counts).map(([key, count]) => `<div data-judgment="${key}"><span>${judgments[key].label}</span><b>${count}</b></div>`).join('')}</div></article>
        <article class="result-panel"><h2>${storyMode ? '综合评价' : '个人纪录'}</h2>
          ${storyMode ? `<dl class="score-list"><div><dt>演出得分</dt><dd>${formatted(result.accuracy * 0.8)} / 80</dd></div><div><dt>养成得分</dt><dd>${result.trainingScore} / 20</dd></div><div><dt>综合评价</dt><dd>${formatted(result.score)} / 100</dd></div><div><dt>最高好感</dt><dd>${Math.max(...Object.values(run.affinity))}</dd></div></dl>`
          : `<div class="result-record">${trackRecord(track)}</div>`}
        </article>
      </div>
      <div class="result-actions">${storyMode ? button('重新开始故事', 'restart-story', 'primary', 'restart') + button('返回首页', 'home', 'secondary', 'back') : button('再演一次', 'play-track', 'primary', 'restart', track.id) + button('返回曲目选择', 'free', 'secondary', 'back')}</div>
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
    updateScene(scene.line < currentLines(days[run.day]).length ? 'next-line' : 'choice');
  },
  choice: value => {
    scene.choice = Number(value);
    updateScene('train');
  },
  train: value => {
    run = finishDay(run, days[run.day].choices[scene.choice], value);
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
  'play-story': () => startGame(tracks.live, 'story'),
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
  if (game?.status === 'playing') game.performance.hit(lane, sessionTime(game));
}

app.addEventListener('pointerdown', event => {
  const lane = event.target.closest('.lane');
  if (!lane || game?.status !== 'playing' || (event.pointerType === 'mouse' && event.button !== 0)) return;
  event.preventDefault();
  playLane(game.ui.lanes.indexOf(lane));
});

app.addEventListener('click', event => {
  const target = event.target.closest('[data-lane]');
  if (event.detail === 0 && target) playLane(Number(target.dataset.lane));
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
  if (!event.repeat) {
    game.ui.lanes[lane].classList.add('pressed');
    playLane(lane);
  }
});

document.addEventListener('keyup', event => {
  const lane = keys.findIndex(key => event.code === `Key${key}`);
  if (lane !== -1) game?.ui.lanes[lane].classList.remove('pressed');
});

window.addEventListener('blur', () => game?.ui.lanes.forEach(lane => lane.classList.remove('pressed')));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseGame();
});

updateSound();
home(false);
