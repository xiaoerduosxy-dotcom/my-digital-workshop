import type { Choice, Focus, Heir, Story, StoryEvent } from './story';

export const generations = [
  {
    era: '渡口初灯',
    friend: '陆砚',
    beloved: '许寄秋',
    child: '商小满',
    ward: '商云岫',
    cousin: '商怀青',
    apprentice: '商予墨',
    friendTitle: '有人在渡口等天晴',
    friendText: '我在渡口碰见陆砚守着一车没来得及交付的货。船误了时辰，雨又追上来。我的棚子能借出一角，明天却也要晾自己的纸。',
    favorChoice: '腾一半棚子，两个人一起守夜',
    favorResult: '我少晾了一批纸。陆砚临走前来道谢，说哪天我有难处，渡口的门会给我留着。',
    heartTitle: '灯下那碗面',
    heartText: '许寄秋常在晚饭后过来，陪我把一天的纸清点完。今夜两碗面都凉了，许寄秋问我，愿不愿意和彼此过往后的日子。',
    tradeTitle: '一叠纸的价钱',
    tradeText: '春汛刚退，城里的货商就来收纸。许寄秋帮我把样纸晾开，提醒我细看预付款后面那行小字。书塾也问我能不能先送一批纸去，孩子们用到只剩纸边了。',
    trialTitle: '涨到门槛的水',
    trialText: '夜里，河水漫过晾纸架的第一根横木。我赤脚踏进纸坊，架上的纸和地下的账箱只能先搬一样。',
    craftText: '父亲留下的半本抄纸簿被烟熏得发黑，我还能辨认出几页。河滩的灯亮着，天亮之前，有船愿意载我去找合适的纸料。',
  },
  {
    era: '桥上新市',
    friend: '周青崖',
    beloved: '温照月',
    child: '商知舟',
    ward: '商江白',
    cousin: '商和光',
    apprentice: '商复初',
    friendTitle: '一艘拴在柳树下的船',
    friendText: '周青崖的渡船蹭掉一块船板，明天还有几个赶路的人等着过河。我知道哪里能借锤子，但答应过客人今晚得把纸包好。',
    favorChoice: '推迟交货，帮忙把船修好',
    favorResult: '我把纸包留到天亮再扎。周青崖驾船过了第一趟水，回来时在我的纸包上放了一小袋热栗子。',
    heartTitle: '一把留在门口的纸伞',
    heartText: '温照月补伞时和我说起桥两边的雨声，原来离得这么近，雨也能下得不一样。收工时，温照月把一把新伞递给我，问以后愿不愿意共撑一把。',
    tradeTitle: '桥头的新铺位',
    tradeText: '新桥搭好，桥头留了个卖纸的摊位。纸伞匠温照月拿来一把湿了半边的伞，问我能不能做出撑过一场雨的纸。有远客愿意预付包下摊位，镇上的修桥匠也在等着账纸。',
    trialTitle: '断桥之后',
    trialText: '运石的木排撞坏了桥墩，来取纸的车都堵在河对岸。我得在下一次涨水前决定，先保住纸坊的订单，还是帮镇上把渡口撑起来。',
    craftText: '我想起前人试过的配料，把几张耐水的纸压在伞骨下。只差一个雨天，就知道那些年花在纸槽边的工夫有没有留下来。',
  },
  {
    era: '长街纸火',
    friend: '孟闻溪',
    beloved: '林晚晴',
    child: '商灯宁',
    ward: '商云生',
    cousin: '商临川',
    apprentice: '商照微',
    friendTitle: '说书人借走了一张纸',
    friendText: '长街的说书人孟闻溪说，掌柜扣了散场的工钱，想写封信讨一句明白。我点着一盏灯在抄纸价，手边只剩几张好纸。',
    favorChoice: '匀一叠好纸，陪着把信写完',
    favorResult: '孟闻溪把每一页都仔细折好。后来第一次登台讲新故事，最前排的位置一直替我空着。',
    heartTitle: '明年还要不要回信',
    heartText: '林晚晴的写信铺准备搬到长街尽头。我们这些年一直用废纸边写信。最后一封只写了两句话，“走过去一刻钟。还要不要我天天回来？”',
    tradeTitle: '新纸进了长街',
    tradeText: '机器纸比手抄纸便宜不少。林晚晴把两种纸都叠成船放进沟里，坐下来等它们沉。书局想包下我们的旧招牌，附近的写信铺仍来问手抄纸还有没有货。',
    trialTitle: '长街一盏未熄的灯',
    trialText: '长街失火，我跑出来时，纸坊和街坊的晾纸棚都还没有烧到。火星正被风吹过街角，每个人手里都只有一只水桶。',
    craftText: '我摊开几张商家留下的旧纸，发现再薄的那一张也还带着完整的帘纹。街上还有人愿意买这种纸，只要我等得起。',
  },
] as const;

