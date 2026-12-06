import type { StoryScene } from './jie-deng-story';

export const cast = {
  yanan: {
    name: '晏安', deityTitle: '边界之神', domain: '守住边界', relationship: '故事的主角', bonded: '守界',
    bio: '晏安是个刚开始独当一面的年轻神。两个哥哥一直很照顾她，这一次，她想用自己的办法，让白沙坳的渡船重新开起来。',
    cue: '这次，让我先试试看。', color: '#98cfb1', composition: '金饰发冠、青衣红带与双手间聚光的玉璧',
  },
  changheng: {
    name: '长衡', deityTitle: '因果之神', domain: '因果', relationship: '晏安的大哥', bonded: '愿意放手让晏安试一试',
    bio: '长衡是最早醒来的神。他一向做事稳当，习惯出发前就把最坏的情况想一遍。轮到妹妹第一次接差事，他得学着把决定留给她。',
    cue: '我在。你慢些说。', color: '#a8bfdd', composition: '连扣玉冠、石青礼衣与胸前因果结',
  },
  zhaoyan: {
    name: '昭衍', deityTitle: '生灭之神', domain: '生长与消逝', relationship: '晏安的二哥', bonded: '愿意带晏安认识更多朋友',
    bio: '昭衍爱到处走，常能和刚认识的神或者凡人聊上半天。他知道妹妹想自己办事，已经准备好把认识的船工介绍给她。',
    cue: '认识个朋友，往后路就宽一点。', color: '#ecad86', composition: '束发金冠、柿红绣袍与日纹束扣',
  },
  wenyan: {
    name: '温言', deityTitle: '记忆之神', domain: '守护记忆', relationship: '晏安的朋友', bonded: '愿意为晏安帮忙联络村民',
    bio: '温言是掌管记忆的上古神。许多早已无人记得的村子与河流，仍在她的记忆里。她待人温和，遇到正事却从不含糊。',
    cue: '说给我听，我替你记着。', color: '#d4abc8', composition: '星纹礼衣、记忆光轮与素玉卷匣',
  },
  lu: {
    name: '陆青崖', deityTitle: '封禁之神', domain: '封住裂口', relationship: '新认识的巡河搭档', bonded: '愿意和晏安继续搭班',
    bio: '陆青崖在西边巡河，擅长封住水底的裂口。话不多，答应的事却总会做到。和晏安一起修好渡口之后，他也得想想下次愿不愿再合作。',
    cue: '这一侧交给我。', color: '#adc5dc', composition: '银扣束发、深靛宽袍与肩上暗云纹',
  },
  xuanmo: {
    name: '玄默', deityTitle: '封闭与止息之神', domain: '封闭与止息', relationship: '晏安的师父', bonded: '留下了用得上的一课',
    bio: '从前，玄默教晏安怎么把一道口子封牢，也教她遇事先看清再动手。他已经离去，那些做事的方法还留在晏安的记忆里。',
    cue: '看清从哪儿开始裂，再伸手。', color: '#aaccbb', composition: '银发、烟灰素袍与敛袖静立',
  },
} as const;

export type CastId = keyof typeof cast;
export const castIds = Object.keys(cast) as CastId[];

export const locations = {
  terrace: { name: '东山灯庭', time: '春雨将至', chapter: '准备与回报', focus: '晏安在这里接到第一份差事。等渡口的险情稳住，她会再回来请教哥哥。', detail: '可以练本事，也可以认识愿意帮忙的伙伴。' },
  archive: { name: '旧录室', time: '午后', chapter: '出发前', focus: '温言保留着渡口从前绘下的图。晏安也会在这里想起师父教过的一课。', detail: '翻看旧图，可能会找到眼前这条河的另一条走法。' },
  ferry: { name: '白沙坳渡口', time: '风雨暂歇', chapter: '渡口救急', focus: '暴雨冲坏了码头，村民堵在岸边。先安排大家去哪儿，再想办法让船重新开起来。', detail: '可以查看摆渡灯，找一条藏在近处的旧水道。' },
  gate: { name: '西境临渊门', time: '复航前夜', chapter: '最后一关', focus: '城外的临渊门下有一道裂口，正把水往上推。封好裂口，渡船才能恢复。', detail: '可以察看门纹，也可以先和陆青崖商量之后怎么搭班。' },
} as const;

