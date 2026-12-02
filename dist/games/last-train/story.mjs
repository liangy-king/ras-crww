export const cast = {
  nina: { name: '井芹仁菜', short: '仁菜', role: '主唱' },
  momoka: { name: '河原木桃香', short: '桃香', role: '吉他' },
  subaru: { name: '安和昴', short: '昴', role: '鼓手' },
  tomo: { name: '海老塚智', short: '智', role: '键盘' },
  rupa: { name: 'Rupa', short: 'Rupa', role: '贝斯' },
};

export const bandmates = ['momoka', 'subaru', 'tomo', 'rupa'];

export const training = [
  { id: 'skill', name: '技巧', action: '个人练习', description: '和桃香拆开那句总是抢拍的副歌。', icon: 'pick', score: 1 },
  { id: 'bond', name: '默契', action: '全团合练', description: '跟着昴和 Rupa 走一遍节奏。', icon: 'pulse', score: 1 },
  { id: 'stage', name: '舞台感', action: '舞台彩排', description: '和智试返听，练习在灯光下进歌。', icon: 'lights', score: 2 },
];

export const days = [
  {
    title: '捡来的二十分钟', place: '川崎 · 排练室', time: '周一 20:14', focus: 'nina',
    lines: [
      ['旁白', '无刺有刺的群里，桃香转来一条消息。川崎的第七出口 Livehouse 临时空出了周日晚的二十分钟。回复期限是今晚。'],
      ['桃香', '搬琴、接线，先扣七分钟。仁菜，你上回在群里发了半首歌吧？唱给我们听听。'],
      ['智', '又要加歌？可以。拜托在演出前一天把谱给我。'],
      ['仁菜', '我有写完！只是录到一半电车来了。……您别用那种眼神看我。'],
      ['昴', '桃香姐，她说「您」了。趁她还客气，赶紧把麦克风递过去。'],
      ['旁白', '仁菜把线插错了口。桃香接过去，换了个插孔，也没笑她。仁菜等灯一亮就开口，第一句硬是唱快了半拍。'],
    ],
    prompt: '要给周日的演出留一首新歌吗？',
    choices: [
      { label: '把录音给桃香，问她能不能写一段吉他。', person: 'momoka', reply: '桃香听了两遍，只把最后一句哼了出来。「那里别再加字。给我留两拍。」' },
      { label: '请昴试一个大家都能跟上的开场。', person: 'subaru', reply: '昴在琴凳上敲了四下。「可以。但这四下以后，先听仁菜唱完一句再进。」' },
    ],
  },
  {
    title: '先别把那句删掉', place: '川崎 · 排练室', time: '周二 21:06', focus: 'tomo',
    lines: [
      ['智', '二十七秒开始快了。到最后一句，你已经没气了。要不划掉？'],
      ['仁菜', '我特地写在那里的！你可以说我唱得烂，怎么能直接划掉啊？', 'thorn'],
      ['Rupa', '智，昨天收班以后，你不是又录了一个版本吗？给仁菜听一下吧。'],
      ['旁白', '智把琴上的录音调出来。原来最吵的地方，键盘空了两拍。仁菜站着没动，手指在麦克风上换了个位置。'],
      ['桃香', '词留下。先把拍子唱对。你刚才跟智吵架时的气倒是够长。'],
      ['仁菜', '……再来一遍。别从副歌开始，前面那句我也抢了。'],
    ],
    prompt: '你想留下哪种副歌？',
    choices: [
      { label: '请桃香陪自己把最后一句唱一遍。', person: 'momoka', reply: '桃香没唱歌词，只在第二遍进了吉他。仁菜听见两个人中间刚好有一口气的距离。' },
      { label: '让智把空下来的两拍写进谱子。', person: 'tomo', reply: '智拿铅笔标了两拍空白。「这次记住。空拍也是谱子的一部分。」' },
    ],
  },
  {
    title: '桥下的录音', place: '多摩川 · 铁桥下', time: '周三 22:02', focus: 'momoka',
    lines: [
      ['旁白', '排练后，仁菜和桃香绕到铁桥下面。仁菜把手机举起来，一辆回送电车把两个人说的话全盖住了。'],
      ['仁菜', '我录了四次。第一次没按录音，第二次唱太小声，第三次有人遛狗。最后一次就是群里那个。'],
      ['桃香', '行啊。那第五遍呢？现在又没有人遛狗。'],
      ['仁菜', '桃香姐，你有时候真会装作听不懂。……你站远一点，我就唱。'],
    ],
    events: {
      person: 'momoka',
      high: ['桃香', '行，站这儿够远了吧？星期天我把失真关掉。你想唱多大声都行，我听着你进。'],
      low: ['桃香', '明天带两份歌词吧。刚刚那辆车太吵，你唱的最后一个字我没听清。'],
    },
    prompt: '末班车快到了，仁菜拿起手机。',
    choices: [
      { label: '把桥下的完整录音发给桃香。', person: 'momoka', reply: '她没回字，只回了一个八拍的吉他录音。第七、第八拍里，真的什么也没弹。' },
      { label: '请 Rupa 明天试一段低音，接上被电车打断的地方。', person: 'rupa', reply: 'Rupa 回了一张谱纸的照片。左上角已经写着「从仁菜换气那儿开始」。' },
      { label: '收起手机，把最后一句留到明天再唱。', reply: '车窗上映出仁菜的脸。她没有打开录音，只把最后那句默背了一遍。' },
    ],
  },
  {
    title: '坏掉的返听', place: '第七出口 Livehouse', time: '周四 19:52', focus: 'rupa',
    lines: [
      ['旁白', '到了场地，左边的返听果然有杂音。台下没人，只摆着五六张没展开的椅子。'],
      ['昴', '这么近啊。要是我掉一根鼓棒，第一排都能帮我捡。谁也不准把它带走。'],
      ['仁菜', '我听不见自己了！你们都听得见？那刚才怎么没人跟我说跑调了？', 'thorn'],
      ['智', '我说了。两遍。你过来，我这边的返听是好的。'],
      ['Rupa', '先把耳塞拔掉一只吧。然后我把箱子往你那边转一点。没事，刚才台下只有我们。'],
      ['旁白', '仁菜站在两根线的中间。音响师在后台拉线，台上的红灯亮着，等着下一句。'],
    ],
    prompt: '对着空大厅再唱一次，先试哪个位置？',
    choices: [
      { label: '靠近智的键盘，从空拍开始试唱。', person: 'tomo', reply: '智没看仁菜，手指却很自然地等她吸完气才落下。「这次就没跑。」' },
      { label: '和 Rupa 一起调整贝斯箱的角度。', person: 'rupa', reply: 'Rupa 把一条红胶带贴到地上。「我会站在这儿。你听不见的时候，就看这边。」' },
    ],
  },
  {
    title: '多出来的八小节', place: '川崎 · 排练室', time: '周五 21:40', focus: 'subaru',
    lines: [
      ['旁白', '最后一次走完曲子时，昴没打收尾的那一下。桃香接了一句吉他，智在下一拍换了和弦。五个人就这么多弹了八小节。'],
      ['昴', '我故意的。我都举了那么久的鼓棒，结果只有桃香姐抬头。'],
      ['智', '我看到了。谁会想到你真要在最后一个和弦上加八小节。'],
      ['Rupa', '刚才那段可以留。仁菜，你转个身，我们就知道你还要不要唱。'],
      ['仁菜', '我要唱。先说好，你看见我转过来，就别提前收啊。'],
      ['旁白', '第二遍，她们在同一刻放手。音箱噗地响了一声，昴拿鼓棒指着钟。还有三分钟才到排练室关门。'],
    ],
    prompt: '把新加的八小节交给谁来带？',
    choices: [
      { label: '和昴对一个收尾的鼓点。', person: 'subaru', reply: '昴把两根鼓棒举过头顶。「最后一下看仁菜。然后我们一起落下来。」' },
      { label: '请 Rupa 留下刚才那段贝斯旋律。', person: 'rupa', reply: 'Rupa 在谱上画了一个拐弯的箭头。「唱到那里时，先等我一拍。」' },
    ],
  },
  {
    title: '只剩一份节目单', place: '第七出口 Livehouse 外', time: '周六 22:47', focus: 'subaru',
    lines: [
      ['旁白', '玻璃门上是手写节目单。「无刺有刺」被挤在第一行。仁菜拿手机拍了一张，照片里只看得见字和自己在玻璃上的倒影。'],
      ['仁菜', '老板说还剩好多票。我刚才差点把她桌上那一叠全买了。反正写的也是我们的名字。'],
      ['智', '买回来给谁？壁虎又进不了场。……你明天别把那两拍吞了就行。'],
      ['Rupa', '店里有位常客说要来，我给她留了一张。票钱她非要自己付。'],
    ],
    events: {
      person: 'subaru',
      high: ['昴', '我偷偷听了你第一天的录音。已经能从电车声里听出来你在哪儿换气了。明天你没点头，我就一直举着。手酸了算你的。'],
      low: ['昴', '先定个暗号吧。开场我举起鼓棒，仁菜点头，我再数四拍。这样连我也能冷静一点。'],
    },
    prompt: '回家前，仁菜想把哪句话发到群里？',
    choices: [
      { label: '「昴，明天等我点头。等我一下就好。」', person: 'subaru', reply: '昴回了一张鼓棒的照片。下面是五个字：「那当然会等」。' },
      { label: '「智，空下来的两拍我记住了。明天你听。」', person: 'tomo', reply: '过了很久，智回了两行字。「收到。那个地方是我最想听的。」' },
      { label: '把五个人的节目单照片发给大家。', reply: '昴给照片点了个赞，桃香在下面回了集合时间。仁菜把手机塞进口袋，记下了玻璃上那盏红灯的位置。' },
    ],
  },
];

