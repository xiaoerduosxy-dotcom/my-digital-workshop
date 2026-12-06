'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from 'react';
import { FerryDramaStage, FerryJournal, FerryStage } from './JieDengFerry';
import { SpringChapter } from './JieDengSpring';
import { beatClip, ferryBeat, prologue } from './jie-deng-drama';
import { musicSource, narrationClip, useJieDengAudio } from './jie-deng-audio';
import { applyFerryMove, ferryCharacterProgress, startFerry, type FerryMove, type FerryRun } from './jie-deng-ferry';
import { decodeFerrySave, decodeSave, getSave, getServerSave, getStorySave, save, saveFerry, subscribe, temporarySave } from './jie-deng-save';
import { characterRelation, dialogueText, ferryStatus, growthChanges, growthLabels, inspectScene, lastChoice, makeChoice, nextLine, sceneLines, wasMet, type CharacterProgress, type GameState } from './jie-deng-story';
import { art, Avatar, Backdrop, SceneCast, type LocationId } from './jie-deng-visuals';
import { cast, castIds, chapters, endings, inheritance, locations, locationIds, scenes, type CastId } from './jie-deng-world';
import styles from './jie-deng.module.css';

type Pane = 'cover' | 'spring' | 'ferry' | 'story' | 'prologue' | 'cast' | 'locations' | 'journal';

function PortraitTile({ id, state, selected, onClick }: { id: CastId; state: CharacterProgress | null; selected?: boolean; onClick: () => void }) {
  const actor = cast[id];
  return (
    <button className={styles.portraitTile} style={{ '--character-color': actor.color } as CSSProperties}
      type="button" aria-pressed={selected} onClick={onClick}>
      <Avatar id={id} className={styles.tileFace} />
      <span className={styles.tileText}><strong>{actor.name}</strong><small>{actor.deityTitle}</small></span>
      {state && wasMet(state, id) && <span className={styles.metDot} title="已在剧情中见到" aria-label="已在剧情中见到" />}
    </button>
  );
}

function appearance(state: CharacterProgress | null, id: CastId) {
  if (!state) return '尚未在剧情中出场';
  const scene = scenes[state.scene];
  if (scene.actor === id) return '当前视角';
  if (scene.cast.includes(id)) return id === 'xuanmo' ? '回忆中的师父' : '当前在场';
  if (id === 'xuanmo' && wasMet(state, id)) return '已离去 · 留在晏安的回忆里';
  return wasMet(state, id) ? '已在剧情中出场' : '尚未在剧情中出场';
}

function revealPreview(element: HTMLElement | null) {
  if (element && element.getBoundingClientRect().top < 0) element.scrollIntoView({ block: 'start' });
}

function CharacterGallery({ selected, state, onSelect }: { selected: CastId; state: CharacterProgress | null; onSelect: (id: CastId) => void }) {
  const [heard, setHeard] = useState<CastId | null>(null);
  const profileRef = useRef<HTMLElement>(null);
  const actor = cast[selected];

  return (
    <section className={styles.library} aria-labelledby="cast-title">
      <header className={styles.libraryHeader}>
        <p>《吉日》系列</p>
        <h1 id="cast-title">人物志</h1>
      </header>
      <div className={styles.castLayout}>
        <div className={styles.castPicker} aria-label="选择角色">
          {castIds.map(id => <PortraitTile key={id} id={id} state={state} selected={selected === id}
            onClick={() => { setHeard(null); onSelect(id); window.requestAnimationFrame(() => revealPreview(profileRef.current)); }} />)}
        </div>
        <article key={selected} ref={profileRef} className={styles.profileCard} style={{ '--character-color': actor.color } as CSSProperties} aria-labelledby="profile-name">
          <div className={styles.profileArt}>
            <Image src={art(selected)} alt={`${actor.name}立绘`} width={512} height={1016} unoptimized />
          </div>
          <div className={styles.profileCopy}>
            <p className={styles.profileKicker}>{actor.deityTitle}</p>
            <h2 id="profile-name">{actor.name}</h2>
            <p className={styles.profileBio}>{actor.bio}</p>
            <dl className={styles.profileStatus}>
              <div><dt>擅长</dt><dd>{actor.domain}</dd></div>
              <div><dt>关系</dt><dd>{characterRelation(state, selected)}</dd></div>
              <div><dt>状态</dt><dd>{appearance(state, selected)}{state?.bonds[selected] ? ` · 羁绊 ${state.bonds[selected]}` : ''}</dd></div>
            </dl>
            <p className={styles.composition}>{actor.composition}</p>
            <button className={styles.outlineButton} type="button" onClick={() => setHeard(heard === selected ? null : selected)} aria-expanded={heard === selected}>
              {heard === selected ? '收起对白' : '读一句对白'} <span aria-hidden="true">↗</span>
            </button>
            {heard === selected && <blockquote className={styles.profileQuote}>「{actor.cue}」</blockquote>}
          </div>
        </article>
      </div>
    </section>
  );
}

