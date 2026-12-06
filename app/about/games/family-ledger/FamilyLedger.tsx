'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { Avatar, portraitAtAge, ProfileDialog, profileSubject, type ProfileTarget } from './CharacterProfile';
import { EducationView } from './EducationView';
import { PropertyMap } from './PropertyMap';
import { NightclubArt } from './Nightclub';
import { SocialView } from './SocialView';
import { city, cityCover, money, monthMs, origins, startYear, type Look, type Origin } from './content';
import { educationOverview, isEducationEvent, type TalentCourse } from './education';
import { isCivilServant, workplaceOutlook } from './employment';
import { intimacy, isCloseFamily, parentIds } from './relationships';
import { retirementAge } from './retirement';
import {
  activePerson, advance, canAdvance, canGuide, careerPeople, checkSocialTransfers, contactIntimacy, contactsFor, createGame, eventDetails, fastForward, household, isAlive, lifeJournal,
  enrollTalentCourses, nameNewborns, occupation, personalIncome, personAge, readSave, resolveEvent, resolveGathering, type Contact, type Game, type Person,
} from './game';
import styles from './family-ledger.module.css';

const saveKey = 'workshop.family-ledger.v1';
const saveEvent = 'family-ledger-save';
let temporarySave: string | null | undefined;

function savedGame() {
  if (temporarySave !== undefined) return temporarySave;
  try {
    return localStorage.getItem(saveKey);
  } catch {
    return null;
  }
}

function serverSave() {
  return undefined;
}

function watchSave(update: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === saveKey || event.key === null) update();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(saveEvent, update);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(saveEvent, update);
  };
}

function writeSave(game: Game | null) {
  const raw = game ? JSON.stringify(game) : null;
  try {
    if (raw === null) localStorage.removeItem(saveKey);
    else localStorage.setItem(saveKey, raw);
    temporarySave = undefined;
  } catch {
    temporarySave = raw;
  }
  window.dispatchEvent(new Event(saveEvent));
  return temporarySave === undefined;
}

