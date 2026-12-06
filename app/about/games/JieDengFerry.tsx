import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { FerryActivity } from './JieDengActivity';
import {
  dailyActions, familyActions, familyAges, ferryDay, ferryDays, ferryIncome, ferryPhase, ferryTrips,
  handoverGuidance, handoverMissing, handovers, projectMissing, projects, successionMissing, successions, terraceGuest, visitLocked, visits,
  type DailyActionId, type FerryMove, type FerryRun, type Household, type ProjectId, type SuccessionId, type VisitId,
} from './jie-deng-ferry';
import { beatClip, ferryDrama, type DramaScene } from './jie-deng-drama';
import { temporarySave } from './jie-deng-save';
import { art, Avatar, Backdrop, SceneCast } from './jie-deng-visuals';
import { cast, endings, locations, scenes, type CastId, type EndingId } from './jie-deng-world';
import styles from './jie-deng.module.css';

type Props = {
  run: FerryRun;
  onMove: (move: FerryMove) => void;
  onAdvance: () => void;
  onProfile: (id: CastId) => void;
  onReplay: (clip: string) => void;
  onJournal: () => void;
};

const visitIds = Object.keys(visits) as VisitId[];
const actionIds = Object.keys(dailyActions) as DailyActionId[];
const rescueActions = ['work', 'help'] satisfies DailyActionId[];
const familyActionIds = Object.keys(familyActions) as Extract<FerryMove, { kind: 'raise' }>['id'][];

export function FerryDramaStage({ scene, line, onAdvance, onProfile, onReplay, endLabel = scene.next, interaction }: {
  scene: DramaScene; line: number; onAdvance: Props['onAdvance']; onProfile: Props['onProfile']; onReplay: Props['onReplay']; endLabel?: string;
  interaction?: { controls: ReactNode; hint: string; complete: boolean };
}) {
  const beat = scene.beats[line];
  const title = beat.title ?? scene.title;
  const place = beat.place ?? scene.place;
  const venue = locations[place];
  const actor = beat.speaker === 'narrator' ? null : cast[beat.speaker];
  const clip = beatClip(beat);
  const last = line === scene.beats.length - 1;
  const interactive = Boolean(interaction);
  const titleId = useId();
  const hintId = useId();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [title, interactive]);

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== ' ' || event.defaultPrevented || event.repeat || (interaction && !interaction.complete)
      || (event.target instanceof HTMLElement && event.target.closest('button, a, input, [contenteditable]'))) return;
    event.preventDefault();
    onAdvance();
  }

  return (
    <section className={styles.play} aria-labelledby={titleId} onKeyDown={handleKeys}>
      <article className={`${styles.stage} ${styles.dramaStage}`} data-place={place} data-interactive-shot={interactive || undefined}>
        <Backdrop key={`drama-backdrop-${place}`} place={place} priority />
        <div className={styles.stageShade} aria-hidden="true" />
        {beat.effect === 'boundary' && <div className={styles.boundaryLight} aria-hidden="true" />}
        <header className={styles.locationBadge}>
          <span aria-hidden="true">◇</span>
          <div><h1 id={titleId} ref={heading} tabIndex={-1}>{title}</h1><p>{beat.placeLabel ?? venue.name}</p></div>
        </header>
        <SceneCast key={`drama-cast-${place}`} ids={beat.cast ?? scene.cast} speaking={beat.speaker}
          memory={scene.cast.includes('xuanmo') && place === 'archive'} onProfile={onProfile} />
        {interaction?.controls}
        <div className={`${styles.dialogue} ${styles.dramaDialogue}`}>
          <div className={styles.speakerTag} style={{ '--speaker-color': actor?.color } as CSSProperties}>
            {beat.speaker === 'narrator' || beat.speakerLabel ? <span aria-hidden="true">◇</span> : <Avatar id={beat.speaker} className={styles.speakerFace} />}
            {beat.speakerLabel ?? actor?.name ?? '旁白'}
          </div>
          <div className={styles.dialogueLive} aria-live="polite" aria-atomic="true">
            <p className={styles.line} key={line}>{beat.text}</p>
          </div>
          <div className={styles.dialogueFooter}>
            <div className={styles.dialogueTools}>
              {scene.beats.length > 1 && !beat.action && (
                <span aria-label={`第 ${line + 1} 段，共 ${scene.beats.length} 段`}>{line + 1} / {scene.beats.length}</span>
              )}
              {clip && <button className={styles.replayNarration} type="button" onClick={() => onReplay(clip)}>重听旁白</button>}
              {interaction && <span className={styles.interactionHint} id={hintId} role="status">{interaction.hint}</span>}
            </div>
            <button className={styles.continueButton} type="button" onClick={onAdvance}
              disabled={interaction && !interaction.complete} aria-describedby={interaction ? hintId : undefined}>
              {beat.action ?? (last ? endLabel : '继续')} <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}