function LocationGallery({ selected, onSelect }: { selected: LocationId; onSelect: (id: LocationId) => void }) {
  const locationRef = useRef<HTMLElement>(null);
  const place = locations[selected];
  return (
    <section className={styles.library} aria-labelledby="locations-title">
      <header className={styles.libraryHeader}>
        <p>东山至西境</p>
        <h1 id="locations-title">场景</h1>
      </header>
      <div className={styles.locationsLayout}>
        <div className={styles.locationPicker} aria-label="选择场景">
          {locationIds.map(id => (
            <button key={id} className={styles.locationTile} type="button" aria-pressed={selected === id}
              onClick={() => { onSelect(id); window.requestAnimationFrame(() => revealPreview(locationRef.current)); }}>
              <Backdrop place={id} />
              <span><small>{locations[id].chapter}</small><strong>{locations[id].name}</strong></span>
            </button>
          ))}
        </div>
        <article key={selected} ref={locationRef} className={styles.locationPreview} aria-labelledby="location-name">
          <Backdrop place={selected} />
          <div className={styles.locationCopy}>
            <p className={styles.profileKicker}>{place.chapter} / {place.time}</p>
            <h2 id="location-name">{place.name}</h2>
            <p>{place.focus}</p>
            <p className={styles.locationDetail}>{place.detail}</p>
          </div>
        </article>
      </div>
    </section>
  );
}