export const locationIds = Object.keys(locations) as (keyof typeof locations)[];
export const chapters = ['出发准备', '渡口救急', '复航与去留'] as const;
export const sceneIds = ['spring', 'archive', 'memory', 'ferry', 'report', 'meeting', 'gate'] as const;
export type SceneId = typeof sceneIds[number];
export type Legacy = 'technique' | 'record' | 'names';

export const inheritance = {
  technique: { name: '一张修船清单', text: '晏安把检查码头和渡船的步骤留下，让下一班船工也能照着做。' },
  record: { name: '村里的轮值表', text: '愿意搭把手的村民排好了班。晏安离开时，渡口也有人照顾。' },
  names: { name: '一张安全水路图', text: '晏安把可以通行的水路画下来，来帮忙的陆青崖可以一眼看懂。' },
} as const;

export const endings = {
  shared: {
    clip: 'ending-shared',
    name: '我有了搭档',
    text: '裂口封住了，渡船重新开了。晏安和陆青崖决定一起管渡口，一个巡水路，一个照看船班。忙完第一天，他们终于有空在岸边吃碗热面。',
    reason: '你积攒了愿意帮忙的人缘，也向陆青崖提过搭班。他愿意为渡口留下来。',
    future: '晏安与陆青崖共同负责渡口',
  },
  recorded: {
    clip: 'ending-recorded',
    name: '我能独当一面',
    text: '晏安封好裂口，亲手放出第一班渡船。长衡来接她时，天还没有亮。她提着灯告诉哥哥，自己打算留下，接下整座渡口的差事。',
    reason: '你花时间练了稳住水道的本事，能够独自完成最后一次检查。',
    future: '晏安独立负责渡口',
  },
  waiting: {
    clip: 'ending-waiting',
    name: '我想去更远的地方',
    text: '神仙合力封好裂口，村里送出了重新开张的第一班船。晏安把渡口交给船工，提着一盏灯上路。下次有别处告急，她也知道该从哪儿做起。',
    reason: '你选择把日常值守交给村里。船工能继续开船，晏安可以去别处历练。',
    future: '村里接手渡口，晏安去别处历练',
  },
} as const;
export type EndingId = keyof typeof endings;

