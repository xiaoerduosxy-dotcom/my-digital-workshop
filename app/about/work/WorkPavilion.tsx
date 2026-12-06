import type { CSSProperties } from 'react';
import PavilionScenery from './PavilionScenery';
import styles from './work.module.css';

// Window positions use the vertical coordinates of the drawn facade.
const openings = {
  baisi: { y: 253, short: '政企 AI 应用' },
  aidg: { y: 390, short: '智能数据治理' },
  sdp: { y: 527, short: '项目简介待补充' },
  crm: { y: 664, short: '客户关系管理' },
} as const;

type ProjectId = keyof typeof openings;
type ProjectLink = { id: ProjectId; name: string };

export default function WorkPavilion({ projects, active }: {
  projects: readonly ProjectLink[];
  active: ProjectId;
}) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.pavilion}>
        <PavilionScenery />
        <h1 className={styles.indexHeading}>工作项目</h1>
        <nav aria-label="工作项目索引" className={styles.index}>
          {projects.map(({ id, name }) => {
            const opening = openings[id];
            const selected = active === id;
            return (
              <a key={id} href={`#${id}`} className={styles.projectLink}
                aria-label={`${name}，${opening.short}`}
                aria-current={selected ? 'location' : undefined}
                style={{ '--window-top': `${(opening.y - 5) / 1088 * 100}%` } as CSSProperties}>
                <span className={styles.windowGlass}>
                  <span className={styles.navName}>{name}</span>
                  <span className={styles.windowDescription}>{opening.short}</span>
                </span>
              </a>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
