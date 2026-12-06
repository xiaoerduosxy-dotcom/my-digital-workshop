import { ferryDay, ferryPhase, type DailyActivity, type FerryRun, type ProjectId } from './jie-deng-ferry';
import { endings, type CastId, type EndingId, type locations } from './jie-deng-world';

type Place = keyof typeof locations;
type Shot = { title?: string; place?: Place; placeLabel?: string; cast?: CastId[]; effect?: 'boundary' };
type Beat = Shot & { action?: string; speakerLabel?: string; move?: DailyActivity }
  & ({ speaker: CastId; text: string } | { speaker: 'narrator'; text: string; clip: string });

export type DramaScene = {
  title: string;
  place: Place;
  cast: CastId[];
  beats: readonly Beat[];
  next: string;
};

const worldContext: readonly Beat[] = [
  {
    speaker: 'narrator', title: '天地初定', place: 'archive', cast: [], clip: 'drama-origins',
    text: '天地刚成形时，海水还会冲散陆地。长衡掌因果，让前后的事能够接续。昭衍掌生灭，让万物能生长，也能消散。还得借守界的力量，山与海才能各有其位。',
  },
  {
    speaker: 'narrator', title: '东山三兄妹', clip: 'drama-boundary',
    text: '守界的力量早就在，晏安却过了很久才醒来，成了东山最小的妹妹。如今山下有凡人生活，也有人修行成仙。三兄妹各守一份。边界要是松了，河水就可能漫进人家。',
  },
];

export const prologueContextLength = worldContext.length;

export const prologue: DramaScene = {
  title: '山下有一盏灯',
  place: 'terrace',
  cast: ['zhaoyan', 'changheng', 'yanan'],
  beats: [
    ...worldContext,
    {
      speaker: 'narrator', place: 'ferry', cast: [], clip: 'drama-rain',
      text: '一场暴雨冲坏了白沙坳的码头。渡船停了。天快黑的时候，河对岸亮起一盏灯，还在等没回来的人。',
    },
    { speaker: 'yanan', text: '我是晏安，东山三兄妹里最小的一个。我守的是边界。河水要是漫向人住的地方，我能撑住一道线，让它暂时退回去。' },
    { speaker: 'changheng', text: '白沙坳请我们去一趟。你从前都是跟着我下山，这回要是没把握，我还可以陪你。' },
    { speaker: 'zhaoyan', text: '大哥，你让她说完嘛。晏安，要是你去，我认识几个船工。遇上修船的事，你可以找他们。' },
    { speaker: 'yanan', text: '我想自己去。这回不是跟着你们练习了。给我六天，我会让渡船重新载人过河。' },
  ],
  next: '接下差事',
};

const riverbankOpening: DramaScene = {
  title: '水漫上了石阶',
  place: 'ferry',
  cast: ['yanan'],
  beats: [
    {
      speaker: 'yanan',
      text: '我是晏安，边界之神。我能拦住越过河岸的水。石阶上还有个孩子，浪已经打到他的脚边。',
      action: '伸手拦住河水',
    },
    {
      speaker: 'yanan', title: '孩子上岸了', effect: 'boundary',
      text: '青光沿着石阶铺开，河水退了下去。孩子跑上岸，攥住我的袖口：「我娘还在对岸等我。」',
      action: '沿岸找一条过河的路', move: { kind: 'activity', id: 'work' },
    },
  ],
  next: '沿岸找路',
};

const preparations: DramaScene = {
  title: '库房里有一张旧图',
  place: 'archive', cast: ['wenyan', 'yanan'],
  beats: [
    { speaker: 'wenyan', text: '你昨晚是不是只想着修码头？这里发过一次大水。那时候船工绕了一条别的路，我还记得他们走的是哪儿。' },
    { speaker: 'yanan', text: '我明白了。到了岸边，要先看看大家怎么过河。那张旧图我想看一眼，心里也好有底。' },
  ],
  next: '安排今日差事',
};