export const endings = {
  promise: {
    title: '约定下一场',
    text: '八小节后，仁菜转过身。昴没收手，Rupa 抬高了贝斯琴颈，智和桃香都跟了上来。又唱了一遍，仁菜终于听清了自己录在电车声后面的那句。收完线，桃香在群里发来下周排练室的预约截图。五个人跑下车站台阶时，正好听见末班车进站。',
  },
  bow: {
    title: '第一次听见那句',
    text: '最后一个和弦停下，仁菜还握着麦克风。前排有人举手，说她听到了副歌后面那句。智低头收线，嘴角动了一下。昴把仁菜叫到红胶带前，五个人一起向台下鞠躬。',
  },
  rehearsal: {
    title: '回到排练室',
    text: '仁菜有几次跟丢了鼓点。桃香把吉他音量拧低了一点，Rupa 和昴把节拍撑到了最后。回去的路上，智在演出录音的第三十秒做了个记号。仁菜看完，把耳机重新戴上，在群里问：「周二还是老地方？我想从这儿再来一遍。」',
  },
};

export function freshStory() {
  return {
    day: 0,
    stats: { skill: 0, bond: 0, stage: 0 },
    affinity: Object.fromEntries(bandmates.map(id => [id, 0])),
    result: null,
  };
}

export function finishDay(run, choice, action) {
  const affinity = { ...run.affinity };
  if (choice.person) affinity[choice.person] += 1;
  return {
    ...run,
    day: run.day + 1,
    stats: { ...run.stats, [action]: run.stats[action] + 2 },
    affinity,
  };
}

export function trainingPoints(run) {
  return Math.min(20, training.reduce((total, item) => total + run.stats[item.id] * item.score, 0));
}

export function storyResult(run, result) {
  const trainingScore = trainingPoints(run);
  const score = result.accuracy * 0.8 + trainingScore;
  const friend = Math.max(...Object.values(run.affinity));
  const ending = score >= 80 && friend >= 2 ? 'promise' : score >= 60 ? 'bow' : 'rehearsal';
  return { ...result, trainingScore, score, ending };
}
