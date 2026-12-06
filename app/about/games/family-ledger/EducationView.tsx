import { Avatar, portraitAtAge, type ProfileTarget } from './CharacterProfile';
import { money } from './content';
import { educationOverview } from './education';
import { canGuide, isAlive, occupation, personalIncome, personAge, type Game } from './game';
import styles from './family-ledger.module.css';

export function EducationView({ game, inspect }: { game: Game; inspect: (target: ProfileTarget) => void }) {
  const children = game.people.filter(person => person.parentId && canGuide(game, person) && isAlive(game, person) &&
    (person.education || personAge(person, game.year, game.month) < 18));
  return (
    <>
      <h2>子女培养</h2>
      {children.length ? (
        <div className={styles.studentList}>
          {children.map(person => {
            const age = personAge(person, game.year, game.month);
            const study = educationOverview(person, age);
            return (
              <article key={person.id} className={styles.studentCard} aria-label={person.name + '的培养记录'}>
                <div className={styles.studentHeader}>
                  <button type="button" className={styles.avatarTrigger} aria-haspopup="dialog"
                    aria-label={'查看' + person.name + '的人物档案'} onClick={() => inspect({ kind: 'member', id: person.id })}>
                    <Avatar portrait={portraitAtAge(person, age)} />
                  </button>
                  <div><h3>{person.name} <small>{age} 岁</small></h3>
                    <p>{study?.school ?? (age < 3 ? '学龄前' : '等待本阶段入学安排')}</p>
                  </div>
                </div>
                <dl className={styles.studentFacts}>
                  {study?.score !== undefined ? (
                    <div><dt>高考成绩</dt><dd>{study.score} / 750</dd></div>
                  ) : study?.grade != null ? (
                    <div><dt>最近成绩</dt><dd>{study.grade} / 100 <small>{study.change > 0 ? '+' + study.change : study.change < 0 ? study.change : null}</small></dd></div>
                  ) : null}
                  {study?.talent && <div><dt>特长</dt><dd>{study.talent}</dd></div>}
                  {study?.admission !== undefined && <div><dt>中考成绩</dt><dd>{study.admission} / 100</dd></div>}
                  {study?.major && <div><dt>大学专业</dt><dd>{study.major}</dd></div>}
                  {Boolean(study?.supportMonths) && <div><dt>补习剩余</dt><dd>{study?.supportMonths} 个月</dd></div>}
                  {study?.graduated || person.education?.leftSchool ? (
                    <div><dt>职业与月收入</dt><dd>{occupation(person, age)} · {money(personalIncome(person, age))}</dd></div>
                  ) : <div><dt>每月学费</dt><dd>{money(study?.tuition ?? 0)}</dd></div>}
                </dl>
              </article>
            );
          })}
        </div>
      ) : <p className={styles.hint}>孩子出生后，入学安排、成绩和特长会记录在这里。</p>}
    </>
  );
}