type Generation = typeof generations[number];

function opening(story: Story, generation: Generation): StoryEvent {
  const origin = story.origin;
  if (!origin) return {
    title: '我接过了纸坊的钥匙',
    text: '我叫商既明。今年十八岁。父亲生前总说，纸还没干透就收起来，隔年一定发霉。今天我推开商家纸坊的门，晾架上却只剩一张纸，背面是三笔到期的欠账。',
    choices: [
      { label: '典掉铜印，先还一笔账', result: '我把家里那方铜印交给当铺，换来的银子还掉了最急的一笔。债主临走前给我宽了几日。', stats: { cash: 5, standing: 2 } },
      { label: '清理纸槽，试做第一批纸', result: '我在冰凉的纸槽里摸索了三天，废了两槽浆，终于抄出一张拿得出手的纸。', stats: { cash: -3, craft: 4 } },
      { label: '挨家问谁愿意搭把手', result: '我端着热茶去敲门。邻里借了架子和手推车，有人说我爹年轻时干过一样的事。', stats: { standing: 4 }, trust: 1 },
    ],
  };

  const memories = {
    ledger: '我翻开旧账本，里面有几家还认商家印记的铺号，也有几笔没到期的人情。',
    recipe: '我照着抄纸簿摸到了纸槽边缘的一道缺口。上一代在簿子上画过它，还标了落帘的手势。',
    letter: '我拆开那封家书，信里说，纸坊遇事时可以先去找曾经并肩干活的人。',
  };
  const lessons = {
    craft: '从前练过的手艺如今派上了用场，最费力的一道工序我已经会做。',
    study: '从前读过的书如今派上了用场，我一眼就看出了旧账里有几笔不对。',
    people: '小时候跟着长辈认熟的邻里，今天有人特地到门口来接我。',
  };
  const inheritedChoices: Record<keyof typeof memories, Choice> = {
    ledger: { label: '照账本去找旧客，收回一笔纸钱', result: '柜上的老人认出商家的印。旧债结清了，他又问我今年还接不接新单。', stats: { cash: 7, standing: 1 } },
    recipe: { label: '照着抄纸簿做一版旧样', result: '第一张出槽的纸很薄。我拿它迎光，忽然知道长辈为何在那一页画了两个圈。', stats: { cash: -2, craft: 5 } },
    letter: { label: '带着家书去认一认故人', result: '故人读完信，在我面前续了一盏茶，说下回有事，直接来找。', stats: { standing: 4 }, trust: 2 },
  };

  return {
    title: '钥匙到了我手里',
    text: `我是${story.name}。从今天起，纸坊的事由我做主。${memories[origin.keepsake]}${lessons[origin.heir.focus]}`,
    choices: [
      inheritedChoices[origin.keepsake],
      ...(origin.heir.focus === 'study' ? [{
        label: '重新清点料钱，划掉重复的账',
        result: '我把过去不懂的数字逐笔验过，省下一笔原本打算付两次的料钱。',
        stats: { cash: 5, craft: 1 },
      }] : []),
      { label: '先去渡口打听今年的行情', result: `我在渡口记了几家铺号。${generation.friend}路过时，停下来告诉我哪家货商说话算数。`, stats: { cash: 3 }, trust: 1 },
      { label: '先把自己的第一张纸抄出来', result: '我忙到了掌灯，才认得这槽纸浆的脾气。夜风吹进坊里，新纸轻轻响了一声。', stats: { cash: -2, craft: 3 } },
    ],
  };
}

function friendship(generation: Generation): StoryEvent {
  const { friend } = generation;
  return {
    title: generation.friendTitle,
    text: generation.friendText,
    choices: [
      { label: generation.favorChoice, result: generation.favorResult, stats: { cash: -3, standing: 2 }, trust: 3 },
      { label: '告诉对方谁能帮忙，再回坊交货', result: `我陪${friend}去敲了一扇门。后来我们各忙各的，几天后见面，还在街上分了一碗热汤。`, stats: { cash: 1, standing: 1 }, trust: 1 },
      { label: '先赶完商家的活', result: '我把门口的帘子放下，忙完自己的活。再抬头时，对面的人已经走了。', stats: { cash: 4 } },
    ],
  };
}

