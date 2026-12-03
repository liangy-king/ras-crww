export const cast = {
  nina: { name: '井芹仁菜', short: '仁菜', role: '主唱' },
  momoka: { name: '河原木桃香', short: '桃香', role: '吉他' },
  subaru: { name: '安和昴', short: '昴', role: '鼓手' },
  tomo: { name: '海老塚智', short: '智', role: '键盘' },
  rupa: { name: 'Rupa', short: 'Rupa', role: '贝斯' },
};

export const bandmates = ['momoka', 'subaru', 'tomo', 'rupa'];

export const training = [
  { id: 'skill', name: '技巧', action: '个人练习', description: '慢一遍，找准进歌的位置。', icon: 'pick', points: 1 },
  { id: 'bond', name: '默契', action: '乐队合练', description: '先听清队友的节奏，再开口。', icon: 'pulse', points: 1 },
  { id: 'stage', name: '舞台感', action: '走位试音', description: '试着从台上看向台下。', icon: 'lights', points: 2 },
];

export const chapters = [
  {
    episode: '01', japanese: '東京ワッショイ', title: '在川崎遇见桃香',
    place: '川崎站东口', focus: 'nina', still: 'episode-01', track: 'box',
    lines: [
      ['旁白', '井芹仁菜从熊本一个人来到川崎。第一晚，她连新住处的门都进不去。手机快没电了，她拖着行李回到车站。'],
      ['旁白', '站前有人在弹吉他。是《空の箱》。仁菜一路听着这首歌来到这里，连前奏都不会认错。弹琴的人正是河原木桃香。'],
      ['仁菜', '您是桃香吧？我还在熊本的时候，就一直听您的歌。'],
      ['旁白', '仁菜渐渐知道，桃香早已退出 Diamond Dust，也打算离开这里。到了告别的时候，仁菜还是追了出去。'],
      ['仁菜', '你明明还会弹这首歌！就这样回去，我连那天为什么非要来这儿都说不清。', 'thorn'],
      ['旁白', '又回到站前广场。桃香抱起吉他，仁菜站到麦克风前。这一次，桃香给她伴奏。'],
    ],
    prompt: '等吉他的前奏响起来，仁菜想把这首歌唱给谁听？',
    choices: [
      { label: '先看一眼给自己伴奏的桃香。', person: 'momoka', reply: '桃香指尖压上第一根弦，向麦克风偏了偏下巴。轮到仁菜了。' },
      { label: '看着台下，把第一句唱出去。', reply: '广场上有人停下来。仁菜攥紧麦克风，到第一句才发现手一直在抖。' },
    ],
    after: '那一夜，仁菜和桃香在川崎站前合唱了《空の箱》。桃香留下来，后来又把鼓手安和昴介绍给仁菜。三个人用「新川崎（仮）」的名字开始排练。后来，智和 Rupa 也找上了她们。',
  },
  {
    episode: '07', japanese: '名前をつけてやる', title: '给我们的乐队起名',
    place: '诹访 · clubrockhearts', focus: 'momoka', still: 'episode-07', track: 'nameless',
    lines: [
      ['旁白', '智和 Rupa 加入以后，五个人坐上去长野的车。这是她们五人第一次同台，节目单上还没有一个大家都认同的名字。'],
      ['昴', '所以待会儿主持人问我们叫什么，我要说「等一下，我们车上没商量完」吗？'],
      ['桃香', '先把演出做好。还有，别把这场当成赌上一切。以后还多的是。'],
      ['仁菜', '对桃香来说，也许这只是好多场里的其中一场。可我还剩几件事能拿来赌啊？', 'thorn'],
      ['旁白', '轮到五个人上台。仁菜扫了一眼观众，看到台下一件印着「トゲナシトゲアリ」的 T 恤。'],
      ['旁白', '她临场喊出了这个名字。然后当着队友和观众的面，说自己要退掉补习班，继续做乐队。桃香显然没料到她会在这里说。'],
    ],
    prompt: '新名字已经喊出口。第一拍免不了要和身后的四个人一起数。',
    choices: [
      { label: '转向昴，用鼓棒确认预备拍。', person: 'subaru', reply: '昴挑了挑眉，嘴型比了句「下台再说」。鼓棒抬起来，该数拍了。' },
      { label: '去看智的手，等键盘准备好。', person: 'tomo', reply: '智没抬头，手指在琴键上停了一下。「能进了。」' },
    ],
    after: '五个人用「无刺有刺」这个名字唱完了《名もなき何もかも》。仁菜和桃香没就乐队的以后达成一致。后来，她们把这件事摊开说了，乐队才一起走向更大的舞台。',
  },
  {
    episode: '11', japanese: '世界のまん中', title: '站到世界的正中央',
    place: 'BAYCAMP · FREE THROW GARDEN', focus: 'subaru', still: 'band-room', track: 'catharsis',
    lines: [
      ['旁白', '仁菜曾回熊本面对父母和过去。回来以后，她和队友一起准备 BAYCAMP。那首新歌有她自己写的词。'],
      ['桃香', '这回是你写的词。上去以后，听不清就看我这里，速度别自己偷偷往前赶。'],
      ['智', '第二段进副歌前会空一下。记得呼吸。我已经在谱上圈过了。'],
      ['旁白', '看到比以往更大的场地，昴也想清楚了，她接下来要认真面对自己想做的事。比起把自己演成合适的样子，此刻她想坐在鼓后。'],
      ['昴', '台下那么多人，你偏偏要挑这时候紧张？嗯，我也是。'],
      ['仁菜', '我写的时候就没想着讨谁喜欢。现在人多了，我也不改。', 'thorn'],
      ['旁白', '音乐节上，Diamond Dust 也登场了。等轮到无刺有刺，五人带着《空白とカタルシス》站上舞台。'],
    ],
    prompt: '上台之前，还有时间向一位队友确认信号。',
    choices: [
      { label: '跟昴对一下第一拍。', person: 'subaru', reply: '昴转了半圈鼓棒，最后老老实实举了起来。「还是这个手势。你看得见吧？」' },
      { label: '请 Rupa 帮忙听一下低频。', person: 'rupa', reply: 'Rupa 拨了一下最低的那根弦，等震动停下来才点头。「这个位置听得清。」' },
    ],
    after: '无刺有刺在音乐节留下了自己的声音，随后和事务所签约，开始认真准备发行。正式出道也带来了新的问题。网上有人关注她们，真正听她们新歌和买票的人却没想象中那么多。',
  },
  {
    episode: '13', japanese: 'ロックンロールは鳴り止まないっ', title: '摇滚乐永不停息',
    place: "川崎 · CLUB CITTA’", focus: 'nina', still: 'episode-13', track: 'fate',
    lines: [
      ['旁白', '无刺有刺与 Diamond Dust 的对邦临近。对面的票早已售罄，自家卖出的还不到预想的一半。仁菜不愿靠对方的名气把这一场撑起来。'],
      ['仁菜', '要是今天只能卖这么多，那也让我亲眼看看这几个愿意来的。'],
      ['旁白', '五人选择按自己的意愿走下去。签约时的期待、没卖出去的票和两个乐队之间的较劲，都还在那里。所有人还是照约定到了后台。'],
      ['桃香', '我去台上确认一下。仁菜，你待会儿记得看第一排。有人特地赶来了。'],
      ['智', '我只提醒最后一遍。别还没唱完就抢着吸下一句的气。'],
      ['Rupa', '开场前还有十秒。我们五个都在。'],
      ['旁白', '灯打开，台下有一路看着她们走到这里的人。仁菜拿起麦克风。终场唱的是《運命の華》。'],
    ],
    prompt: '幕布升起。从哪一个地方听见开场？',
    choices: [
      { label: '顺着桃香的琴声往前走。', person: 'momoka', reply: '桃香的手已经压在弦上。她看见仁菜抬头，点了一下头。' },
      { label: '等智落下第一个音，然后看向观众。', person: 'tomo', reply: '键盘的第一声从身侧传来。台下离麦克风比仁菜想象中还近。' },
    ],
    after: '这一场唱完，乐队当然还没把所有问题解决。台下那些赶来的人听到了她们。无刺有刺仍要继续练习、继续演出。电视动画就在她们还要往前走的地方收尾。',
  },
];

export function freshStory() {
  return {
    chapter: 0,
    phase: 'dialogue',
    stats: { skill: 0, bond: 0, stage: 0 },
    affinity: Object.fromEntries(bandmates.map(id => [id, 0])),
    results: [],
  };
}

export function prepareLive(run, choice, action) {
  const affinity = { ...run.affinity };
  if (choice.person) affinity[choice.person] += 1;
  return {
    ...run,
    phase: 'live',
    stats: { ...run.stats, [action]: run.stats[action] + 2 },
    affinity,
  };
}

export function completeLive(run, result) {
  return {
    ...run,
    phase: 'result',
    results: [...run.results, result],
  };
}

export function advanceChapter(run) {
  const final = run.chapter === chapters.length - 1;
  return { ...run, chapter: final ? run.chapter : run.chapter + 1, phase: final ? 'complete' : 'dialogue' };
}

export function trainingPoints(run) {
  return training.reduce((sum, item) => sum + run.stats[item.id] * item.points, 0);
}

export function performanceScore(accuracy, bonus) {
  const score = Math.min(100, accuracy * .84 + bonus);
  const grade = score >= 88 ? 'S' : score >= 73 ? 'A' : score >= 54 ? 'B' : 'C';
  return { score, grade };
}
