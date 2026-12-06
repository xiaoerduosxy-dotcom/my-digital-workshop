'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { characterStats, educationAtAge, personality, traits } from './character';
import { jobs, money, venues, type Portrait } from './content';
import { educationOverview, professionalTraining, type TrainingKind } from './education';
import { civilService, isCivilServant, matchingJobs, workplaceOutlook } from './employment';
import { activePerson, canGuide, canSeekWork, canTrain, childSupportFrom, contactIntimacy, contactsFor, familyMoves, fullWageAffection, isAlive, occupation, personalIncome, personAge,
  playFamilyMove, playerLoverWage, renameChild, requestTraining, toggleJobSearch, type Contact, type FamilyMove, type Game, type Person } from './game';
import { intimacy, isCloseFamily, parentIds } from './relationships';
import { pensionFor, retirementAge } from './retirement';
import styles from './family-ledger.module.css';

export function Avatar({ portrait }: { portrait: Portrait }) {
  return <span className={styles.avatar} data-portrait={portrait} aria-hidden="true" />;
}

export function portraitAtAge(person: Person, age: number): Portrait {
  if (age >= 18) return person.portrait;
  return person.look === 'man' ? 'boy' : 'girl';
}

export type ProfileTarget = { kind: 'member'; id: number } | { kind: 'contact'; actorId: number; name: string } |
  { kind: 'affair' | 'encounter'; name: string };
type Subject = { kind: 'member'; person: Person } | { kind: 'contact'; actorId: number; person: Contact } |
  { kind: 'encounter' | 'affair'; person: Contact };

export function profileSubject(game: Game, target: ProfileTarget | null): Subject | null {
  if (target?.kind === 'member') {
    const person = game.people.find(member => member.id === target.id);
    return person ? { kind: 'member', person } : null;
  }
  if (target?.kind === 'contact') {
    const person = contactsFor(game, target.actorId).find(entry => entry.name === target.name);
    return person ? { kind: 'contact', actorId: target.actorId, person } : null;
  }
  if (target?.kind === 'affair') {
    const person = game.affairs?.find(contact => contact.name === target.name);
    return person ? { kind: 'affair', person } : null;
  }
  if (target?.kind === 'encounter') {
    const event = game.event;
    const person = event?.kind === 'meeting' && event.person.name === target.name ? event.person :
      event?.kind === 'gathering' ? event.people.find(contact => contact.name === target.name) : undefined;
    return person ? { kind: 'encounter', person } : null;
  }
  return null;
}

function memberRelationship(game: Game, person: Person) {
  const active = activePerson(game);
  if (person.id === active.id) return '主角';
  if (person.partnerId === active.id) return '伴侣';
  if (parentIds(game, person).includes(active.id)) return '子女';
  if (parentIds(game, active).includes(person.id)) return '父母';
  if (person.formerPartnerIds?.includes(active.id)) return '前伴侣';
  return '家族成员';
}

