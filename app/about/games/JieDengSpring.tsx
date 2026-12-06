import { useState } from 'react';
import { FerryDramaStage } from './JieDengFerry';
import type { DramaScene } from './jie-deng-drama';
import type { CastId } from './jie-deng-world';
import styles from './jie-deng.module.css';

const awakening: DramaScene = {
  title: '界隙里有人醒了',
  place: 'terrace',
  cast: ['changheng'],
  beats: [
    {
      speaker: 'changheng', speakerLabel: '陌生的声音', placeLabel: '《等春》· 初醒', cast: [],
      text: '谁在那里？', action: '循着声音过去',
    },
    {
      speaker: 'yanan', speakerLabel: '我', placeLabel: '《等春》· 初醒', cast: [],
      text: '那声音在找我。我一慌，自己却散进了好几处缝隙。他没有离开，一处一处找了过来。',
      action: '说「别走」',
    },
    {
      speaker: 'yanan', speakerLabel: '我', title: '他留下了', placeLabel: '《等春》· 初醒',
      text: '他找到最后一点微光，本要退开让我安静。我跟了过去，说别走。他就留下了。',
      action: '望向赶来的人',
    },
    {
      speaker: 'zhaoyan', speakerLabel: '刚赶来的人', title: '又来了一个人', cast: ['changheng', 'zhaoyan'],
      text: '真醒了？怎么这么小？跟我好。往后你想去哪里，我都带你去。',
      action: '问问他们是谁',
    },
    {
      speaker: 'changheng', title: '大哥长衡', cast: ['changheng', 'zhaoyan'],
      text: '我叫长衡，是因果之神。前一件事怎么牵动后一件事，归我管。你愿意的话，可以叫我大哥。',
      action: '看向另一位',
    },
    {
      speaker: 'zhaoyan', title: '二哥昭衍', cast: ['changheng', 'zhaoyan'],
      text: '我叫昭衍，是生灭之神。花开花谢，都归我管。他是大哥，那我就是二哥啦。',
      action: '听长衡给我取名',
    },
    {
      speaker: 'changheng', title: '我叫晏安', cast: ['changheng', 'yanan', 'zhaoyan'],
      text: '你就叫晏安。天清日晏，日落于安。这个「安」，是愿你平安。',
    },
  ],
  next: '回到封面',
};

const lights = [
  { position: '左侧', glimpse: '我感觉到山石，原来我离它这么近。' },
  { position: '中间', glimpse: '他的声音清楚了些。我知道该往哪里去。' },
  { position: '右侧', glimpse: '我能分清哪一部分是界隙，哪一部分是自己。' },
];

export function SpringChapter({ onProfile, onReplay, onReturn }: {
  onProfile: (id: CastId) => void;
  onReplay: (clip: string) => void;
  onReturn: () => void;
}) {
  const [line, setLine] = useState(0);
  const [gathered, setGathered] = useState<string[]>([]);
  const gathering = line === 1;
  const complete = gathered.length === lights.length;
  const glimpse = lights.find(light => light.position === gathered.at(-1))?.glimpse;

  function advance() {
    if (gathering && !complete) return;
    if (line === awakening.beats.length - 1) onReturn();
    else setLine(line + 1);
  }

  return (
    <FerryDramaStage scene={awakening} line={line} onAdvance={advance} onProfile={onProfile} onReplay={onReplay}
      interaction={gathering ? {
        complete,
        hint: complete ? '微光聚在一起，我终于能开口了。' : `${glimpse ?? '点亮场景里的微光，找回自己'}（${gathered.length} / ${lights.length}）`,
        controls: (
          <div className={styles.springLights} role="group" aria-label="散落在界隙里的微光">
            {lights.map(({ position }) => (
              <button key={position} type="button" aria-label={`收拢${position}的微光`} aria-pressed={gathered.includes(position)}
                onClick={() => setGathered(previous => previous.includes(position) ? previous : [...previous, position])}>
                <span aria-hidden="true" />
              </button>
            ))}
            {complete && <span className={styles.springGathered} aria-hidden="true" />}
          </div>
        ),
      } : undefined} />
  );
}