function trade(story: Story, generation: Generation): StoryEvent {
  const skilled = story.stats.craft >= 6;
  return {
    title: generation.tradeTitle,
    text: generation.tradeText,
    choices: [
      { label: '收预付款，跟远客做一季大生意', result: '订银一到，欠账轻了一截。我在账本上记下交货的日子，逾期得赔。', stats: { cash: 9 }, set: { contract: 'merchant' } },
      { label: '把纸先留给镇上的老主顾', result: '这笔生意赚得薄。几天后有人来帮我抬了一架沉纸，问下回能不能先给他家留两刀。', stats: { cash: 2, standing: 4 }, set: { contract: 'local' } },
      {
        label: skilled ? '用磨熟的手艺，试一批有新用场的纸' : '拿出本钱，试一批有新用场的纸',
        result: generation.craftText,
        stats: { cash: skilled ? -2 : -5, craft: 4 },
        set: { contract: 'new-paper' },
      },
    ],
  };
}

function affection(generation: Generation): StoryEvent {
  const { beloved } = generation;
  return {
    title: generation.heartTitle,
    text: generation.heartText,
    choices: [
      { label: '问清心意，择日成亲', result: `我们把婚宴摆在晾场，亲友喝过一壶薄酒。夜里${beloved}和我一起收桌，问我明早想吃什么。`, stats: { cash: -5, standing: 3 }, set: { relationship: 'married' } },
      { label: '愿意相伴，从慢慢相处开始', result: '我们说好遇到难事一起商量。隔天纸坊门口多了一盏灯，陪我把忙碌的夜熬完。', stats: { standing: 1 }, set: { relationship: 'courting' } },
      { label: '把话说开，我想一个人过', result: '我把心里的话说清楚。我们碰了碰茶碗，后来偶尔在长街见面，还会停下问一声近况。', stats: { cash: 2 }, set: { relationship: 'single' } },
    ],
  };
}

function makeHeir(name: string, relation: Heir['relation'], focus: Focus): Heir {
  return { name, relation, focus };
}

function family(story: Story, generation: Generation): StoryEvent {
  const { beloved, child, ward, cousin } = generation;
  const partnered = story.relationship === 'married' || story.relationship === 'courting';
  const raiseChild: Choice = {
    label: story.relationship === 'married' ? '迎来孩子，带着孩子学抄纸' : '一起安家，送我们的孩子去读书',
    result: story.relationship === 'married'
      ? `${child}周岁时攥住了纸帘上的线头。等孩子大一些，我找来小帘子，让我们能一起在纸槽边站一会儿。`
      : `我和${beloved}成亲后有了${child}。孩子能背完第一首诗的那天，跑遍半条街，最后才肯回来背给我们听。`,
    stats: story.relationship === 'married' ? { cash: -4, craft: 2 } : { cash: -6, standing: 2 },
    set: {
      relationship: 'married',
      heir: makeHeir(child, '子女', story.relationship === 'married' ? 'craft' : 'study'),
    },
  };
  const adoptChild: Choice = {
    label: '收养无依的孩子，给孩子一个家',
    result: `${ward}第一次自己出门买纸浆时迷了路，回来却交了两个朋友。后来纸坊的人都熟悉了门口那声“我回来啦”。`,
    stats: { cash: -4, standing: 4 },
    set: { heir: makeHeir(ward, '养子女', 'people') },
  };
  const teachCousin: Choice = {
    label: '带族里愿学的晚辈跟我练手艺',
    result: `${cousin}每隔三天来纸坊帮工。我给这孩子留了一份工钱，还答应以后想做这一行，可以来接我的钥匙。`,
    stats: { cash: -2, craft: 3 },
    set: { heir: makeHeir(cousin, '族中晚辈', 'craft') },
  };
  return {
    title: '屋里要不要添一双碗筷',
    text: partnered
      ? `我跟${beloved}从前谈的尽是明天交多少纸。今夜我们各自放下手头的活，认真商量起家里是否想添一个孩子。亲戚也来问，能否为一个寄住在外的孩子找个长久的家。`
      : '堂屋空着一张小榻。亲戚来问，能否为一个寄住在外的孩子找个长久的家。族里也有个晚辈想学纸艺，我得想想，自己想和谁分享往后的日子。',
    choices: [
      ...(partnered ? [raiseChild] : [teachCousin]),
      adoptChild,
      { label: '现在这样就好，接班的事以后再定', result: '我把这些年的余钱理齐，先留出修屋的份。家里照旧，谁来接钥匙还没定。', stats: { cash: 4 } },
    ],
  };
}