function Intro({ onStart }: { onStart: (game: Game) => void }) {
  const [name, setName] = useState('');
  const [look, setLook] = useState<Look>('woman');
  const [origin, setOrigin] = useState<Origin>('graduate');
  const defaultName = look === 'woman' ? '林知禾' : '林亦舟';

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onStart(createGame(name.trim() || defaultName, look, origin));
  }

  return (
    <>
      <section className={styles.cover}>
        <div className={styles.coverText}>
          <p className={styles.setting}>{startYear} 年 · {city}</p>
          <h1>岁岁<span>人家</span></h1>
          <p className={styles.coverDescription}>在这座城市找一份工作，认识新朋友，慢慢过出自己的生活。</p>
        </div>
        <div className={styles.coverArt}>
          <Image className={styles.coverImage} src={cityCover}
            width={1320} height={880} alt="傍晚的现代街区，有公寓、咖啡馆和有轨电车" preload unoptimized />
        </div>
      </section>
      <form className={styles.setup} onSubmit={start} aria-label="创建角色">
        <h2>创建角色</h2>
        <div className={styles.setupGrid}>
          <fieldset>
            <legend>角色形象</legend>
            <div className={styles.looks}>
              {(['woman', 'man'] as const).map(option => (
                <label key={option} className={styles.look}>
                  <input type="radio" name="look" value={option} checked={look === option} onChange={() => setLook(option)} />
                  <Avatar portrait={option} />
                  <strong>{option === 'woman' ? '女生' : '男生'}</strong>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>初始身份</legend>
            <div className={styles.origins}>
              {Object.entries(origins).map(([key, entry]) => (
                <label key={key} className={styles.origin}>
                  <input type="radio" name="origin" value={key} checked={origin === key} onChange={() => setOrigin(key as Origin)} />
                  <span className={styles.originMark} aria-hidden="true">{entry.mark}</span>
                  <span className={styles.originText}>
                    <strong>{entry.name}</strong>
                    <span>{entry.note}</span>
                    <small>积蓄 {money(entry.savings)} · 月收入 {money(entry.wage / 12)}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className={styles.setupBottom}>
          <label>角色名字<input value={name} onChange={event => setName(event.target.value)} maxLength={18} placeholder={defaultName} /></label>
          <button type="submit" className={styles.primary}>开启人生 <span aria-hidden="true">→</span></button>
        </div>
      </form>
    </>
  );
}

function PersonCard({ person, game, inspect }: { person: Person; game: Game; inspect: (target: ProfileTarget) => void }) {
  const age = personAge(person, game.year, game.month);
  const active = activePerson(game);
  const living = isAlive(game, person);
  const related = living && person.id !== active.id && isCloseFamily(game, active, person);
  const parents = parentIds(game, person);
  const lineage = game.people.find(member => member.id === person.parentId);
  const other = parents[1] !== undefined && parents[1] !== lineage?.partnerId
    ? game.people.find(member => member.id === parents[1]) : null;
  return (
    <button type="button" className={styles.person} data-current={person.id === game.currentId} data-ancestor={!living}
      aria-haspopup="dialog" aria-label={'查看' + person.name + '的人物档案'} onClick={() => inspect({ kind: 'member', id: person.id })}>
      <Avatar portrait={portraitAtAge(person, age)} />
      <span className={styles.personDetails}>
        <strong>{person.name}</strong>
        <span>{living ? age + '岁' : '已故 · 享年' + age + '岁'}{person.id === active.id ? ' · 主角' : ''}</span>
        {related && <span className={styles.bondLabel}>亲密度 {intimacy(game, active.id, person.id)}</span>}
        {other && <span>另一位家长 · {other.name}</span>}
        {person.movedOut && <span>已搬出</span>}
        {person.nonresident && <span>另处居住</span>}
      </span>
    </button>
  );
}

function FamilyBranch({ person, game, inspect }: { person: Person; game: Game; inspect: (target: ProfileTarget) => void }) {
  const spouse = game.people.find(member => member.id === person.partnerId);
  const children = game.people.filter(member => member.parentId === person.id);

  return (
    <li className={styles.branch}>
      <div className={styles.couple}>
        <PersonCard person={person} game={game} inspect={inspect} />
        {spouse && <><span className={styles.marriage} role="img" aria-label="伴侣" /><PersonCard person={spouse} game={game} inspect={inspect} /></>}
      </div>
      {children.length > 0 && (
        <ul className={styles.descendants} aria-label={person.name + '的子女'}>
          {children.map(child => <FamilyBranch key={child.id} person={child} game={game} inspect={inspect} />)}
        </ul>
      )}
    </li>
  );
}

function ContactGrid({ people, game, inspect }: {
  people: { actor: Person; contact: Contact }[]; game: Game; inspect: (target: ProfileTarget) => void;
}) {
  return (
    <div className={styles.contactGrid}>
      {people.map(({ actor, contact }) => (
        <div key={actor.id + '-' + contact.name} className={styles.contactCard}>
          <button type="button" className={styles.contactTrigger} aria-haspopup="dialog" aria-label={'查看' + contact.name + '的人物档案'}
            onClick={() => inspect({ kind: 'contact', actorId: actor.id, name: contact.name })}>
            <Avatar portrait={contact.portrait} />
            <span><strong>{contact.name}</strong><small>{actor.name}{contact.connection === 'coworker' ? '通过工作认识' : '认识'} · {personAge(contact, game.year, game.month)}岁</small>
              <small>亲密度 {contactIntimacy(contact)}/100</small></span>
            <span aria-hidden="true">›</span>
          </button>
          {contact.affection !== undefined && <label>好感 {contact.affection}/100 <progress max={100} value={contact.affection} /></label>}
        </div>
      ))}
    </div>
  );
}

function FamilyView({ game, inspect, openSocial }: { game: Game; inspect: (target: ProfileTarget) => void; openSocial: () => void }) {
  const current = activePerson(game);
  const movedOut = game.people.filter(person => person.movedOut || (!isAlive(game, person) && !person.partnerId && person.formerPartnerIds?.length && !person.parentId));
  const affairNames = new Set(game.affairs?.map(contact => contact.name));
  const connected = game.people.flatMap(actor => contactsFor(game, actor.id)
    .filter(contact => actor.id !== current.id || !affairNames.has(contact.name)).map(contact => ({ actor, contact })));
  const courtships = connected.filter(({ contact }) => contact.affection !== undefined && !contact.affair);
  const contacts = connected.filter(({ contact }) => contact.affection === undefined || contact.affair);
  return (
    <>
      <div className={styles.familyHeading}>
        <h2>家谱</h2>
        <button type="button" className={styles.secondary} onClick={openSocial}>认识的人{contacts.length ? ' · ' + contacts.length : ''} <span aria-hidden="true">→</span></button>
      </div>
      <div className={styles.treeScroll} tabIndex={0} role="region" aria-label="可滚动家谱">
        <ul className={styles.tree}><FamilyBranch person={game.people[0]} game={game} inspect={inspect} /></ul>
      </div>
      {movedOut.length > 0 && (
        <section className={styles.formerPanel} aria-label="曾共同生活的成员">
          <h3>曾共同生活的成员</h3>
          <div>{movedOut.map(person => <PersonCard key={person.id} person={person} game={game} inspect={inspect} />)}</div>
        </section>
      )}
      {courtships.length > 0 && <section className={styles.contactSection} aria-label="正在了解">
        <h3>正在了解</h3><ContactGrid people={courtships} game={game} inspect={inspect} />
      </section>}
      {Boolean(game.affairs?.length) && (
        <section className={styles.formerPanel} aria-label="婚外关系">
          <h3>{current.name}的婚外关系</h3>
          <div>{game.affairs?.map(contact => (
            <button key={contact.name} type="button" className={styles.person} aria-haspopup="dialog"
              aria-label={'查看' + contact.name + '的人物档案'} onClick={() => inspect({ kind: 'affair', name: contact.name })}>
              <Avatar portrait={contact.portrait} /><span className={styles.personDetails}>
                <strong>{contact.name}</strong><span>{personAge(contact, game.year, game.month)}岁 · 亲密度 {contactIntimacy(contact)}/100</span>
                {contact.affection !== undefined && <span className={styles.bondLabel}>好感 {contact.affection}/100</span>}
              </span>
            </button>
          ))}</div>
        </section>
      )}
      {!isAlive(game, current) && (
        <p className={styles.hint}>{current.name}的故事保留在家谱里，家人的生活会继续。</p>
      )}
    </>
  );
}

function LedgerView({ game, play }: { game: Game; play: (operation: (current: Game) => Game) => void }) {
  const { wages, pensions, loverWages, childSupport, rent, livingCosts, tuition, net, beds, count, profit } = household(game);
  const settlement = game.lastSettlement;
  const reviewed = game.lastMoneyReviewAt === game.year * 12 + game.month;
  const investigations = game.moneyFollowups?.filter(item => item.kind === 'police' &&
    game.people.some(person => person.id === item.actorId && canGuide(game, person))).length ?? 0;
  return (
    <>
      <h2>家账</h2>
      <p className={styles.hint}>收入和开支会随时间按月入账。</p>
      <dl className={styles.ledger}>
        <div><dt>家人工作收入</dt><dd>{money(wages - pensions, true)}</dd></div>
        {pensions > 0 && <div><dt>每月退休金</dt><dd>{money(pensions, true)}</dd></div>}
        {loverWages > 0 && <div><dt>恋人与婚外对象工资</dt><dd>{money(loverWages, true)}</dd></div>}
        {childSupport > 0 && <div><dt>前夫每月抚养费</dt><dd>{money(childSupport, true)}</dd></div>}
        <div><dt>产业租金</dt><dd>{money(rent, true)}</dd></div>
        {Boolean(profit) && <div><dt>家族企业利润</dt><dd>{money(profit, true)}</dd></div>}
        <div><dt>全家生活支出</dt><dd>{money(-livingCosts, true)}</dd></div>
        <div><dt>家庭学费</dt><dd>{money(-tuition)}</dd></div>
        <div><dt>预计月结余</dt><dd>{money(net, true)}</dd></div>
        <div><dt>住房</dt><dd>{count} / {beds} 人</dd></div>
      </dl>
      <section className={styles.transferReview} aria-label="往来款">
        <div><h3>往来款</h3><p>{investigations ? investigations + ' 起已报警，等待警方反馈。' : '可核对最近转给联系人的款项。'}</p></div>
        <button type="button" className={styles.secondary} disabled={reviewed} onClick={() => play(checkSocialTransfers)}>
          {reviewed ? '本月已核对' : '核对往来款'}
        </button>
      </section>
      {settlement && (
        <section className={styles.settlement} aria-label="最近月度结算">
          <h3>{settlement.year} 年 {settlement.month} 月 · 已结算</h3>
          <dl className={styles.ledger}>
            <div><dt>{settlement.pensions === undefined ? '工作和退休收入' : '工作收入'}</dt>
              <dd>{money(settlement.wages - (settlement.pensions ?? 0), true)}</dd></div>
            {Boolean(settlement.pensions) && <div><dt>退休金到账</dt><dd>{money(settlement.pensions ?? 0, true)}</dd></div>}
            {Boolean(settlement.loverWages) && <div><dt>恋人与婚外对象工资到账</dt><dd>{money(settlement.loverWages ?? 0, true)}</dd></div>}
            {Boolean(settlement.childSupport) && <div><dt>抚养费到账</dt><dd>{money(settlement.childSupport ?? 0, true)}</dd></div>}
            {Boolean(settlement.inheritance) && <div><dt>伴侣遗产到账</dt><dd>{money(settlement.inheritance ?? 0, true)}</dd></div>}
            <div><dt>租金到账</dt><dd>{money(settlement.rent, true)}</dd></div>
            {Boolean(settlement.profit) && <div><dt>企业利润到账</dt><dd>{money(settlement.profit ?? 0, true)}</dd></div>}
            {Boolean(settlement.affairGifts) && <div><dt>婚外对象赠予</dt><dd>{money(settlement.affairGifts ?? 0, true)}</dd></div>}
            {Boolean(settlement.ventureIncome) && <div><dt>合作生意分成</dt><dd>{money(settlement.ventureIncome ?? 0, true)}</dd></div>}
            <div><dt>生活支出</dt><dd>{money(-(settlement.costs - (settlement.tuition ?? 0)))}</dd></div>
            <div><dt>学费扣款</dt><dd>{money(-(settlement.tuition ?? 0))}</dd></div>
            <div><dt>积蓄变动</dt><dd>{money(settlement.wages + settlement.rent + (settlement.profit ?? 0) +
              (settlement.loverWages ?? 0) + (settlement.childSupport ?? 0) + (settlement.affairGifts ?? 0) +
              (settlement.ventureIncome ?? 0) + (settlement.inheritance ?? 0) - settlement.costs, true)}</dd></div>
          </dl>
        </section>
      )}
    </>
  );
}

function CareerView({ game, inspect }: { game: Game; inspect: (target: ProfileTarget) => void }) {
  const adults = careerPeople(game);
  return (
    <>
      <h2>家庭工作</h2>
      <p className={styles.hint}>{adults.length ? '点击头像查看职业路线、匹配岗位和进修选项。' : '目前没有可安排工作的成员。'}</p>
      <div className={styles.careerList}>
        {adults.map(person => {
          const age = personAge(person, game.year, game.month);
          const outlook = workplaceOutlook(game, person, age);
          const civil = isCivilServant(person);
          return (
            <section key={person.id} aria-label={person.name + '的工作'} className={styles.careerCard}>
              <div className={styles.career}>
                <button type="button" className={styles.avatarTrigger} aria-haspopup="dialog" aria-label={'查看' + person.name + '的人物档案'}
                  onClick={() => inspect({ kind: 'member', id: person.id })}>
                  <Avatar portrait={person.portrait} />
                </button>
                <div>
                  <h3>{person.name} <small>{person.id === game.currentId ? '主角' : person.movedOut ? '已搬出' : '家人'}</small></h3>
                  <p>{occupation(person, age)} · {age >= retirementAge(person) && !person.workingAfterRetirement ? '月退休金 ' : '月收入 '}{money(personalIncome(person, age))}</p>
                  {person.id === game.currentId && game.enterprise && <p>{game.enterprise === 2 ? '家族集团董事长' : '家族企业创办人'}</p>}
                  {outlook && <p>{outlook.condition.label} · 裁员风险{outlook.risk}</p>}
                  {civil && <span className={styles.careerStatus}>公务员</span>}
                  {!civil && person.seekingJob && <span className={styles.careerStatus}>求职中</span>}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

function TalentEnrollment({ courses, balance, onEnroll, onSkip }: {
  courses: TalentCourse[]; balance: number; onEnroll: (courses: number[]) => void; onSkip: () => void;
}) {
  const [selected, setSelected] = useState<number[]>([]);
  const allSelected = courses.length > 0 && selected.length === courses.length;
  const total = courses.reduce((sum, course) => sum + (selected.includes(course.id) ? course.cost : 0), 0);
  const affordable = !total || balance >= total;
  return (
    <form className={styles.talentForm} onSubmit={event => {
      event.preventDefault();
      if (selected.length && affordable) onEnroll(selected);
    }}>
      <button type="button" className={`${styles.secondary} ${styles.talentSelectAll}`}
        onClick={() => setSelected(allSelected ? [] : courses.map(course => course.id))}>
        {allSelected ? '取消全选' : '全选'}
      </button>
      <fieldset className={styles.talentList} aria-label="可多选的特长班">
        {courses.map(course => (
          <label key={course.id} className={styles.talentCourse} data-checked={selected.includes(course.id)}>
            <input type="checkbox" checked={selected.includes(course.id)} onChange={event => {
              const checked = event.target.checked;
              setSelected(current => checked ? [...current, course.id] : current.filter(id => id !== course.id));
            }} />
            <span><strong>{course.label}</strong><small>{course.detail}</small></span>
            <b>{money(course.cost)}</b>
          </label>
        ))}
      </fieldset>
      <div className={styles.talentSummary}>
        <p aria-live="polite">已选 {selected.length} 门 · 合计 <strong>{money(total)}</strong>
          {!affordable && <span className={styles.negative}> · 余额不足，可取消部分课程</span>}
        </p>
        <div className={styles.gatheringActions}>
          <button type="submit" className={styles.primary} disabled={!selected.length || !affordable}>确认报名</button>
          <button type="button" className={styles.secondary} onClick={onSkip}>这次先不报</button>
        </div>
      </div>
    </form>
  );
}

function EventDialog({ game, play, inspect }: {
  game: Game; play: (operation: (game: Game) => Game) => void; inspect: (target: ProfileTarget) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const story = eventDetails(game);
  const [names, setNames] = useState<Record<number, string>>({});
  const [contacts, setContacts] = useState<string[]>([]);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => { if (element?.open) element.close(); };
  }, []);

  if (!story) return null;
  const student = story.student;
  const member = student ?? story.relative;
  const age = member ? personAge(member, game.year, game.month) : 0;
  const study = student ? educationOverview(student, age) : null;
  const birth = game.event?.kind === 'birth' ? game.event : null;
  const choose = (index: number) => play(game => resolveEvent(game, index));
  return (
    <dialog ref={dialog} className={styles.eventDialog} data-courses={Boolean(story.courses)} aria-labelledby="life-event-title" aria-describedby="life-event-story"
      onCancel={event => {
        event.preventDefault();
        const pending = game.event;
        if (pending?.kind === 'school-enrollment' || pending?.kind === 'entrance-exam' || pending?.kind === 'major-selection' ||
            pending?.kind === 'asset-division' || pending?.kind === 'affair-found' || pending?.kind === 'housing-inspection' ||
            (pending?.kind === 'divorce' && pending.initiatedBy === 'partner') ||
            pending?.kind === 'couple-weekend' || pending?.kind === 'couple-dispute' || pending?.kind === 'child-invitation') return;
        choose(story.choices.length - 1);
      }}>
      <p className={styles.setting}>{story.category}</p>
      <h2 id="life-event-title">{story.title}</h2>
      <p id="life-event-story" className={styles.eventStory}>{story.story}</p>
      {story.scene && <NightclubArt key={story.scene} scene={story.scene} animated />}
      {story.person && (
        <button type="button" className={styles.eventPerson} aria-haspopup="dialog" aria-label={'查看' + story.person.name + '的人物档案'}
          onClick={() => {
            const pending = game.event;
            if (!story.person) return;
            const name = story.person.name;
            inspect(pending?.kind === 'meeting' ? { kind: 'encounter', name } :
              { kind: 'contact', name, actorId: pending && 'actorId' in pending ? pending.actorId ?? game.currentId : game.currentId });
          }}>
          <Avatar portrait={story.person.portrait} />
          <span className={styles.eventPersonName}><strong>{story.person.name}</strong><small>{personAge(story.person, game.year, game.month)}岁 · {story.person.job}</small>
            {story.person.connection === 'coworker' && <small>{story.person.company} · 同事</small>}</span>
          <span className={styles.eventMatch}>合拍度 <strong>{story.person.compatibility}%</strong></span>
          <span className={styles.eventProfileArrow} aria-hidden="true">›</span>
        </button>
      )}
      {story.worker && (
        <button type="button" className={styles.eventPerson} aria-haspopup="dialog" aria-label={'查看' + story.worker.name + '的人物档案'}
          onClick={() => { if (story.worker) inspect({ kind: 'member', id: story.worker.id }); }}>
          <Avatar portrait={story.worker.portrait} />
          <span className={styles.eventPersonName}>
            <strong>{story.worker.name}{story.worker.id === game.currentId ? ' · 主角' : ''}</strong>
            <small>{occupation(story.worker, personAge(story.worker, game.year, game.month))}</small>
          </span>
          <span className={styles.eventProfileArrow} aria-hidden="true">›</span>
        </button>
      )}
      {member && (
        <button type="button" className={styles.eventPerson} aria-haspopup="dialog" aria-label={'查看' + member.name + '的人物档案'}
          onClick={() => inspect({ kind: 'member', id: member.id })}>
          <Avatar portrait={portraitAtAge(member, age)} />
          <span className={styles.eventPersonName}><strong>{member.name}</strong>
            <small>{age} 岁{study?.grade != null ? ' · 成绩 ' + study.grade + '/100' : ''}
              {story.relative && game.event?.kind !== 'death' ? ' · 亲密度 ' + intimacy(game, game.currentId, member.id) + '/100' : ''}</small>
          </span>
          <span className={styles.eventProfileArrow} aria-hidden="true">›</span>
        </button>
      )}
      {story.courses && student ? (
        <TalentEnrollment courses={story.courses} balance={game.money} onSkip={() => choose(0)}
          onEnroll={courses => play(current => enrollTalentCourses(current, student.id, courses))} />
      ) : story.people ? (
        <form className={styles.gatheringForm} onSubmit={event => {
          event.preventDefault();
          play(current => resolveGathering(current, contacts));
        }}>
          <div className={styles.gatheringList} role="group" aria-label="聚会上遇见的人">
            {story.people.map(person => (
              <div key={person.name} className={styles.gatheringEntry} data-selected={contacts.includes(person.name)}>
                <button type="button" className={styles.contactTrigger} aria-haspopup="dialog" aria-label={'查看' + person.name + '的人物档案'}
                  onClick={() => inspect({ kind: 'encounter', name: person.name })}>
                  <Avatar portrait={person.portrait} />
                  <span><strong>{person.name}</strong><small>{personAge(person, game.year, game.month)}岁 · {person.job}</small>
                    {person.connection === 'coworker' && <small>{person.company} · 同事</small>}</span>
                </button>
                <label><input type="checkbox" checked={contacts.includes(person.name)} aria-label={'与' + person.name + '交换联系方式'} onChange={event => {
                  const checked = event.target.checked;
                  setContacts(current => checked ? [...current, person.name] : current.filter(name => name !== person.name));
                }} />选择</label>
              </div>
            ))}
          </div>
          <div className={styles.gatheringActions}>
            <button type="submit" className={styles.primary} disabled={!contacts.length}>交换联系方式{contacts.length ? '（' + contacts.length + ' 人）' : ''}</button>
            <button type="button" className={styles.secondary} onClick={() => choose(0)}>这次先不认识</button>
          </div>
        </form>
      ) : birth ? (
        <form className={styles.birthForm} onSubmit={event => {
          event.preventDefault();
          play(current => nameNewborns(current, names));
        }}>
          {birth.children.map((id, index) => (
            <label key={id}>{birth.children.length === 1 ? '孩子的名字' : '第' + (index + 1) + '个孩子的名字'}
              <input maxLength={18} value={names[id] ?? game.people.find(person => person.id === id)?.name ?? ''}
                onChange={event => setNames(current => ({ ...current, [id]: event.target.value }))} /></label>
          ))}
          <div><button type="submit" className={styles.primary}>保存名字</button>
            <button type="button" className={styles.secondary} onClick={() => choose(0)}>保留默认名字</button></div>
        </form>
      ) : <div className={styles.eventChoices}>
        {story.choices.map((choice, index) => {
          const detail = choice.detail ?? (choice.cost > 0
            ? '花费 ' + money(choice.cost) : choice.cost < 0 ? '收入 ' + money(-choice.cost) : null);
          return (
            <button type="button" className={styles.choice} key={choice.label} disabled={choice.disabled || (choice.cost > 0 && choice.cost > game.money)}
              onClick={() => choose(index)}>
              <strong>{choice.label}</strong>
              {detail && <small>{detail}</small>}
              <span aria-hidden="true">→</span>
            </button>
          );
        })}
      </div>}
    </dialog>
  );
}

const views = { family: '家谱', social: '社交', education: '培养', career: '工作', property: '城市', ledger: '账本' } as const;
type View = keyof typeof views;

function InGame({ game, play, onReset }: { game: Game; play: (operation: (game: Game) => Game) => void; onReset: () => void }) {
  const [view, setView] = useState<View>('family');
  const [paused, setPaused] = useState(false);
  const [selected, inspect] = useState<ProfileTarget | null>(null);
  const subject = profileSubject(game, selected);
  const { count, beds, net } = household(game);
  const active = activePerson(game);
  const age = personAge(active, game.year, game.month);
  const journal = lifeJournal(game);
  const canTick = !paused && !subject && canAdvance(game);
  const eventKey = game.event && (isEducationEvent(game.event) ? game.event.kind + '-' + game.event.studentId :
    game.event.kind === 'death' ? 'death-' + game.event.personId : game.event.kind);
  const clockStatus = game.event ? '事件处理中' : !canAdvance(game) ? '家族生活已结束' :
    paused || subject ? '时间已暂停' : '自动进行 · 3 秒／月';

  useEffect(() => {
    if (!canTick) return;
    const resumedAt = Date.now();
    const timer = window.setInterval(() => {
      if (document.hidden || Date.now() - resumedAt < monthMs) return;
      play(game => Date.now() - game.lastTickAt >= monthMs ? advance(game) : game);
    }, 250);
    return () => window.clearInterval(timer);
  }, [canTick, play]);

  return (
    <>
      <section className={styles.dashboard} aria-label="家族概况">
        <div className={styles.activePerson}>
          <button type="button" className={styles.avatarTrigger} aria-haspopup="dialog" aria-label={'查看' + active.name + '的人物档案'}
            onClick={() => inspect({ kind: 'member', id: active.id })}>
            <Avatar portrait={active.portrait} />
          </button>
          <div>
            <p className={styles.gameDate}>{city} · <time dateTime={`${game.year}-${String(game.month).padStart(2, '0')}`}>{game.year} 年 {game.month} 月</time></p>
            <h1>{active.name}</h1>
            <p className={styles.activeRole}>{age}岁 · {occupation(active, age)}</p>
          </div>
        </div>
        <dl className={styles.metrics}>
          <div><dt>家中积蓄</dt><dd>{money(game.money)}</dd></div>
          <div><dt>预计月结余</dt><dd className={net < 0 ? styles.negative : styles.positive}>{money(net, true)}</dd></div>
          <div><dt>居住人数</dt><dd>{count}<small> / {beds}</small></dd></div>
          <div><dt>家庭温暖度</dt><dd>{game.warmth}<small> / 100</small></dd></div>
        </dl>
        <div className={styles.advance}>
          <div>
            <button type="button" className={styles.secondary} disabled={!canAdvance(game)} onClick={() => setPaused(value => !value)}>{paused ? '继续' : '暂停'}</button>
            <button type="button" className={styles.primary} disabled={!canAdvance(game)} onClick={() => play(fastForward)}>下一年 <span aria-hidden="true">»</span></button>
          </div>
          <small>{clockStatus}</small>
        </div>
      </section>

      <div className={styles.playArea}>
        <article className={styles.mainPanel}>
          <nav className={styles.viewNav} aria-label="游戏界面">
            {Object.entries(views).map(([key, title]) => (
              <button type="button" key={key} aria-pressed={view === key} onClick={() => setView(key as View)}>{title}</button>
            ))}
          </nav>
          <div className={styles.viewPanel} data-view={view}>
            {view === 'family' && <FamilyView game={game} inspect={inspect} openSocial={() => setView('social')} />}
            {view === 'social' && <SocialView game={game} play={play} inspect={inspect} />}
            {view === 'education' && <EducationView game={game} inspect={inspect} />}
            {view === 'career' && <CareerView game={game} inspect={inspect} />}
            {view === 'property' && <PropertyMap game={game} play={play} />}
            {view === 'ledger' && <LedgerView game={game} play={play} />}
          </div>
        </article>
        <details className={styles.journal}>
          <summary>生活记录</summary>
          <ol>
            {journal.map((entry, index) => <li key={journal.length - index + '–' + entry.year + '-' + entry.month}>
              <span>{entry.year}.{String(entry.month ?? 1).padStart(2, '0')}</span><p role={index === 0 ? 'status' : undefined}>{entry.text}</p>
            </li>)}
          </ol>
        </details>
      </div>
      <footer className={styles.gameFooter}>
        <p>进度自动保存在当前浏览器。</p>
        <button type="button" onClick={onReset}>重新开局</button>
      </footer>
      {game.event && <EventDialog key={eventKey} game={game} play={play} inspect={inspect} />}
      {subject && <ProfileDialog game={game} subject={subject} onClose={() => inspect(null)} play={play} />}
    </>
  );
}

export default function FamilyLedger() {
  const raw = useSyncExternalStore(watchSave, savedGame, serverSave);
  const game = readSave(raw ?? null);
  const [saveFailed, setSaveFailed] = useState(false);

  const persist = useCallback((next: Game | null) => {
    setSaveFailed(!writeSave(next));
  }, []);

  const play = useCallback((operation: (game: Game) => Game) => {
    const current = readSave(savedGame());
    if (!current) return;
    const next = operation(current);
    if (next === current) return;
    const restartClock = next.year !== current.year || next.month !== current.month || (current.event && !next.event);
    persist(restartClock ? { ...next, lastTickAt: Date.now() } : next);
  }, [persist]);

  return (
    <main className={styles.page} data-playing={Boolean(game)}>
      <header className={styles.header}>
        <Link href="/about/games" className={styles.back}><span aria-hidden="true">←</span> 小游戏</Link>
        <span className={styles.saveStatus} role="status"><i aria-hidden="true" />
          {saveFailed ? '进度只保留在当前页面' : game ? '已保存至此浏览器' : '单人游戏 · 本地存档'}
        </span>
      </header>
      <div className={styles.shell}>
        {raw === undefined ? <p className={styles.loading} role="status">正在打开家族账本…</p> :
          game ? <InGame game={game} play={play} onReset={() => {
            if (window.confirm('重新开局会清空这份家族存档，确定继续吗？')) persist(null);
          }} /> : <Intro onStart={next => persist(next)} />}
      </div>
    </main>
  );
}
