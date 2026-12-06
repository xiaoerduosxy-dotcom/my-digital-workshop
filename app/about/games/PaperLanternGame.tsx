'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type Ref } from 'react';
import { generations } from './events';
import {
  readSave, saveIsTemporary, saveSnapshot, serverSaveSnapshot, subscribeToSave, writeSave,
} from './game-save';
import {
  advance, beginStory, choose, currentEvent, familyEnding, familyOrdinals, focusLabels,
  keepsakeLabels, lastGeneration, milestones, prepareInheritance, statLabels, type Stats, type Story,
} from './story';
import styles from './game.module.css';

const statKeys = Object.keys(statLabels) as (keyof Stats)[];
const choiceNumbers = ['壹', '贰', '叁', '肆'];
const relationshipLabels = { unattached: '尚未相识', courting: '相伴', married: '成亲', single: '旧识' };

function generationLabel(generation: number) {
  return `第${familyOrdinals[generation - 1]}代`;
}

function LanternMark() {
  return (
    <svg width="22" height="25" viewBox="0 0 24 28" fill="none" aria-hidden="true">
      <path d="M12 2v4m0 15v5M7 6h10l3 7-3 8H7l-3-8 3-7Zm4 0-2 7 2 8m2-15 2 7-2 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FamilyStats({ stats }: { stats: Stats }) {
  return (
    <dl className={styles.stats}>
      {statKeys.map(key => (
        <div key={key}>
          <dt>{statLabels[key]}</dt>
          <dd data-debt={key === 'cash' && stats[key] < 0 || undefined}>{stats[key]}</dd>
        </div>
      ))}
    </dl>
  );
}

function Heritage({ story }: { story: Story }) {
  const current = generations[story.generation - 1];
  const friend = story.step > 1 || (story.step === 1 && story.phase === 'result');
  const affection = story.relationship !== 'unattached';
  const people = friend || affection || story.heir;

  return (
    <aside className={styles.sidebar} aria-label="家族资料">
      <section className={`${styles.sideCard} ${styles.desktopStats}`} aria-labelledby="household-heading">
        <div className={styles.sideHeading}>
          <h2 id="household-heading">商家家底</h2>
          <span className={styles.smallSeal} aria-hidden="true">商</span>
        </div>
        <FamilyStats stats={story.stats} />
        {story.stats.cash < 0 && <p className={styles.debtNote}>家资为负，欠款会随交接传下去。</p>}
      </section>

      <section className={styles.sideCard} aria-labelledby="family-heading">
        <div className={styles.sideHeading}><h2 id="family-heading">商氏家谱</h2></div>
        <ol className={styles.lineage}>
          {generations.map((generation, index) => {
            const number = index + 1;
            const active = number === story.generation;
            const ancestor = story.ancestors[index];
            const incoming = number === story.generation + 1 ? story.heir : null;
            return (
              <li key={generation.era} aria-current={active ? 'step' : undefined}>
                <span className={styles.lineageMarker} aria-hidden="true" />
                <span>{generationLabel(number)}</span>
                <strong>{active ? story.name : ancestor?.name ?? incoming?.name ?? '待续'}</strong>
              </li>
            );
          })}
        </ol>
      </section>

      {people && (
        <section className={styles.sideCard} aria-labelledby="relationships-heading">
          <div className={styles.sideHeading}><h2 id="relationships-heading">身边的人</h2></div>
          <dl className={styles.people}>
            {friend && <div><dt>{current.friend}</dt><dd>{story.friendTrust >= 3 ? '挚友' : story.friendTrust > 0 ? '朋友' : '渡口相识'}</dd></div>}
            {affection && <div><dt>{current.beloved}</dt><dd>{relationshipLabels[story.relationship]}</dd></div>}
            {story.heir && <div><dt>{story.heir.name}</dt><dd>{story.heir.relation} · {focusLabels[story.heir.focus]}</dd></div>}
          </dl>
        </section>
      )}

      {story.moments.length > 0 || story.ancestors.length > 0 ? (
        <details className={styles.sideCard}>
          <summary className={styles.detailsHeading}>翻看历代手记</summary>
          {[...story.ancestors, { name: story.name, moments: story.moments }].map((life, index) => (
            <div className={styles.journalLife} key={life.name}>
              <h3>{generationLabel(index + 1)} · {life.name}</h3>
              <ol>
                {life.moments.map(moment => (
                  <li key={moment.step}>
                    <span>{milestones[moment.step].age} 岁 · {moment.event}</span>
                    <p>{moment.choice}</p>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </details>
      ) : null}
    </aside>
  );
}

function MomentCard({ story, headingRef, onChoose, onAdvance, onOpenCover }: {
  story: Story;
  headingRef: Ref<HTMLHeadingElement>;
  onChoose: (index: number) => void;
  onAdvance: () => void;
  onOpenCover: () => void;
}) {
  const milestone = milestones[story.step];
  const moment = story.moments[story.step];
  const passage = story.phase === 'handover' ? prepareInheritance(story) : null;
  const ending = story.phase === 'ending' ? familyEnding(story) : null;
  const event = story.phase === 'choice' ? currentEvent(story) : null;
  const isLastStep = story.step === milestones.length - 1;
  const title = event?.title ?? passage?.heir.name ?? ending?.title ?? moment.event;

  return (
    <article className={styles.moment} aria-labelledby="moment-title">
      <div className={styles.momentMeta}>
        <span>{ending ? '商氏家谱 · 结局' : passage ? `${generationLabel(story.generation + 1)}接掌纸坊` : `${milestone.age} 岁 · ${milestone.label}`}</span>
        {!ending && !passage && <span>第 {story.step + 1} / {milestones.length} 幕</span>}
      </div>
      <h2 id="moment-title" ref={headingRef} tabIndex={-1}>{title}</h2>

      {event && (
        <>
          <p className={styles.storyText}>{event.text}</p>
          <div className={styles.choices} role="group" aria-label="我打算">
            {event.choices.map((choice, index) => (
              <button type="button" key={choice.label} className={styles.choice} onClick={() => onChoose(index)}>
                <span className={styles.choiceNumber} aria-hidden="true">{choiceNumbers[index]}</span>
                <span>{choice.label}</span><span className={styles.choiceArrow} aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        </>
      )}

      {story.phase === 'result' && (
        <>
          <p className={styles.selectedChoice}>{moment.choice}</p>
          <p className={styles.storyText}>{moment.result}</p>
          {Object.keys(moment.changes).length > 0 && (
            <ul className={styles.changes} aria-label="属性变化">
              {statKeys.map(key => {
                const value = moment.changes[key];
                return value ? <li key={key} data-loss={value < 0 || undefined}>{statLabels[key]} {value > 0 ? '+' : '−'}{Math.abs(value)}</li> : null;
              })}
            </ul>
          )}
          <button type="button" className={styles.primary} onClick={onAdvance}>
            {isLastStep ? (story.generation < lastGeneration && story.heir ? '查看传承' : '翻到家谱末页') : '走到下一幕'} <span aria-hidden="true">→</span>
          </button>
        </>
      )}

      {passage && (
        <>
          <p className={styles.storyText}>{passage.heir.name}接过了{story.name}留下的{keepsakeLabels[passage.keepsake]}，也接过了纸坊的钥匙。从下一幕起，你将以{passage.heir.name}的身份继续家谱。</p>
          <div className={styles.inheritance}>
            <h3>随钥匙传下的家底</h3>
            <FamilyStats stats={passage.stats} />
            <p>{passage.heir.relation} · {focusLabels[passage.heir.focus]} · {keepsakeLabels[passage.keepsake]}</p>
          </div>
          <button type="button" className={styles.primary} onClick={onAdvance}>
            成为{passage.heir.name} <span aria-hidden="true">→</span>
          </button>
        </>
      )}

      {ending && (
        <>
          <p className={styles.storyText}>{ending.text}</p>
          <div className={styles.endingNames}>{[...story.ancestors.map(life => life.name), story.name].join('　→　')}</div>
          <button type="button" className={styles.primary} onClick={onOpenCover}>合上家谱</button>
        </>
      )}
    </article>
  );
}

export default function PaperLanternGame() {
  const rawSave = useSyncExternalStore(subscribeToSave, saveSnapshot, serverSaveSnapshot);
  const saved = useMemo(() => readSave(rawSave), [rawSave]);
  const [opened, setOpened] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const coverRef = useRef<HTMLHeadingElement>(null);
  const active = opened ? saved : null;
  const scene = active ? `${active.generation}-${active.step}-${active.phase}` : null;

  useEffect(() => {
    const heading = headingRef.current;
    if (!scene || !heading) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'nearest' });
  }, [scene]);

  function start() {
    writeSave(beginStory());
    setConfirmRestart(false);
    setOpened(true);
  }

  function openCover() {
    setOpened(false);
    window.requestAnimationFrame(() => coverRef.current?.focus());
  }

  function update(transition: (story: Story) => Story) {
    const latest = readSave(saveSnapshot());
    if (!latest) return;
    const next = transition(latest);
    if (next !== latest) writeSave(next);
  }

  return (
    <main className={styles.page} data-playing={Boolean(active)}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/about" className={styles.back}><span aria-hidden="true">←</span> 返回关于我</Link>
          <span className={styles.headerBrand}><LanternMark />纸灯传家</span>
          {active ? <button className={styles.coverButton} type="button" onClick={openCover}>回到封面</button>
            : <span className={styles.headerCategory}>小游戏</span>}
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="family-game-title">
        <Image src="/games/paper-lantern-workshop.webp" alt="" fill preload sizes="100vw" className={styles.heroImage} />
        <div className={styles.heroContent}>
          <p className={styles.heroLabel}>
            <span aria-hidden="true" />
            {active ? `${generationLabel(active.generation)} · ${generations[active.generation - 1].era}` : '商氏家谱'}
          </p>
          <h1 id="family-game-title" ref={coverRef} tabIndex={-1}>{active ? active.name : '纸灯传家'}</h1>
          {active ? (
            <p className={styles.heroText}>{active.origin ? `从${active.origin.predecessor}手中接过${keepsakeLabels[active.origin.keepsake]}` : '十八岁那年，我接下了渡口的造纸坊。'}</p>
          ) : (
            <>
              <p className={styles.heroText}>我接过一间欠着账的纸坊。<br />多年以后，我也会把钥匙留给后来的人。</p>
              <div className={styles.actions}>
                {saved ? (
                  <>
                    <button type="button" className={styles.primary} onClick={() => setOpened(true)}>
                      {saved.phase === 'ending' ? '重读家谱' : '继续家谱'} <span aria-hidden="true">→</span>
                    </button>
                    {!confirmRestart && <button type="button" className={styles.textButton} onClick={() => setConfirmRestart(true)}>新开一局</button>}
                  </>
                ) : (
                  <button type="button" className={styles.primary} onClick={start}>翻开家谱 <span aria-hidden="true">→</span></button>
                )}
              </div>
              {confirmRestart && saved && (
                <div className={styles.restart} role="group" aria-label="确认新开一局">
                  <p>新开一局会覆盖现有家谱。</p>
                  <button type="button" className={styles.textButton} onClick={start}>覆盖存档</button>
                  <button type="button" className={styles.textButton} onClick={() => setConfirmRestart(false)}>取消</button>
                </div>
              )}
              {saved && !confirmRestart && (
                <p className={styles.savePreview}>{generationLabel(saved.generation)} · {saved.name} · {saved.phase === 'ending' ? '已完结' : `${milestones[saved.step].age} 岁`}</p>
              )}
            </>
          )}
        </div>
      </section>

      {active ? (
        <div className={styles.board}>
          <div className={styles.playColumn}>
            <ol className={styles.progress} aria-label="此生进度">
              {milestones.map(({ label, age }, index) => (
                <li key={label} aria-current={index === active.step ? 'step' : undefined}
                  data-past={index < active.step || undefined} title={`${age} 岁`}>
                  <span className={styles.progressDot} aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ol>
            <section className={styles.mobileStats} aria-label="商家家底">
              <FamilyStats stats={active.stats} />
              {active.stats.cash < 0 && <p className={styles.debtNote}>家资为负，欠款会随交接传下去。</p>}
            </section>
            <MomentCard story={active} headingRef={headingRef} onOpenCover={openCover}
              onChoose={index => update(story => choose(story, index, active.generation, active.step))}
              onAdvance={() => update(story => advance(story, active.generation, active.step, active.phase))} />
            <p className={styles.saveStatus}>{saveIsTemporary() ? '浏览器存储不可用，此局暂存在当前页面。' : '进度已保存在此浏览器'}</p>
          </div>
          <Heritage story={active} />
        </div>
      ) : (
        <section className={styles.introduction} aria-labelledby="game-intro">
          <div className={styles.introMark}><LanternMark /></div>
          <div>
            <h2 id="game-intro">一间纸坊，三代人</h2>
            <p>从商既明十八岁那年开始。你可以交朋友、成家、养育孩子，也可以把手艺教给族人或徒弟。每一代留下的人情、手艺和托付，都是下一代的开局。</p>
          </div>
          <span className={styles.localLabel}>单人文字养成 · 浏览器存档</span>
        </section>
      )}
    </main>
  );
}