function describe(game: Game, subject: Subject) {
  const person = subject.person;
  const age = personAge(person, game.year, game.month);
  const actor = subject.kind === 'contact' ? game.people.find(member => member.id === subject.actorId) : undefined;
  const connection = subject.kind === 'member' ? memberRelationship(game, subject.person) :
    subject.kind === 'encounter' ? '刚刚遇见' : subject.kind === 'affair' ? '婚外关系' :
      subject.person.affair ? '婚外关系' : subject.person.dating ? '恋人' : person.affection !== undefined ? '正在了解' :
        subject.person.connection === 'coworker' ? '通过工作认识' : '朋友';
  const relationship = actor ? connection + ' · ' + actor.name : connection;
  const job = subject.kind === 'member' ? occupation(subject.person, age) : subject.person.job;
  const study = subject.kind === 'member' ? educationOverview(subject.person, age) : null;
  const profile = characterStats(person);
  const facts: [string, string][] = [
    [subject.kind === 'member' && age >= retirementAge(person) && !subject.person.workingAfterRetirement ? '每月退休金' : '个人月收入',
      money(subject.kind !== 'member' && age >= 90 ? 0 : personalIncome(person, age))],
    ['职业', job],
    ['行业', age < 18 ? '未就业' : person.industry ?? '未记录'],
    ['学历', subject.kind === 'member' && subject.person.graduateAt ? '硕士研究生在读' : study?.graduated ? (person.edu ?? study.school) :
      study?.school ?? person.edu ?? (age < 18 ? educationAtAge(age) : '未记录')],
  ];

  if (study?.score !== undefined) facts.push(['高考成绩', study.score + ' / 750']);
  else if (study?.grade != null) facts.push(['最近成绩', study.grade + ' / 100']);
  if (study?.admission !== undefined) facts.push(['中考成绩', study.admission + ' / 100']);
  if (study?.talent) facts.push(['特长', study.talent]);
  if (study?.major) facts.push(['大学专业', study.major]);
  if (study?.tuition) facts.push(['每月学费', money(study.tuition)]);
  if (person.hobby) facts.push(['兴趣', person.hobby]);
  if (subject.kind === 'member') {
    const active = activePerson(game);
    const work = subject.person.workHistory;
    const pension = pensionFor(subject.person, age);
    if (work?.months) {
      const years = Math.floor(work.months / 12);
      const months = work.months % 12;
      facts.push(['累计工龄', (years ? years + ' 年' : '') + (months ? ' ' + months + ' 个月' : '')],
        ['历史平均月薪', money(Math.round(work.totalPay / work.months))]);
    }
    if (pension && subject.person.workingAfterRetirement) facts.push(['其中退休金', money(pension)]);
    if (subject.person.id === active.id) {
      facts.push(['家族身份', game.enterprise === 2 ? '家族集团董事长' : game.enterprise === 1 ? '家族企业创办人' : '家族记事人']);
      if (isAlive(game, subject.person)) facts.push(['游戏规则', '主角长青，始终由你记录这个家族的生活']);
    }
    facts.push(['性格', personality(subject.person)]);
    if (subject.person.depression) facts.push(['身心状态', (subject.person.supportThrough ?? 0) >= game.year * 12 + game.month ?
      '抑郁状态 · 获得持续支持' : '抑郁状态']);
    const outlook = workplaceOutlook(game, subject.person, age);
    if (outlook) facts.push(['就职单位', outlook.company], ['经营情况', outlook.condition.label + ' · 裁员风险' + outlook.risk]);
    else if (isCivilServant(subject.person)) facts.push(['任职单位', civilService.agency]);
    const parents = parentIds(game, subject.person)
      .map(id => game.people.find(member => member.id === id)?.name)
      .filter(Boolean);
    if (parents.length) facts.push(['父母', parents.join('、')]);
    const registered = contactsFor(game, subject.person.id);
    if (registered.length) facts.push(['认识的人', registered.map(friend => friend.name).join('、')]);
    if (active.id !== subject.person.id && isCloseFamily(game, active, subject.person)) {
      facts.push(['亲密度', intimacy(game, active.id, subject.person.id) + ' / 100']);
    }
    const privateProfile = !canGuide(game, subject.person);
    if (privateProfile) {
      const visibleFacts = facts.filter(([label]) => label === '父母' || label === '亲密度');
      if (subject.person.movedOut && subject.person.formerPartnerIds?.includes(active.id)) {
        visibleFacts.push(['亲密度', intimacy(game, active.id, subject.person.id) + ' / 100']);
      }
      const childSupport = childSupportFrom(game, subject.person);
      if (childSupport) visibleFacts.push(['每月抚养费', money(childSupport)]);
      if (pension && subject.person.partnerId === active.id && !subject.person.movedOut) visibleFacts.push(['每月退休金', money(pension)]);
      if (subject.person.movedOut) visibleFacts.push(['居住状态', '已搬出']);
      if (subject.person.nonresident) visibleFacts.push(['居住状态', '与另一方共同生活']);
      return { age, relationship, facts: visibleFacts, profile: null, history: [], portrait: portraitAtAge(subject.person, age) };
    }
    if (!isAlive(game, subject.person)) facts.push(['生平', subject.person.death ? subject.person.death.cause + '离世' : '已故']);
    else if (subject.person.movedOut) facts.push(['居住状态', '已搬出']);
  }
  if (subject.kind !== 'member' && subject.person.company) facts.push(['就职单位', subject.person.company]);
  if (subject.kind !== 'member' && subject.person.metAt) facts.push(['相识地点', venues[subject.person.metAt].name]);
  if (subject.kind === 'contact' || subject.kind === 'affair') facts.push(['亲密度', contactIntimacy(subject.person) + ' / 100']);
  if (subject.kind !== 'member' || relationship === '伴侣') {
    if (person.compatibility !== undefined) facts.push(['合拍度', person.compatibility + '%']);
    if (subject.kind !== 'member' && person.affection !== undefined) facts.push(['好感', person.affection + ' / 100']);
  }
  if (subject.kind === 'affair' || (subject.kind === 'contact' && subject.actorId === activePerson(game).id && subject.person.dating)) {
    const wage = playerLoverWage(game, subject.person);
    facts.push(['工资入账', wage ? '每月 ' + money(wage) + ' 全额计入家账' :
      (subject.person.affection ?? 0) >= fullWageAffection ? '当前没有可入账的工资' : '好感达到 ' + fullWageAffection + ' 后全额计入家账']);
  }
  const history = person.history ?? (subject.kind === 'member' && subject.person.parentId
    ? [{ year: person.birthYear, month: person.birthMonth, text: person.name + '出生了。' }] : []);
  return { age, relationship, facts, profile, history, portrait: subject.kind === 'member' ? portraitAtAge(subject.person, age) : person.portrait };
}