export const scenes: Record<SceneId, StoryScene> = {
  spring: {
    chapter: 0, title: '我的第一份差事', place: 'terrace', actor: 'yanan', cast: ['zhaoyan', 'changheng', 'yanan'],
    lines: [
      { speaker: 'narrator', clip: 'spring', text: '暴雨冲坏了白沙坳的渡口。晏安第一次接下差事，答应让村里重新通船。' },
      { speaker: 'changheng', text: '船什么时候开，由你来定。出发前，想先练点本事，还是找些愿意帮忙的朋友？' },
    ],
    choices: [
      { id: 'trace-wind', label: '跟大哥练习稳住水流', effect: '本事高了，最后更容易独立接管渡口。', response: { speaker: 'changheng', text: '你已经能把一盆晃动的水稳住。到河边去，先照着这个办法试试。' }, stats: { boundary: 2 }, bond: 'changheng', next: 'archive' },
      { id: 'wait-spring', label: '让二哥介绍几位船工', effect: '人缘高了，最后更容易找到固定搭档。', response: { speaker: 'zhaoyan', text: '我已经替你打过招呼。这几位船工熟悉渡口，遇到难处可以找他们。' }, stats: { insight: 2 }, bond: 'zhaoyan', next: 'archive' },
    ],
  },
  archive: {
    chapter: 0, title: '温言的旧地图', place: 'archive', actor: 'yanan', cast: ['wenyan', 'yanan'],
    object: { label: '翻看旧地图', title: '有一条浅水道', text: '地图上藏着一条避开坏码头的水路。看过这张图，或到了渡口再查看摆渡灯，都能走旧水道。', position: 'left' },
    lines: [
      { speaker: 'narrator', clip: 'archive', text: '温言请晏安进旧录室。桌上有一张旧地图，窗外还有几位等着消息的村民。' },
      { speaker: 'wenyan', text: '我可以和你一起看水路，也可以替你和村民商量。你今天更缺哪一样？' },
    ],
    choices: [
      { id: 'copy', label: '请温言联络愿意来帮忙的村民', effect: '遇到险情时，村里有现成的人手。', response: { speaker: 'wenyan', text: '村里答应出两位船工。你到渡口时，就会有人接应。' }, stats: { insight: 2 }, bond: 'wenyan', next: 'memory' },
      { id: 'ready', label: '借工具，先研究怎么修码头', effect: '更早具备独立检查渡口的本事。', response: { speaker: 'yanan', text: '我带上了工具，也照着图练过一遍。到了码头，我知道先检查哪几块木板。' }, stats: { boundary: 2 }, next: 'memory' },
    ],
  },
  memory: {
    chapter: 0, title: '师父教过的一课', place: 'archive', actor: 'yanan', cast: ['xuanmo', 'yanan'],
    lines: [
      { speaker: 'narrator', clip: 'memory', text: '出发前，晏安想起师父玄默带她练习的那一天。' },
      { speaker: 'xuanmo', text: '你今后会遇到两种活儿，有的得自己会做，有的得知道怎么和别人一起做。今天先练哪种？' },
    ],
    choices: [
      { id: 'measure', label: '自己动手练一遍修绳和布桩', effect: '多积攒一点独自修缮的经验。', response: { speaker: 'yanan', text: '我记得那次打错过一个结。现在真遇到急事，手就不会那么慌了。' }, stats: { boundary: 1 }, bond: 'xuanmo', next: 'ferry' },
      { id: 'hear', label: '练一遍怎么把分工讲给别人听', effect: '遇到紧急情况时，更容易组织帮手。', response: { speaker: 'yanan', text: '我记得师父让我把活儿分成三句。等会儿到了渡口，就先照这个法子说。' }, stats: { insight: 1 }, bond: 'xuanmo', next: 'ferry' },
    ],
  },
  ferry: {
    chapter: 1, title: '有村民急着过河', place: 'ferry', actor: 'yanan', cast: ['yanan'],
    object: { label: '查看摆渡灯', title: '灯后有旧水道的记号', text: '灯柱后的刻痕指向一条浅水旧航道。现在可以先把急着过河的村民送走。', position: 'right' },
    lines: [
      { speaker: 'narrator', clip: 'ferry', text: '晏安赶到渡口。码头坏了，还有几户村民等着过河回家。' },
    ],
    choices: [
      { id: 'names', label: '走旧水道，先送等船的村民过河', effect: '村民今天就能到岸，他们也会更信任你。', requires: { met: state => state.discovered.includes('ferry') || state.discovered.includes('archive'), label: '查看摆渡灯或翻看旧地图即可解锁' }, response: { speaker: 'yanan', text: '第一批村民已经到岸。旧水道今天可以用，主码头还得修好才能恢复每天的船。' }, stats: { insight: 2 }, next: 'report' },
      { id: 'light', label: '请村民先去避雨，把人安顿好', effect: '大家有地方歇脚，先停船等待修缮。', response: { speaker: 'narrator', clip: 'ferry-light', text: '等船的人都进了空屋。村里的船工留下来，帮晏安看住码头。' }, stats: { insight: 1 }, next: 'report' },
      { id: 'push', label: '先修好损坏的码头，今天暂时停船', effect: '码头恢复安全，村民晚一点过河。', response: { speaker: 'yanan', text: '摇晃的木板都换下来了。我请大家先别上船，水涨得太快，还得查清上游出了什么事。' }, stats: { boundary: 1 }, next: 'report' },
    ],
  },
  report: {
    chapter: 1, title: '给渡口安排后手', place: 'terrace', actor: 'yanan', cast: ['wenyan', 'changheng', 'yanan'],
    lines: [
      { speaker: 'changheng', text: '有人去上游看过了。西边的临渊门下面裂开一道口子，河水才涨得那么快。封住它，白沙坳就能恢复每天开船。' },
      { speaker: 'wenyan', text: '你去西边的时候，渡口也得有人照看。走之前，想给船工留些什么？' },
    ],
    choices: [
      { id: 'technique', label: '把检查码头的办法写给船工', effect: '你更熟悉每一步，离独自接管渡口又近一点。', legacy: 'technique', response: { speaker: 'yanan', text: '我写好了检查码头的清单。船工照着一项项做，能先把普通的小毛病处理掉。' }, stats: { boundary: 1 }, bond: 'changheng', next: 'meeting' },
      { id: 'record', label: '请温言帮村民排好值班表', effect: '渡口有人轮流看，大家也更乐意帮忙。', legacy: 'record', response: { speaker: 'wenyan', text: '明天早上起，村里轮流派人来看渡口。你去上游，这里交给我们。' }, stats: { insight: 1 }, bond: 'wenyan', next: 'meeting' },
      { id: 'names', label: '给上游的搭档画一张水路图', effect: '陆青崖会提前收到水路图，你们能更快说清哪里需要帮忙。', legacy: 'names', response: { speaker: 'yanan', text: '我把能走的水路和坏码头都画上了，请送信的船工交给西边的搭档。' }, stats: { insight: 1 }, next: 'meeting' },
    ],
  },
  meeting: {
    chapter: 2, title: '要不要找个固定搭档', place: 'gate', actor: 'yanan', cast: ['lu', 'yanan'],
    lines: [
      { speaker: 'narrator', clip: 'meeting', text: '晏安到了上游，见到负责巡河的陆青崖。两位神头一次一起干活。' },
      { speaker: 'lu', text: state => state.legacy === 'names'
        ? '水路图我收到了，多亏你画了记号。我能封裂口，你能稳住水，我们正好可以一起做。'
        : '我是陆青崖，今天负责封住水下的裂口。你来稳住水，咱们就能一起把它修好。' },
    ],
    choices: [
      { id: 'together', label: '提议修完之后继续一起管渡口', effect: '陆青崖答应考虑留下。人缘到 5，可以选共同经营的结局。', response: { speaker: 'lu', text: '好。等今天修好，如果船工们也愿意我们留下，下个月的船班我们一起排。' }, stats: { insight: 1 }, bond: 'lu', next: 'gate' },
      { id: 'ask', label: '请他教我最后一次检查怎么做', effect: '本事提升，更有机会在复航后独自负责。', response: { speaker: 'lu', text: '我示范一遍，你再来试。等你能看出哪道纹还漏水，往后就能自己检查了。' }, stats: { boundary: 1 }, next: 'gate' },
    ],
  },
  gate: {
    chapter: 2, title: '渡口开了以后，我想做什么', place: 'gate', actor: 'yanan', cast: ['lu', 'yanan'],
    object: { label: '察看门纹', title: '看懂最后一处漏水', text: '旧纹指出了最容易漏水的位置。看过它以后，本事到 4 就能独立检查渡口。', position: 'left' },
    lines: [
      { speaker: 'narrator', clip: 'gate', text: '两位神合力封好了裂口，河水慢慢退下。明早，白沙坳可以重新通船。' },
      { speaker: 'yanan', text: '我答应的事做完了。现在，我想想自己接下来要过什么样的日子。' },
    ],
    choices: [
      { id: 'north', label: '和陆青崖一起管渡口', effect: '晏安和陆青崖留下搭班，船工有人照应。', requires: { met: state => Boolean(state.bonds.lu) && state.stats.insight >= 5, label: '需要人缘 5，并在上一幕提议继续搭班' }, response: { speaker: 'lu', text: '好，原先给你的那把钥匙你留着。明早我们一起去送第一班船。' }, ending: 'shared' },
      { id: 'keep', label: '我想自己接管渡口', effect: '晏安成为渡口的负责人，自己安排开船。', requires: { met: state => state.stats.boundary >= 5 || (state.stats.boundary >= 4 && state.discovered.includes('gate')), label: '需要本事 5，或本事 4 加看过门纹' }, response: { speaker: 'yanan', text: '我想好了，渡口交给我。开船、修船，还有哪天该停船，我都愿意担起来。' }, ending: 'recorded' },
      { id: 'guard', label: '把渡口交给村里，我去别处历练', effect: '村里照常开船，晏安带着经验走向下一站。', response: { speaker: 'yanan', text: '开船的办法我都留下了。明早第一班船我还会来送，送完就去看看别处。' }, ending: 'waiting' },
    ],
  },
};
