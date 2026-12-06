import { useState } from 'react';
import { Avatar, type ProfileTarget } from './CharacterProfile';
import { money, venues } from './content';
import { activePerson, careerPeople, contactIntimacy, contactsFor, familyMoves, openSocialInvitation, personAge, socialRecommendations, type Game } from './game';
import { activityGroups, invitationText, socialActivities } from './social-activities';
import styles from './social-view.module.css';
import gameStyles from './family-ledger.module.css';

const pageSize = 6;
const filters = { all: '全部', dates: '约会', ...activityGroups } as const;
type Filter = keyof typeof filters;

export function SocialView({ game, play, inspect }: {
  game: Game; play: (operation: (current: Game) => Game) => void; inspect: (target: ProfileTarget) => void;
}) {
  const people = careerPeople(game).filter(person => personAge(person, game.year, game.month) >= 18);
  const main = activePerson(game);
  const [memberId, setMemberId] = useState(() => people.find(person => person.id === main.id && contactsFor(game, person.id).length)?.id ??
    people.find(person => contactsFor(game, person.id).length)?.id ?? main.id);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const actor = people.find(person => person.id === memberId) ?? people[0];
  const actorId = actor?.id ?? main.id;
  const known = contactsFor(game, actorId);
  const affairs = actorId === main.id ? game.affairs ?? [] : [];
  const affairNames = new Set(affairs.map(contact => contact.name));
  const contacts = [...known, ...affairs.filter(contact => !known.some(person => person.name === contact.name))];
  const datingView = filter === 'dates';
  const dateActions = new Map<string, { label: string; hint: string }>();
  if (datingView) {
    for (const action of familyMoves(game)) {
      const { move } = action;
      if (move.type === 'date' || move.type === 'talk-feelings' || move.type === 'get-to-know') {
        if (move.actorId === actorId && move.contactName) dateActions.set(move.contactName, action);
      }
    }
  }
  const directory = datingView ? contacts.filter(contact => dateActions.has(contact.name)) : contacts;
  const term = query.trim().toLocaleLowerCase('zh-CN');
  const results = directory.filter(contact => [contact.name, contact.job, contact.hobby, contact.company, contact.industry]
    .some(detail => detail?.toLocaleLowerCase('zh-CN').includes(term)));
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const shown = results.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
  const recommendations = actor && filter !== 'dates' ? socialRecommendations(game, actorId, filter === 'all' ? undefined : filter) : [];
  const ventures = game.ventures?.filter(project => project.actorId === actorId) ?? [];
  const gifts = game.gifts?.filter(gift => gift.actorId === actorId).slice(0, 4) ?? [];
  const openProfile = (name: string) => inspect(affairNames.has(name) ? { kind: 'affair', name } : { kind: 'contact', actorId, name });

  return (
    <div className={styles.social}>
      <header className={styles.heading}>
        <div><h2>社交</h2><p>看看最近谁想见面，谁有工作消息或合作打算。</p></div>
        {actor && <label className={styles.member}>为谁安排
          <select value={actorId} onChange={event => {
            setMemberId(Number(event.target.value)); setQuery(''); setPage(0);
          }}>
            {people.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}
          </select>
        </label>}
      </header>

      <section className={styles.invitations} aria-labelledby="social-invitation-title">
        <div className={styles.sectionTop}>
          <h3 id="social-invitation-title">{datingView ? '约见与约会' : '近期邀约'}</h3>
          <div className={styles.filters} role="group" aria-label="邀约类型">
            {(Object.keys(filters) as Filter[]).map(id => <button type="button" key={id} aria-pressed={filter === id}
              onClick={() => {
                if (id === 'dates' || datingView) { setQuery(''); setPage(0); }
                setFilter(id);
              }}>{filters[id]}</button>)}
          </div>
        </div>
        {datingView ? <p className={styles.datingHelp}>点开联系人查看相处安排。女性和女性、男性和男性都可以约会。</p> :
          recommendations.length ? <div className={styles.cards}>
          {recommendations.map(invite => {
            const activity = socialActivities[invite.activity];
            const person = invite.contact;
            return (
              <article key={invite.contactName + '-' + invite.activity} className={styles.invite} data-group={activity.group}>
                <div className={styles.inviteTop}>
                  <span>{activityGroups[activity.group]}</span>
                  <button type="button" aria-haspopup="dialog" aria-label={'查看' + person.name + '的人物档案'}
                    className={styles.avatarButton} onClick={() => openProfile(person.name)}><Avatar portrait={person.portrait} /></button>
                </div>
                <h4>{activity.title}</h4>
                <p>{invitationText(person, invite.activity)}</p>
                <div className={styles.inviteBottom}>
                  <small>{activity.cost ? money(activity.cost) + ' · ' : ''}{activity.effect} · 亲密度 {contactIntimacy(person)}/100</small>
                  <button type="button" aria-label={'查看' + person.name + '的' + activity.title + '邀约'}
                    onClick={() => play(current => openSocialInvitation(current, invite))}>查看邀约 <span aria-hidden="true">→</span></button>
                </div>
              </article>
            );
          })}
        </div> : <div className={styles.empty}>
          <p>{contacts.length ? '这类邀约暂时没有新的消息。' : '认识新朋友后，邀约会出现在这里。'}</p>
          {!contacts.length && actor && <button type="button" className={gameStyles.secondary}
            onClick={() => inspect({ kind: 'member', id: actor.id })}>去参加聚会</button>}
        </div>}
      </section>

      {!datingView && ventures.length > 0 && <section className={styles.ventures} aria-labelledby="social-ventures-title">
        <h3 id="social-ventures-title">正在合作</h3>
        <ul>{ventures.map(project => <li key={project.contactName + '-' + project.startAt}>
          <strong>与{project.contactName}合伙的小生意</strong>
          <span>剩 {project.monthsLeft} 个月 · 已分成 {money(project.earned)} · 投入 {money(project.capital)}</span>
        </li>)}</ul>
      </section>}
      {!datingView && gifts.length > 0 && <section className={styles.ventures} aria-labelledby="social-gifts-title">
        <h3 id="social-gifts-title">最近收到的心意</h3>
        <ul>{gifts.map((gift, index) => <li key={gift.contactName + '-' + index}>
          <strong>{gift.contactName}</strong><span>{gift.item ?? money(gift.amount, true)}</span>
        </li>)}</ul>
      </section>}

      <section className={styles.directory} aria-labelledby="social-contacts-title">
        <div className={styles.sectionTop}>
          <h3 id="social-contacts-title">{datingView ? '约会联系人' : '联系人'} <small>{directory.length}</small></h3>
          {directory.length > 0 && <input type="search" aria-label="搜索联系人" placeholder="搜姓名、职业或兴趣" value={query}
            onChange={event => { setQuery(event.target.value); setPage(0); }} />}
        </div>
        {shown.length ? <ul>{shown.map(contact => {
          const age = personAge(contact, game.year, game.month);
          const source = contact.affair || affairNames.has(contact.name) ? '婚外关系' :
            contact.dating ? '恋人' : contact.affection !== undefined ? '正在了解' : contact.connection === 'coworker' ? '同事' :
            contact.metAt ? venues[contact.metAt].name + '认识' : '朋友';
          const action = dateActions.get(contact.name);
          return (
            <li key={contact.name}>
              <button type="button" aria-haspopup="dialog" aria-describedby={action ? 'social-bond-' + contact.name : undefined}
                aria-label={action ? '查看' + contact.name + '的约会安排' : undefined}
                onClick={() => openProfile(contact.name)}>
                <Avatar portrait={contact.portrait} />
                <span><strong>{contact.name}</strong><small>{source} · {action ? (contact.look === 'woman' ? '女' : '男') + ' · ' + action.label :
                  age >= 90 ? '已故' : contact.job + ' · ' + contact.hobby}</small>
                  <small id={'social-bond-' + contact.name} className={styles.bond}>亲密度 {contactIntimacy(contact)}/100</small>
                  {action && <small>{action.hint}</small>}</span>
                <span aria-hidden="true">›</span>
              </button>
            </li>
          );
        })}</ul> : <p className={styles.noContacts}>{directory.length ? '没有找到符合条件的联系人。' :
          datingView ? '目前没有可安排约见或约会的联系人。' : '还没有留下联系方式的人。'}</p>}
        {pageCount > 1 && <div className={styles.pagination} aria-label="联系人分页">
          <button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>上一页</button>
          <span>{currentPage + 1} / {pageCount}</span>
          <button type="button" disabled={currentPage >= pageCount - 1} onClick={() => setPage(currentPage + 1)}>下一页</button>
        </div>}
      </section>
    </div>
  );
}