export function ProfileDialog({ game, subject, onClose, play }: {
  game: Game; subject: Subject; onClose: () => void; play: (operation: (current: Game) => Game) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const [view, setView] = useState<'information' | 'history'>('information');
  const [name, setName] = useState('');
  const { age, relationship, facts, profile, history, portrait } = describe(game, subject);
  const target = subject.kind === 'member' ? subject.person.id : subject.kind === 'contact' ? `contact:${subject.actorId}:${subject.person.name}` :
    subject.kind === 'affair' ? `affair:${subject.person.name}` : null;
  const available = !game.event && target !== null ? familyMoves(game).filter(action => action.target === target) : [];
  const resignation = available.find(action => action.move.type === 'resign-civil-service');
  const actions = available.filter(action => action !== resignation);
  const member = subject.kind === 'member' ? subject.person : null;
  const canWork = member && !game.event && canSeekWork(game, member);
  const canRename = member && parentIds(game, member).includes(activePerson(game).id);
  const civil = member && isCivilServant(member);
  const nextRank = member && civilService.ranks[(member.jobRank ?? 0) + 1];
  const matches = member && canWork && !civil ? matchingJobs(member, age).slice(0, 3).map(match => jobs[match.id].title) : [];

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => { if (element?.open) element.close(); };
  }, []);

  function close() {
    dialog.current?.close();
    onClose();
  }

  function act(move: FamilyMove) {
    if (move.type !== 'partner-time' && move.type !== 'child-time' && move.type !== 'former-time' && move.type !== 'date' && move.type !== 'meet-contact' &&
        move.type !== 'get-to-know' && move.type !== 'stop-dating' && move.type !== 'talk-feelings') close();
    play(current => {
      const next = playFamilyMove(current, move);
      if (!current.event && next.event?.kind === 'contact-confession') close();
      return next;
    });
  }

  return (
    <dialog ref={dialog} className={styles.profileDialog} aria-labelledby={heading} onCancel={event => {
      event.preventDefault();
      close();
    }}>
      <div className={styles.profileHeader}>
        <Avatar portrait={portrait} />
        <div>
          <p className={styles.setting}>{relationship}</p>
          <h2 id={heading}>{subject.person.name}</h2>
          <p>{member && !isAlive(game, member) ? '享年 ' : ''}{age} 岁</p>
        </div>
        <button type="button" className={styles.profileClose} onClick={close} aria-label="关闭人物档案">×</button>
      </div>
      {profile && <div className={styles.profileTabs} role="group" aria-label="人物档案栏目">
        <button type="button" aria-pressed={view === 'information'} onClick={() => setView('information')}>信息</button>
        <button type="button" aria-pressed={view === 'history'} onClick={() => setView('history')}>经历</button>
      </div>}
      {view === 'information' ? (
        <>
          {actions.length > 0 && (
            <section className={styles.profileActions} aria-labelledby={heading + '-actions'}>
              <h3 id={heading + '-actions'}>{subject.kind === 'contact' ? '相处安排' : '人物操作'}</h3>
              <ul>
                {actions.map(({ move, label, hint, disabled }) => {
                  const description = heading + '-' + move.type;
                  return (
                    <li key={move.type}>
                      <button type="button" className={styles.secondary} data-tone={move.type === 'divorce' || move.type === 'talk-feelings' ? 'warning' : undefined}
                        aria-describedby={description} disabled={disabled} onClick={() => act(move)}>{label}</button>
                      <small id={description}>{hint}</small>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {canWork && member && (
            <section className={styles.profileActions} aria-label={civil ? '公务员职业' : '求职与进修'}>
              <h3>{civil ? '公务员职业' : '求职与进修'}</h3>
              {civil ? <p className={styles.careerMatch}>{nextRank ? '下一职级 ' + nextRank + ' · 按考核表现和任职年限晋升' : '已达当前最高职级'}</p> :
                matches.length > 0 && <p className={styles.careerMatch}>当前较匹配的岗位 · {matches.join('、')}</p>}
              <ul>
                {!civil && <li><button type="button" className={styles.secondary} onClick={() => play(current => toggleJobSearch(current, member.id))}>
                  {member.seekingJob ? '暂停求职' : '投递简历'}</button>
                  <small>{member.seekingJob ? '求职中 · 机会将以面试弹窗出现' : '学历、专业、能力与特长会影响面试机会'}</small></li>}
                {(Object.keys(professionalTraining) as TrainingKind[]).filter(program => canTrain(game, member, program)).map(program => (
                  <li key={program}><button type="button" className={styles.secondary} onClick={() => {
                    close();
                    play(current => requestTraining(current, member.id, program));
                  }}>{professionalTraining[program].title}</button><small>报名费用 {money(professionalTraining[program].fee)}</small></li>
                ))}
                {resignation && <li><button type="button" className={styles.secondary} data-tone="warning"
                  onClick={() => act(resignation.move)}>{resignation.label}</button><small>{resignation.hint}</small></li>}
              </ul>
            </section>
          )}
          {!game.event && canRename && member && (
            <details className={styles.rename}>
              <summary>更改名字</summary>
              <form onSubmit={event => {
                event.preventDefault();
                play(current => renameChild(current, member.id, name));
                setName('');
              }}>
                <label><span>新名字</span><input maxLength={18} required value={name} placeholder={member.name} onChange={event => setName(event.target.value)} /></label>
                <button className={styles.secondary} type="submit" disabled={!name.trim()}>保存名字</button>
              </form>
            </details>
          )}
          {profile && <div className={styles.traits} aria-label="人物属性" role="group">
            {(Object.keys(traits) as (keyof typeof traits)[]).map(key => (
              <div key={key} data-trait={key}>
                <label>
                  <span>{traits[key]}</span><strong>{profile[key]}<span> / 100</span></strong>
                  <meter min={0} max={100} value={profile[key]} aria-label={traits[key]} />
                </label>
              </div>
            ))}
          </div>}
          {facts.length > 0 && <dl className={styles.profileFacts}>
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>}
        </>
      ) : history.length ? (
        <ol className={styles.profileHistory}>
          {history.map((entry, index) => (
            <li key={index}>
              <time dateTime={`${entry.year}-${String(entry.month).padStart(2, '0')}`}>{entry.year} 年 {entry.month} 月</time>
              <p>{entry.text}</p>
            </li>
          ))}
        </ol>
      ) : <p className={styles.profileEmpty}>还没有个人经历记录。</p>}
    </dialog>
  );
}