function turningPoint(story: Story, generation: Generation): StoryEvent {
  const { friend } = generation;
  const choices: Choice[] = [];
  if (story.friendTrust >= 3) {
    choices.push({
      label: `请${friend}来帮我，一起保住这条街的生计`,
      result: `${friend}带着人来了。换过三班后，纸坊剩下的货保住了，我们也给旁边几户保下了一年的家当。`,
      stats: { cash: 4, standing: 5 },
    });
  }
  if (story.contract === 'merchant') {
    choices.push({
      label: '先保住给远客的货，按期交割',
      result: '货按期交上，商家逃过了一笔赔款。迟些我再出来帮忙，几户邻居已经自己把残局收拾了。',
      stats: { cash: 8, standing: -2 },
    });
  }
  if (story.contract === 'new-paper') {
    choices.push({
      label: '把新纸的做法交给镇上的同行',
      result: '我坐在临时挪出来的案板旁，把做法从头演了一遍。半个月后几家纸坊同时开工，把耽误的日子一点点补回来。',
      stats: { craft: 3, standing: 3, cash: -1 },
    });
  }
  return {
    title: generation.trialTitle,
    text: `${generation.trialText}${story.friendTrust >= 3 ? ` 我想起${friend}当年说过的话。` : ''}`,
    choices: [
      ...choices,
      { label: '变卖存货，先腾出钱帮街坊', result: '我把家里的存货折价卖掉。钱一半花在这条街上，剩下的勉强够过冬。', stats: { cash: -6, standing: 6 } },
      { label: '先让纸坊撑过去，再慢慢补上人情', result: '我守到天亮，最重要的一批货还在。事情平息后，我拿着零钱去了各家门口，听到有人说，帮忙的人昨夜已经来过了。', stats: { cash: 3, standing: -1 } },
    ],
  };
}

function legacy(story: Story, generation: Generation): StoryEvent {
  if (!story.heir) return {
    title: '钥匙还在我桌上',
    text: '我上了年纪，走一趟渡口已经要歇两回。桌上放着两个人的回信，他们都愿意学着接手纸坊。也可以把屋子交还给镇上，让商家的族谱停在我这里。',
    choices: [
      { label: `请族里的${generation.cousin}接手，托付旧账本`, result: `${generation.cousin}在我面前把每笔债都念了一遍，才收好旧账本。我们说定了交钥匙的日子。`, set: { heir: makeHeir(generation.cousin, '族中晚辈', 'study'), keepsake: 'ledger' } },
      { label: `把坊子交给徒弟${generation.apprentice}，留下抄纸簿`, result: `${generation.apprentice}在纸槽边学了十年，领过很多回工钱，这是第一次从我手里领钥匙。`, set: { heir: makeHeir(generation.apprentice, '徒弟', 'craft'), keepsake: 'recipe' } },
      { label: '落锁，将剩下的纸送给邻里', result: '我给每家留了几张纸，收回空篮子。天黑后，我在窗前多坐了一会儿。' },
    ],
  };

  return {
    title: '我把灯留给后来的人',
    text: `${story.heir.name}来接纸坊的钥匙了。家里的钱、欠账和这门手艺都有了去处，我另外还想亲手交给这孩子一件东西。`,
    choices: [
      { label: '留下一本旧账，圈出肯照应商家的铺子', result: '我在三行铺号旁画了圈，另留一笔周转银钱。揭不开锅的时候，可以照着头一行去敲门。', set: { keepsake: 'ledger' } },
      { label: '留下抄纸簿，记下失败过的法子', result: '我用很淡的墨添了一张配方，把不能省的那道工序圈了两次。簿子边角沾着的纸浆，我没舍得擦。', set: { keepsake: 'recipe' } },
      { label: '写一封家书，记下值得信任的人', result: '信里没有写该赚多少钱。我写了几个名字，把每份恩情是在哪一夜欠下的，也写在旁边。', set: { keepsake: 'letter' } },
    ],
  };
}

export function storyEvent(story: Story, generation: Generation): StoryEvent {
  switch (story.step) {
    case 0: return opening(story, generation);
    case 1: return friendship(generation);
    case 2: return trade(story, generation);
    case 3: return affection(generation);
    case 4: return family(story, generation);
    case 5: return turningPoint(story, generation);
    case 6: return legacy(story, generation);
    default: throw new Error('Invalid story milestone');
  }
}