const preparationsWithMap: DramaScene = {
  ...preparations,
  beats: [
    { speaker: 'wenyan', text: '你昨天记下的那条，是老船工走过的浅水道。人能过，重船过不了。真水涨起来，先记得照看岸上等船的人。' },
    { speaker: 'yanan', text: '我把图收好了。等到了岸边，先看看是修码头来得及，还是让小船载人过去。' },
  ],
};

const routeFound: DramaScene = {
  title: '找到一条浅水路',
  place: 'ferry', cast: ['wenyan', 'yanan'],
  beats: [
    {
      speaker: 'wenyan',
      text: '你找到的旧浮标还在原处。小船顺着它走，就能绕开断码头。等水再退一点，我们就能送那个孩子回家了。',
    },
  ],
  next: '为孩子准备一条船',
};

const arrival: DramaScene = {
  title: '还有人在等船',
  place: 'ferry', cast: ['yanan'],
  beats: [
    { speaker: 'narrator', clip: 'drama-bank', text: '晏安到岸时，一个小孩正踮脚往对面看。孩子说，家里的饭还在灶上，娘让他等水退了就回去。' },
    { speaker: 'yanan', text: '我把手按在木桩上，水退了半步。再往前就是断掉的跳板。我能挡住这一阵浪，可等船的人还得有条路。' },
  ],
  next: '安排今日差事',
};

const returnToRiverbank: DramaScene = {
  ...arrival,
  title: '今天能回家吗',
  beats: [
    { speaker: 'yanan', text: '我又在岸边看见了那个孩子。他这次站得离水远些，手里捏着一盏小灯：「今天能送我回家吗？」' },
  ],
  next: '看看渡船准备好了没有',
};

const relief: DramaScene = {
  title: '第一班船怎么开',
  place: 'ferry', cast: ['yanan'],
  beats: [
    { speaker: 'narrator', clip: 'drama-boatman', text: '船工把仅剩的一卷麻绳放在岸边。他问，今天还开不开船？要开就趁水稍退，要等就得先给岸上的人找地方躲雨。' },
    { speaker: 'yanan', text: '我看了眼手上的钱，又看了一眼对岸的灯。眼前的这一班得想办法，明天、后天也得有人来开船。' },
  ],
  next: '想想怎么救急',
};

const aftermath: Record<ProjectId, Beat> = {
  dock: { speaker: 'narrator', place: 'ferry', clip: 'drama-dock', text: '新木板钉好以后，船工把第一根缆绳拴了回去。只是上游的水还在涨，主航道照旧得等。' },
  channel: { speaker: 'narrator', place: 'ferry', clip: 'drama-channel', text: '小船从浅水道绕过去。小孩到岸时，对面的灯晃了两下。主航道的水却还在涨，那条小路撑不起每天的渡船。' },
  shelter: { speaker: 'narrator', place: 'ferry', clip: 'drama-shelter', text: '晏安把等船的人领进旧屋。有人拧干衣角，还有人把窗口的灯拨亮。今夜先歇下，水要是再涨，渡口还是开不了。' },
};

const mentor: readonly Beat[] = [
  { speaker: 'xuanmo', text: '从前我怎样教你的？水漫到手上，先别急着堵。顺着水看，找到它从哪儿来的。' },
  { speaker: 'yanan', text: '我想起师父这句话，才发现河里的漂木都从西边过来。再守着断码头也没用，我得去上游。' },
];

const meeting: DramaScene = {
  title: '临渊门下',
  place: 'gate', cast: ['lu', 'yanan'],
  beats: [
    { speaker: 'lu', text: '我是陆青崖。你看门下那条白线，水就是从那里往外涌。我能封上它，但得有人替我稳住水。' },
    { speaker: 'yanan', text: '我在下游挡过这股水。等它碰到石阶，我会喊你。到时候你往前走，水交给我。' },
  ],
  next: '准备动手',
};