function Cover({ run, progress, hasStory, onSpring, onStart, onContinue, onPrologue, onOldStory, onCast, onLocation }: {
  run: FerryRun | null; progress: CharacterProgress | null; hasStory: boolean;
  onSpring: () => void; onStart: () => void; onContinue: () => void; onPrologue: () => void; onOldStory: () => void;
  onCast: (id: CastId) => void; onLocation: (id: LocationId) => void;
}) {
  const [restart, setRestart] = useState(false);
  return (
    <div className={styles.cover}>
      <section className={styles.hero} aria-labelledby="game-name">
        <Backdrop place="terrace" priority />
        <div className={styles.heroGrain} aria-hidden="true" />
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span aria-hidden="true">✧</span> 改编自《吉日》系列</p>
          <h1 id="game-name">界灯纪</h1>
          <p className={styles.heroDescription}>长衡听见界隙里传来一点动静。<br />那个刚醒、还不知道自己叫什么的神，是你。</p>
          <div className={styles.heroActions}>
            <button className={styles.goldButton} type="button" onClick={onSpring}>开始《等春》 <span aria-hidden="true">→</span></button>
            <button className={styles.outlineButton} type="button" onClick={run ? onContinue : onStart}>{run ? '继续渡口篇' : '试玩渡口篇'}</button>
            {run && <button className={styles.outlineButton} type="button" aria-expanded={restart} onClick={() => setRestart(!restart)}>新开渡口篇</button>}
            {run && <button className={styles.outlineButton} type="button" onClick={onPrologue}>渡口序幕</button>}
            {hasStory && <button className={styles.outlineButton} type="button" onClick={onOldStory}>旧版剧情存档</button>}
          </div>
          {restart && (
            <div className={styles.restart}>
              <p>新开一局会覆盖当前的渡口经营进度。</p>
              <button className={styles.outlineButton} type="button" onClick={() => { setRestart(false); onStart(); }}>覆盖经营存档</button>
              <button className={styles.outlineButton} type="button" onClick={() => setRestart(false)}>取消</button>
            </div>
          )}
        </div>
        <button className={styles.heroCharacter} type="button" onClick={() => onCast('yanan')} aria-label="查看晏安的人物卡">
          <Image src={art('yanan')} alt="" width={512} height={1016} unoptimized />
          <span className={styles.heroName}>{cast.yanan.name} · {cast.yanan.deityTitle} <span aria-hidden="true">↗</span></span>
        </button>
      </section>
      <section className={styles.coverRoster} aria-labelledby="cover-cast">
        <header><h2 id="cover-cast">人物</h2><span>点击立绘查看状态卡</span></header>
        <div className={styles.rosterGrid}>
          {castIds.map(id => <PortraitTile key={id} id={id} state={progress} onClick={() => onCast(id)} />)}
        </div>
      </section>
      <section className={styles.coverPlaces} aria-labelledby="cover-locations">
        <header><h2 id="cover-locations">故事所至</h2></header>
        <div className={styles.placesGrid}>
          {locationIds.map(id => (
            <button className={styles.locationTile} type="button" key={id} onClick={() => onLocation(id)}>
              <Backdrop place={id} />
              <span><small>{locations[id].chapter}</small><strong>{locations[id].name}</strong></span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stage({ state, update, onProfile, onJournal, onReplay }: {
  state: GameState; update: (transition: (current: GameState) => GameState) => void;
  onProfile: (id: CastId) => void; onJournal: () => void; onReplay: (clip: string) => void;
}) {
  const scene = scenes[state.scene];
  const location = locations[scene.place];
  const option = lastChoice(state);
  const ready = !option && state.line === scene.lines.length && !state.ending;
  const lines = sceneLines(state);
  const line = lines[Math.min(state.line, lines.length - 1)];
  const character = line.speaker === 'narrator' ? null : cast[line.speaker];
  const ending = state.ending ? endings[state.ending] : null;
  const endingReason = state.ending === 'recorded' && state.stats.boundary === 4
    ? '你练出了 4 点本事，还看过门纹，知道去哪里检查是否漏水。'
    : ending?.reason;
  const clip = narrationClip(state);
  const activeChoiceRef = useRef<HTMLDialogElement>(null);
  const noteButton = useRef<HTMLButtonElement>(null);
  const noteClose = useRef<HTMLButtonElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  const [objectScene, setObjectScene] = useState<GameState['scene'] | null>(null);
  const note = objectScene === state.scene ? scene.object : undefined;
  const hadInspected = state.discovered.includes(state.scene);

  useEffect(() => {
    const modal = activeChoiceRef.current;
    if (ready && modal && !modal.open) modal.showModal();
    return () => { if (modal?.open) modal.close(); };
  }, [ready, state.scene]);

  useEffect(() => {
    if (note) noteClose.current?.focus({ preventScroll: true });
  }, [note]);

  function openChoice() {
    if (!activeChoiceRef.current?.open) activeChoiceRef.current?.showModal();
  }

  function closeChoice() {
    activeChoiceRef.current?.close();
    continueButton.current?.focus({ preventScroll: true });
  }

  function advance() {
    if (ready) openChoice();
    else update(nextLine);
  }

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.repeat || event.key !== ' ' || note || ending || activeChoiceRef.current?.open
      || (event.target instanceof HTMLElement && event.target.closest('button, a, input, dialog, [contenteditable]'))) return;
    event.preventDefault();
    advance();
  }

  return (
    <section className={styles.play} onKeyDown={handleKeys} aria-label="剧情">
      <div className={styles.playMeta}>
        <ol className={styles.chapterTrack} aria-label="章节">
          {chapters.map((chapter, index) => <li key={chapter} aria-current={scene.chapter === index ? 'step' : undefined} data-complete={scene.chapter > index || undefined}><span aria-hidden="true">◇</span>{chapter}</li>)}
        </ol>
        <span className={styles.perspective}><span aria-hidden="true">◈</span> {cast[scene.actor].name}的视角</span>
      </div>
      <div className={styles.objective}>
        <span>目标 <strong>让白沙坳重新通船</strong></span>
        <span>{ferryStatus(state)}</span>
      </div>
      <div className={styles.playLayout}>
        <article className={styles.stage} data-place={scene.place} data-resolution={state.scene === 'gate' ? option?.id : undefined} aria-labelledby="stage-title">
          <Backdrop key={`backdrop-${scene.place}`} place={scene.place} />
          <div className={styles.stageShade} aria-hidden="true" />
          {state.scene === 'gate' && option && <div className={styles.gateLight} aria-hidden="true" />}
          <header className={styles.locationBadge}>
            <span aria-hidden="true">◇</span>
            <div><h1 id="stage-title">{location.name}</h1><p>{state.scene === 'memory' ? '旧录中的回忆' : scene.title}</p></div>
          </header>
          <span className={styles.weather}>{location.time}</span>
          <SceneCast key={state.scene} ids={scene.cast} speaking={line.speaker} memory={state.scene === 'memory'} onProfile={onProfile} />

          {scene.object && !ending && (
            <button ref={noteButton} className={styles.hotspot} type="button" data-position={scene.object.position}
              aria-expanded={Boolean(note)} onClick={() => {
                update(inspectScene);
                setObjectScene(state.scene);
              }}>
              <span aria-hidden="true">✧</span>{scene.object.label}{hadInspected && <small>已查看</small>}
            </button>
          )}

          <div className={styles.dialogue} data-ending={Boolean(ending) || undefined}>
            {ending ? (
              <>
                <div className={styles.speakerTag}><span aria-hidden="true">✧</span> 结局</div>
                <h2 className={styles.endingTitle}>{ending.name}</h2>
                <p>{ending.text}</p>
                <div className={styles.endingDetails}>
                  <strong>后来 {ending.future}</strong>
                  <span>{endingReason}</span>
                </div>
                <div className={styles.dialogueFooter}>
                  <button type="button" className={styles.replayNarration} onClick={() => onReplay(ending.clip)}>重听旁白</button>
                  <button type="button" className={styles.continueButton} onClick={onJournal}>翻看手记 <span aria-hidden="true">→</span></button>
                </div>
              </>
            ) : (
              <>
                <div className={styles.speakerTag} style={{ '--speaker-color': character?.color } as CSSProperties}>
                  {line.speaker === 'narrator' ? <span aria-hidden="true">◇</span> : <Avatar id={line.speaker} className={styles.speakerFace} />}
                  {character?.name ?? '旁白'}
                </div>
                <div className={styles.dialogueLive} aria-live="polite" aria-atomic="true">
                  <p className={styles.line} key={`${state.scene}-${state.line}-${option?.id ?? 'line'}`}>{dialogueText(line, state)}</p>
                </div>
                <div className={styles.dialogueFooter}>
                  <div className={styles.dialogueTools}>
                    {option ? (
                      <span className={styles.choiceFeedback}>
                        {growthChanges(option).length ? growthChanges(option).join(' · ') : `已决定 · ${option.label}`}
                      </span>
                    ) : <span>{ready ? '剧情等待你的选择' : `${state.line + 1} / ${lines.length}`}</span>}
                    {clip && <button type="button" className={styles.replayNarration} onClick={() => onReplay(clip)}>重听旁白</button>}
                  </div>
                  <button type="button" ref={continueButton} className={styles.continueButton} onClick={advance}>{ready ? '打开选择' : option?.ending ? '查看结局' : '继续'} <span aria-hidden="true">→</span></button>
                </div>
              </>
            )}
          </div>

          {note && (
            <aside className={styles.sceneNote} aria-label="场景发现">
              <span className={styles.profileKicker}>场景发现</span>
              <h2>{note.title}</h2>
              <p>{note.text}</p>
              <button ref={noteClose} className={styles.outlineButton} type="button"
                onClick={() => { setObjectScene(null); noteButton.current?.focus({ preventScroll: true }); }}>收起线索</button>
            </aside>
          )}

          {ready && (
            <dialog ref={activeChoiceRef} className={styles.decision} data-place={scene.place}
              style={{ '--decision-image': `url("${art(scene.place)}")` } as CSSProperties} aria-labelledby="decision-title">
              <div className={styles.decisionInner}>
                <div className={styles.decisionHeader}>
                  <span className={styles.profileKicker}>{location.name} · {scene.title}</span>
                  <button className={styles.modalClose} type="button" onClick={closeChoice} aria-label="暂不选择，返回场景">×</button>
                </div>
                <div className={styles.decisionTitle}>
                  <Avatar id={scene.actor} className={styles.decisionFace} />
                  <h2 id="decision-title">{cast[scene.actor].name}，你怎么做？</h2>
                </div>
                <div className={styles.decisionChoices}>
                  {scene.choices.map(choice => {
                    const locked = choice.requires && !choice.requires.met(state);
                    return (
                      <button type="button" key={choice.id} disabled={locked}
                        onClick={() => update(current => makeChoice(current, choice.id))}>
                        <span aria-hidden="true">{locked ? '·' : '◇'}</span>
                        <span>
                          <strong>{choice.label}</strong>
                          <small>{choice.effect}</small>
                          {locked ? <small>{choice.requires?.label}</small> : growthChanges(choice).length > 0 && (
                            <small className={styles.choiceGrowth}>{growthChanges(choice).join(' · ')}</small>
                          )}
                        </span>
                        <span aria-hidden="true">{locked ? '' : '↗'}</span>
                      </button>
                    );
                  })}
                </div>
                {scene.object && <button type="button" className={styles.backToScene} onClick={closeChoice}>先在场景里看看</button>}
              </div>
            </dialog>
          )}
        </article>

        <aside className={styles.playSidebar} aria-label="当前人物状态">
          <div className={styles.sidePanel}>
            <button className={styles.playerCard} type="button" onClick={() => onProfile(scene.actor)}>
              <Avatar id={scene.actor} className={styles.playerFace} />
              <span><small>当前视角</small><strong>{cast[scene.actor].name}</strong><span>{cast[scene.actor].deityTitle}</span></span>
              <span className={styles.sideArrow} aria-hidden="true">↗</span>
            </button>
            <dl className={styles.metrics}>
              <div><dt>{growthLabels.boundary}</dt><dd>{state.stats.boundary}</dd></div>
              <div><dt>{growthLabels.insight}</dt><dd>{state.stats.insight}</dd></div>
            </dl>
            <p className={styles.growthHelp}>本事帮助你独自接管渡口，人缘帮助你找到搭档。</p>
          </div>
          {scene.cast.some(id => id !== scene.actor) && (
            <section className={styles.sidePanel} aria-labelledby="scene-cast">
              <h2 id="scene-cast">在场</h2>
              {scene.cast.filter(id => id !== scene.actor).map(id => (
                <button className={styles.sideCharacter} type="button" key={id} onClick={() => onProfile(id)}>
                  <Avatar id={id} className={styles.smallFace} />
                  <span><strong>{cast[id].name}</strong><small>{characterRelation(state, id)}</small></span>
                  <span className={styles.sideArrow} aria-hidden="true">↗</span>
                </button>
              ))}
            </section>
          )}
          {state.legacy && (
            <section className={styles.sidePanel} aria-labelledby="legacy-heading">
              <h2 id="legacy-heading">留给渡口</h2>
              <p className={styles.legacyText}>{inheritance[state.legacy].name}</p>
            </section>
          )}
        </aside>
      </div>
      <p className={styles.saveNotice}>{temporarySave(true) ? '当前无法写入浏览器存档' : '进度已存于此浏览器'}</p>
    </section>
  );
}

function Journal({ state }: { state: GameState | null }) {
  return (
    <section className={styles.library} aria-labelledby="journal-title">
      <header className={styles.libraryHeader}><h1 id="journal-title">界灯手记</h1></header>
      {!state || (!state.history.length && !state.discovered.length) ? <p className={styles.emptyJournal}>走进故事后，你的选择和场景发现会记在这里。</p> : (
        <div className={styles.journalLayout}>
          <section className={styles.journalEntries} aria-label="剧情选择">
            {state.history.map(move => {
              const scene = scenes[move.scene];
              return (
                <article key={move.scene} className={styles.journalEntry}>
                  <p className={styles.profileKicker}>{locations[scene.place].name}</p>
                  <h2>{scene.choices.find(option => option.id === move.choice)?.label}</h2>
                  <p>{move.consequence}</p>
                </article>
              );
            })}
          </section>
          <section className={styles.journalEntry} aria-label="线索与传承">
            {state.discovered.length > 0 && <h2>找到的线索</h2>}
            {state.discovered.map(id => <p key={id}>{scenes[id].object?.title}</p>)}
            {state.legacy && <><h2>留给渡口</h2><p>{inheritance[state.legacy].text}</p></>}
            {state.ending && <><h2>{endings[state.ending].name}</h2><p>{endings[state.ending].text}</p></>}
          </section>
        </div>
      )}
    </section>
  );
}

export default function JieDengGame() {
  const ferryRaw = useSyncExternalStore(subscribe, getSave, getServerSave);
  const storyRaw = useSyncExternalStore(subscribe, getStorySave, getServerSave);
  const run = useMemo(() => decodeFerrySave(ferryRaw), [ferryRaw]);
  const state = useMemo(() => decodeSave(storyRaw), [storyRaw]);
  const [pane, setPane] = useState<Pane>('cover');
  const [mode, setMode] = useState<'ferry' | 'story'>('ferry');
  const [lastStory, setLastStory] = useState<'spring' | 'ferry' | 'story' | null>(null);
  const [springSession, setSpringSession] = useState(0);
  const [previewLine, setPreviewLine] = useState(0);
  const [actor, setActor] = useState<CastId>('yanan');
  const [place, setPlace] = useState<LocationId>('terrace');
  const body = useRef<HTMLDivElement>(null);
  const {
    attachMusic, attachVoice, musicOn, narrationOn, notice,
    startMusic, stopNarration, narrate, toggleMusic, toggleNarration, balance,
  } = useJieDengAudio();
  const runClip = run ? beatClip(ferryBeat(run)) : null;
  const previewClip = beatClip(prologue.beats[previewLine]);
  const storyClip = state ? narrationClip(state) : null;
  const progress = mode === 'story' ? state : run ? ferryCharacterProgress(run) : state;

  useEffect(() => {
    const heading = body.current?.querySelector<HTMLHeadingElement>(':scope > :not([hidden]) h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [pane]);

  function switchTo(next: Pane, entryClip?: string | null) {
    if (next === 'story' || next === 'ferry') setMode(next);
    if (next === 'spring' || next === 'story' || next === 'ferry') setLastStory(next);
    if (next === 'story' || next === 'ferry' || next === 'prologue' || next === 'spring') {
      if (pane !== next) {
        startMusic();
        narrate(entryClip === undefined ? (next === 'ferry' ? runClip : next === 'story' ? storyClip : next === 'prologue' ? previewClip : null) : entryClip);
      }
    } else {
      stopNarration();
    }
    setPane(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function profile(id: CastId) {
    setActor(id);
    switchTo('cast');
  }

  function location(id: LocationId) {
    setPlace(id);
    switchTo('locations');
  }

  function update(transition: (current: GameState) => GameState) {
    if (!state || getStorySave() !== storyRaw) return;
    const next = transition(state);
    if (next !== state) {
      save(next);
      const clip = narrationClip(next);
      if (pane === 'story' && clip !== storyClip) narrate(clip);
    }
  }

  function moveFerry(move: FerryMove) {
    if (!run || getSave() !== ferryRaw || ferryBeat(run)) return;
    const next = applyFerryMove(run, move);
    if (next === run) return;
    saveFerry(next);
    const beat = ferryBeat(next);
    const clip = beatClip(beat);
    if (clip !== runClip) narrate(clip);
    if (beat) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function advanceFerry() {
    if (!run || getSave() !== ferryRaw) return;
    const beat = ferryBeat(run);
    if (!beat) return;
    const next = beat.move ? applyFerryMove(run, beat.move) : { ...run, storyLine: run.storyLine + 1 };
    if (next === run) return;
    saveFerry(next);
    narrate(beatClip(ferryBeat(next)));
  }

  function startPreview() {
    setPreviewLine(0);
    switchTo('prologue', beatClip(prologue.beats[0]));
  }

  function advancePreview() {
    const next = previewLine + 1;
    if (next === prologue.beats.length) {
      switchTo(run ? 'ferry' : 'cover');
      return;
    }
    setPreviewLine(next);
    narrate(beatClip(prologue.beats[next]));
  }

  function start() {
    const initial = startFerry(Math.floor(Math.random() * 6));
    saveFerry(initial);
    switchTo('ferry', beatClip(ferryBeat(initial)));
  }

  const storyPane = pane === 'cover' || pane === 'spring' || pane === 'story' || pane === 'ferry' || pane === 'prologue';

  return (
    <main className={styles.page}>
      <audio ref={attachMusic} src={musicSource} loop preload="none" hidden />
      <audio ref={attachVoice} preload="none" hidden onPlay={balance} onPause={balance} onEnded={balance} onError={balance} />
      <header className={styles.siteHeader}>
        <div className={styles.headerInner}>
          <Link className={styles.returnLink} href="/about/games"><span aria-hidden="true">←</span> 小游戏</Link>
          <button className={styles.brand} type="button" onClick={() => switchTo('cover')} aria-label="回到界灯纪封面"><span aria-hidden="true">✧</span> 界灯纪</button>
          <nav className={styles.mainNav} aria-label="游戏界面">
            <button type="button" aria-current={storyPane ? 'page' : undefined} onClick={() => switchTo(lastStory ?? 'cover')}>故事</button>
            <button type="button" aria-current={pane === 'cast' ? 'page' : undefined} onClick={() => switchTo('cast')}>人物</button>
            <button type="button" aria-current={pane === 'locations' ? 'page' : undefined} onClick={() => switchTo('locations')}>场景</button>
            <button type="button" aria-current={pane === 'journal' ? 'page' : undefined} onClick={() => switchTo('journal')}>手记</button>
          </nav>
          <div className={styles.audioControls} role="group" aria-label="游戏声音">
            <button type="button" aria-pressed={musicOn} onClick={toggleMusic}><span aria-hidden="true">♪</span> 配乐</button>
            <button type="button" aria-pressed={narrationOn}
              onClick={() => toggleNarration(pane === 'ferry' ? runClip : pane === 'story' ? storyClip : pane === 'prologue' ? previewClip : null)}><span aria-hidden="true">◖</span> 旁白</button>
          </div>
        </div>
      </header>
      <div className={styles.content} ref={body}>
        {notice && <p className={styles.audioNotice} role="status">{notice}</p>}
        {springSession > 0 && <div hidden={pane !== 'spring'}>
          <SpringChapter key={springSession} onProfile={profile} onReplay={clip => narrate(clip, true)}
            onReturn={() => { setSpringSession(0); setLastStory(null); switchTo('cover'); }} />
        </div>}
        {storyPane && pane !== 'spring' && (pane === 'story' && state ? (
          <Stage state={state} update={update} onProfile={profile} onJournal={() => switchTo('journal')} onReplay={clip => narrate(clip, true)} />
        ) : pane === 'prologue' ? (
          <FerryDramaStage scene={prologue} line={previewLine} onAdvance={advancePreview} endLabel={run ? '回到当前存档' : '回到封面'}
            onProfile={profile} onReplay={clip => narrate(clip, true)} />
        ) : pane === 'ferry' && run ? (
          <FerryStage run={run} onMove={moveFerry} onAdvance={advanceFerry} onProfile={profile} onReplay={clip => narrate(clip, true)} onJournal={() => switchTo('journal')} />
        ) : (
          <Cover run={run} progress={progress} hasStory={Boolean(state)} onStart={start} onContinue={() => switchTo('ferry')}
            onSpring={() => { setSpringSession(session => session + 1); switchTo('spring'); }}
            onPrologue={startPreview} onOldStory={() => switchTo('story')} onCast={profile} onLocation={location} />
        ))}
        {pane === 'cast' && <CharacterGallery selected={actor} state={progress} onSelect={setActor} />}
        {pane === 'locations' && <LocationGallery selected={place} onSelect={setPlace} />}
        {pane === 'journal' && (mode === 'ferry' && run ? <FerryJournal run={run} /> : <Journal state={state} />)}
      </div>
      <footer className={styles.siteFooter}>
        <span>界灯纪 · 数字造物工坊</span>
        <Link href="/about/games/paper-lantern">纸灯传家旧档 <span aria-hidden="true">↗</span></Link>
      </footer>
    </main>
  );
}