function FerryChoices({ options }: { options: { id: string; name: string; detail: string; missing: string; guidance?: string; choose: () => void }[] }) {
  return (
    <div className={styles.decisionChoices}>
      {options.map(option => (
        <button key={option.id} type="button" disabled={Boolean(option.missing)} onClick={option.choose}>
          <span aria-hidden="true">◇</span>
          <span><strong>{option.name}</strong><small>{option.detail}</small>
            {option.missing && <small className={styles.choiceGrowth}>{option.missing}</small>}
            {option.missing && option.guidance && <small>{option.guidance}</small>}
          </span>
          <span aria-hidden="true">↗</span>
        </button>
      ))}
    </div>
  );
}

function FamilyPanel({ run, family, onMove, onJournal }: {
  run: FerryRun; family: Household; onMove: Props['onMove']; onJournal: Props['onJournal'];
}) {
  const age = familyAges[family.period];
  const outcome = family.succession && successions[family.succession];
  const ready = family.period === familyAges.length - 1;
  const trips = ferryTrips(run);
  const growingUp = age === 6
    ? '孩子已经会顺着石阶跑到渡口，最爱蹲在岸边看船工拴绳。'
    : family.skill > family.trust
      ? '孩子能和晏安一起辨水势了，哪段水看着平静、底下却走得急，也能说出个所以然。'
      : family.trust
        ? '孩子已能叫出大半个船班的名字，船工忙不过来时，也会喊孩子帮忙递绳。'
        : '孩子帮家里记起了账，一笔一笔算着，问什么时候才攒得出一条新船。';
  const options = (Object.keys(successions) as SuccessionId[]).map(id => {
    const plan = successions[id];
    return {
      id, name: plan.name,
      detail: id === 'expand' ? '家底 12 两、船艺 2 · 每天 +2 班' : id === 'crew' ? '人脉 2 · 每天 +1 班' : '沿用已有船班，留住全部家底',
      missing: successionMissing(family, id), choose: () => onMove({ kind: 'succeed', id }),
    };
  });

  return (
    <section className={styles.ferryPanel} aria-labelledby="family-title">
      <header>
        <p className={styles.profileKicker}>家族传承</p>
        <h2 id="family-title">{outcome ? outcome.name : age === 0 ? '家里添了个孩子' : `孩子 ${age} 岁了`}</h2>
        <p>{outcome ? outcome.result : age === 0
          ? '复航几载，晏安和陆青崖成了家。渡口的值守报酬，成了养孩子的家用。'
          : ready ? '孩子已经长大。看看这些年攒下的家底、船艺和人脉，能把渡口办成什么样。'
            : growingUp}</p>
      </header>
      <ol className={styles.ferryCalendar} aria-label="孩子的成长阶段">
        {familyAges.map((year, index) => (
          <li key={year} data-complete={index < family.period || undefined} aria-current={age === year ? 'step' : undefined}>
            {year === 0 ? '出生' : year === 18 ? '18 岁 · 接班' : `${year} 岁`}
          </li>
        ))}
      </ol>
      <dl className={styles.familyMetrics} aria-label="下一代状态">
        <div><dt>家底</dt><dd>{family.savings}</dd></div>
        <div><dt>船艺</dt><dd>{family.skill}</dd></div>
        <div><dt>人脉</dt><dd>{family.trust}</dd></div>
      </dl>
      {outcome ? (
        <>
          <p className={styles.ferryHint}>下一代每天开 {trips + outcome.trips} 班船，留下 {family.savings} 两。</p>
          <button className={styles.outlineButton} type="button" onClick={onJournal}>查看两代人的手记</button>
        </>
      ) : ready ? <FerryChoices options={options} /> : (
        <>
          <p className={styles.ferryHint}>每个成长阶段领 {trips} 两值守报酬。船艺达到 2、家底存到 12 两，可以添船。</p>
          <div className={styles.ferryActions}>
            {familyActionIds.map(id => {
              const action = familyActions[id];
              const short = action.spend - family.savings;
              return (
                <button key={id} type="button" disabled={short > 0} onClick={() => onMove({ kind: 'raise', id })}>
                  <strong>{action.name}</strong><small>{short > 0 ? `还差 ${short} 两` : action.detail}</small>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

export function FerryStage({ run, onMove, onAdvance, onProfile, onReplay, onJournal }: Props) {
  const day = ferryDay(run);
  const today = ferryDays[day - 1];
  const helpingChild = run.opening === 'riverbank' && day <= 3;
  const scene = scenes[helpingChild ? 'ferry' : today.scene];
  const phase = ferryPhase(run);
  const ready = phase === 'repair' || phase === 'handover';
  const [outing, setOuting] = useState<{ day: number; phase: typeof phase; place: VisitId } | null>(null);
  const [activity, setActivity] = useState<{ day: number; id: DailyActionId } | null>(null);
  const decision = useRef<HTMLDialogElement>(null);
  const drama = ferryDrama(run);

  if (drama && run.storyLine < drama.beats.length) {
    return <FerryDramaStage scene={drama} line={run.storyLine} onAdvance={onAdvance} onProfile={onProfile} onReplay={onReplay} />;
  }

  const activeVisit = !run.ending && outing?.day === day && outing.phase === phase ? outing.place : null;
  const place = activeVisit ?? (ready || run.ending ? 'ferry' : scene.place);
  const venue = locations[place];
  const recent = run.entries.at(-1);
  const income = ferryIncome(run);
  const ending = run.ending ? endings[run.ending] : null;
  const clip = run.ending ? endings[run.ending].clip : null;
  const locationNote = activeVisit ? '走访' : run.household ? '复航多年后' : ending ? '清晨 · 渡船复航'
    : phase === 'handover' ? '复航前的交接' : helpingChild ? '有人在等船' : today.title;

  const castHere: CastId[] = activeVisit === 'terrace' ? [terraceGuest(run), 'yanan']
    : activeVisit === 'archive' ? ['wenyan', 'yanan']
      : activeVisit === 'gate' || run.household ? ['lu', 'yanan']
        : activeVisit === 'ferry' ? ['yanan'] : helpingChild && day === 2 ? ['wenyan', 'yanan'] : scene.cast;
  const options = phase === 'repair' ? (Object.keys(projects) as ProjectId[]).map(id => {
    const project = projects[id];
    const repairDetail = `${project.cost ? `花 ${project.cost} 两` : '不花钱'}${id === 'channel' ? '，需查到旧航道' : ''} · 之后每天进账 ${project.income} 两 · 复航基础 ${project.trips} 班`;
    return {
      id, name: project.name,
      detail: helpingChild && id === 'channel'
        ? `花 ${project.cost} 两，今天就送孩子和等船的村民过河。之后每天进账 ${project.income} 两，复航基础 ${project.trips} 班。`
        : repairDetail,
      missing: projectMissing(run, id), choose: () => onMove({ kind: 'project', id }),
    };
  }) : (Object.keys(handovers) as EndingId[]).map(id => {
    const plan = handovers[id];
    const requirement = plan.skill ? `${plan.skill} 点本事` : `${plan.trust} 点信任`;
    return {
      id, name: plan.name, detail: plan.cost ? `需 ${requirement}，一次付 ${plan.cost} 两。复航后每天多开 ${plan.trips} 班船。` : '保留剩下的银两，按现有船班复航',
      missing: handoverMissing(run, id), guidance: handoverGuidance(run, id), choose: () => onMove({ kind: 'ending', id }),
    };
  });

  const briefing = run.household ? '渡口依然每天开船。孩子长大的每一步，都会用到你们在这里攒下的东西。'
    : ending?.text ?? (activeVisit
      ? (run.visits[activeVisit] ? '在这里的收获已记进手记。' : venue.focus)
      : '');
  const dailyNote = helpingChild && run.clue
    ? day === 3 ? '水快退到浮标下了。今天做完手头的事，就能花 4 两请船工送孩子回家。'
      : '浅水路已经找到了。再等一晚，水退到浮标下，就能花 4 两请船工送孩子回家。'
    : today.note;

  return (
    <section className={styles.play} aria-labelledby="ferry-title">
      <header className={styles.ferryHeader}>
        <div>
          <h1 id="ferry-title">{run.household ? '白沙坳的下一代' : '白沙坳复航'}</h1>
          <p>{run.household ? '从出生到接班' : ending ? '首班渡船已经出发' : `第 ${day} 天，共 ${ferryDays.length} 天`}</p>
        </div>
        {!run.household && (
          <ol className={styles.ferryCalendar} aria-label="复航日程">
            {ferryDays.map(({ scene: id }, index) => (
              <li key={id} data-complete={index < run.workedDays || undefined} aria-current={!ending && day === index + 1 ? 'step' : undefined}>
                <span>{index + 1}</span>{index === 2 ? '救渡口' : index === 5 ? '定船班' : null}
              </li>
            ))}
          </ol>
        )}
        {!run.household && (
          <dl className={styles.ferryResources} aria-label="经营资源">
            <div><dt>银两</dt><dd>{run.silver}</dd></div>
            <div><dt>本事</dt><dd>{run.skill}</dd></div>
            <div><dt>信任</dt><dd>{run.trust}</dd></div>
          </dl>
        )}
      </header>

      {!ending && (
        <nav className={styles.ferryPlaces} aria-label="可前往的地点">
          <button type="button" aria-pressed={!activeVisit} onClick={() => setOuting(null)}>今日差事</button>
          {visitIds.map(id => (
            <button key={id} type="button" aria-pressed={activeVisit === id} disabled={day < visits[id].from}
              onClick={() => setOuting({ day, phase, place: id })}>{locations[id].name}
              {day < visits[id].from && <small>第 {visits[id].from} 天</small>}
            </button>
          ))}
        </nav>
      )}

      <div className={styles.ferryLayout}>
        <article className={`${styles.stage} ${styles.ferryStage}`} data-place={place} aria-labelledby="ferry-place">
          <Backdrop key={`backdrop-${place}`} place={place} priority={!activeVisit} />
          <div className={styles.stageShade} aria-hidden="true" />
          <header className={styles.locationBadge}><span aria-hidden="true">◇</span><div><h2 id="ferry-place">{venue.name}</h2>
            <p>{locationNote}</p>
          </div></header>
          <SceneCast key={`cast-${activeVisit ?? today.scene}`} ids={castHere} speaking={activeVisit ? castHere[0] : 'yanan'}
            memory={!activeVisit && today.scene === 'memory'} onProfile={onProfile} />
          {activeVisit && (
            <button type="button" className={styles.hotspot} data-position="right" disabled={Boolean(visitLocked(run, activeVisit))}
              onClick={() => onMove({ kind: 'visit', id: activeVisit })}>
              {visitLocked(run, activeVisit) || visits[activeVisit].action}
            </button>
          )}
          {briefing && <div className={styles.ferryCaption}>
            <p>{briefing}</p>
            {clip && !activeVisit && !run.household && (
              <button type="button" className={styles.replayNarration} onClick={() => onReplay(clip)}>重听旁白</button>
            )}
          </div>}
        </article>

        <div className={styles.ferryControls}>
          {run.household ? <FamilyPanel run={run} family={run.household} onMove={onMove} onJournal={onJournal} /> : (
            <section className={styles.ferryPanel} aria-labelledby="ferry-actions-title">
              <header>
                <p className={styles.profileKicker}>{ending ? '渡口结算' : `每天领 ${income} 两`}</p>
                <h2 id="ferry-actions-title">{ending ? ending.name : phase === 'repair' ? '怎么救渡口？' : phase === 'handover' ? '复航后由谁来管？' : helpingChild ? '给孩子准备一条船' : '今天做什么？'}</h2>
                {!ending && <p>{phase === 'daily' ? dailyNote : phase === 'repair'
                  ? '今天的活已经做完。花钱抢修，或先安顿村民。你的安排会改变接下来每天的收入。'
                  : '裂口已经封住。现在可以用攒下的银两、本事或信任安排复航后的船班。'}</p>}
              </header>

              {phase === 'daily' && (
                <>
                  <div className={styles.ferryActions}>
                    {(helpingChild ? rescueActions : actionIds).map(id => {
                      const paused = id === 'escort' && run.escortPausedOn === day;
                      return (
                        <button key={id} type="button" disabled={paused} onClick={() => setActivity({ day, id })}>
                          <strong>{dailyActions[id].name}</strong><small>{paused ? '商队今日停工' : dailyActions[id].detail}</small>
                        </button>
                      );
                    })}
                  </div>
                  {!helpingChild && <p className={styles.ferryHint}>{day <= 3
                    ? '第 3 天，8 两可修主码头。查到旧航道后，4 两就能让小船先过河。'
                    : '第 6 天，独自接管需要本事 3、银两 8。与陆青崖搭班需要信任 3、银两 6。'}</p>}
                  {!helpingChild && run.trust < handovers.shared.trust && (
                    <p className={styles.ferryHint}>想和陆青崖搭班，需要 3 点信任。每完成一次「帮船工理货」加 1 点。</p>
                  )}
                </>
              )}

              {ready && (
                <button type="button" className={styles.goldButton} onClick={() => decision.current?.showModal()}>
                  {phase === 'repair' ? '安排渡口救急' : '安排复航船班'} <span aria-hidden="true">→</span>
                </button>
              )}
              {run.ending && (
                <>
                  <p className={styles.ferryOutcome}>每天 <strong>{ferryTrips(run)}</strong> 班 · 首周 <strong>{ferryTrips(run) * 7}</strong> 班 · 余下银两 <strong>{run.silver}</strong></p>
                  <p className={styles.ferryHint}>{run.project && projects[run.project].name}，{handovers[run.ending].result}</p>
                  {run.ending === 'shared' && <button type="button" className={styles.goldButton} onClick={() => onMove({ kind: 'family' })}>成家，继续养下一代 <span aria-hidden="true">→</span></button>}
                  <button type="button" className={styles.outlineButton} onClick={onJournal}>翻看手记</button>
                </>
              )}
            </section>
          )}
          <div className={styles.ferryActivity} role="status">
            {recent ? <><strong>{recent.when} · {recent.title}</strong>{(!ending || (run.household && !run.household.succession)) && <p>{recent.detail}</p>}</>
              : <p>第 1 天的 {income} 两已经到账。走访和聊天不会用掉当天的行动。</p>}
          </div>
        </div>
      </div>
      <p className={styles.saveNotice}>{temporarySave() ? '当前无法写入浏览器存档' : '经营进度已存于此浏览器'}</p>

      {phase === 'daily' && activity?.day === day && (
        <FerryActivity key={activity.id} action={activity.id} run={run} onExit={() => setActivity(null)} onSettle={move => {
          setActivity(null);
          onMove(move);
        }} />
      )}

      {ready && (
          <dialog ref={decision} className={styles.decision} data-place="ferry"
            style={{ '--decision-image': `url("${art('ferry')}")` } as CSSProperties} aria-labelledby="ferry-decision">
          <div className={styles.decisionInner}>
            <div className={styles.decisionHeader}>
              <span className={styles.profileKicker}>银两 {run.silver} · 本事 {run.skill} · 信任 {run.trust}</span>
              <button className={styles.modalClose} type="button" aria-label="返回场景" onClick={() => decision.current?.close()}>×</button>
            </div>
            <div className={styles.decisionTitle}><h2 id="ferry-decision">{phase === 'repair' ? '第 3 天 · 渡口救急' : '第 6 天 · 决定由谁接班'}</h2></div>
            <FerryChoices options={options} />
          </div>
        </dialog>
      )}
    </section>
  );
}

export function FerryJournal({ run }: { run: FerryRun }) {
  return (
    <section className={styles.library} aria-labelledby="ferry-journal-title">
      <header className={styles.libraryHeader}><h1 id="ferry-journal-title">渡口手记</h1></header>
      {run.entries.length === 0 ? <p className={styles.emptyJournal}>今天做过的事和路上遇到的熟人，会记在这里。</p> : (
        <div className={styles.journalEntries}>
          {run.entries.map((entry, index) => (
            <article key={index} className={styles.journalEntry}>
              <p className={styles.profileKicker}>{entry.when}</p>
              <h2>{entry.title}</h2>
              <p>{entry.detail}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