const finalPreparations: DramaScene = {
  title: '动手之前',
  place: 'gate', cast: ['lu', 'yanan'],
  beats: [
    { speaker: 'lu', text: '天亮前会有一阵落潮。那时水一低，我们就下去。还有没做完的事，白天抓紧办。' },
    { speaker: 'yanan', text: '好。等我把最后一趟差事做完，就在门下等你。' },
  ],
  next: '做最后的准备',
};

const handover: DramaScene = {
  title: '天亮后，谁来开船',
  place: 'ferry', cast: ['lu', 'yanan'],
  beats: [
    { speaker: 'narrator', place: 'gate', clip: 'drama-seal', text: '天还没亮，水已没过第三级石阶。晏安站定，青光从她手边划到了对岸。扑来的水在那道线上分开，露出门下的裂口。' },
    { speaker: 'yanan', place: 'gate', text: '陆青崖，就是现在。你把手伸下去，我撑得住。' },
    { speaker: 'narrator', clip: 'drama-dawn', text: '裂口终于合上了，河水退回两岸之间。船工把灯挂回原处，问晏安，明天第一班开完，以后的船班归谁管？' },
    { speaker: 'lu', text: '我可以留下，和你轮流巡河。也可以把钥匙给你，或者交给村里的船工。渡口已经能开了，接下来的日子，你想怎么过？' },
  ],
  next: '决定以后谁管渡口',
};

const outcomes: Record<EndingId, Beat> = {
  shared: { speaker: 'lu', text: '今晚我守西岸。明早第一班船，你和我一块儿送。钥匙你留一把，剩下那把给我。' },
  recorded: { speaker: 'yanan', text: '我把开船的时辰写在灯下。以后哪天涨水、哪天多跑一趟，我留下来和船工商量。' },
  waiting: { speaker: 'yanan', text: '船工把钥匙接过去了。我答应明早来送第一班。送完这班，我想看看河再往下会流到哪儿。' },
};

const familyOpening: DramaScene = {
  title: '多年以后，灯还亮着',
  place: 'ferry', cast: ['lu', 'yanan'],
  beats: [
    { speaker: 'narrator', clip: 'drama-family', text: '多年以后，白沙坳天天开船。晏安和陆青崖成了家。有一晚，门外的渡灯刚亮起来，屋里传来了孩子的第一声哭。' },
    { speaker: 'yanan', text: '当年我们守的是一座渡口。这个孩子要长成什么样，往后的日子，我们还有好多回可以慢慢选。' },
  ],
  next: '看看孩子的家底',
};

export function ferryDrama(run: FerryRun): DramaScene | undefined {
  if (run.household) return run.household.period === 0 ? familyOpening : undefined;
  if (run.ending) {
    const ending = endings[run.ending];
    return {
      title: '白沙坳的第一班船', place: 'ferry', cast: ['lu', 'yanan'],
      beats: [outcomes[run.ending], { speaker: 'narrator', clip: ending.clip, text: ending.text }], next: '查看这一程的结局',
    };
  }
  const phase = ferryPhase(run);
  if (phase === 'repair') return relief;
  if (phase === 'handover') return handover;
  switch (ferryDay(run)) {
    case 1: return run.opening === 'riverbank' ? riverbankOpening : prologue;
    case 2: return run.clue ? (run.opening === 'riverbank' ? routeFound : preparationsWithMap) : preparations;
    case 3: return run.opening === 'riverbank' ? returnToRiverbank : arrival;
    case 4: return { title: '水是从哪儿来的', place: 'archive', cast: ['xuanmo', 'yanan'], beats: [
      ...(run.project ? [aftermath[run.project]] : []), ...mentor,
    ], next: '准备去西境' };
    case 5: return meeting;
    case 6: return finalPreparations;
  }
}

export function ferryBeat(run: FerryRun) {
  return ferryDrama(run)?.beats[run.storyLine];
}

export function beatClip(beat: Beat | undefined) {
  return beat?.speaker === 'narrator' ? beat.clip : null;
}
