'use client';

import Link from 'next/link';
import { useEffect, useSyncExternalStore } from 'react';
import WorkPavilion from './WorkPavilion';
import BaisiProject from './baisi/BaisiProject';
import styles from './work.module.css';

const projects = [
  { id: 'baisi', name: '百思智能应用', kind: '百分点科技集团' },
  { id: 'aidg', name: 'AIDG', english: 'AIDG / DATA GOVERNANCE', kind: '智能数据治理', caption: '把复杂的项目，慢慢讲清楚。', note: '项目背景、关键方案与可公开的案例材料，正在整理。', scene: '数据与连接', accent: 'lilac' },
  { id: 'sdp', name: 'SDP', english: 'SDP / PROJECT NOTES', kind: '工作项目', caption: '从问题到方案，留下思考的过程。', note: '项目介绍与我的具体职责，待补充。', scene: '结构与流程', accent: 'sand' },
  { id: 'crm', name: 'CRM', english: 'CRM / PROJECT NOTES', kind: '工作项目', caption: '不只展示结果，也记录过程。', note: '项目介绍、关键设计与成果，待补充。', scene: '人与协作', accent: 'rose' },
] as const;

type UnfinishedProject = Exclude<typeof projects[number], { id: 'baisi' }>;
const defaultProject = projects[0];

function getActiveProject() {
  return projects.find(({ id }) => window.location.hash === `#${id}`) ?? defaultProject;
}

function subscribeToProject(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function ProjectScene({ project }: { project: UnfinishedProject }) {
  return (
    <div className={styles.scene} data-accent={project.accent}>
      <div className={styles.sceneTop}><span>{project.scene}</span><span>展示示意 · 非项目界面</span></div>
      <div className={styles.sceneArt} aria-hidden="true">
        <div className={styles.orbit} />
        <div className={styles.steps}><i /><i /><i /></div>
        <div className={styles.portal}><div className={styles.portalInset} /></div>
        <div className={styles.panel}>
          <div className={styles.panelHead}><i /><i /><i /></div>
          <div className={styles.panelBody}>
            <div className={styles.panelSide}><i /><i /><i /><i /></div>
            <div className={styles.panelMain}><div className={styles.mockHeading} /><div className={styles.mockLine} /><div className={styles.mockBlocks}><i /><i /><i /></div><div className={styles.mockRows}><i /><i /><i /></div></div>
          </div>
        </div>
        <div className={styles.floatingTile}>{project.name}<span>PROJECT</span></div>
        <div className={styles.plinth} />
      </div>
      <div className={styles.sceneBottom}><span>JERRY’S WORKROOM</span><span>项目画面待补充</span></div>
    </div>
  );
}

function ProjectPlaceholder({ project }: { project: UnfinishedProject }) {
  return (
    <>
      <ProjectScene project={project} />
      <div className={styles.projectSummary}><div><h3>关于这个项目</h3><p>{project.note}</p></div><div><h3>我的参与</h3><p>具体职责与代表性工作将在案例中展开。</p></div></div>
      <details className={styles.notes}>
        <summary><span>案例笔记<span className={styles.notesHint}>背景 · 职责 · 方案 · 复盘</span></span><span className={styles.plus} aria-hidden="true" /></summary>
        <div className={styles.notesBody}><p>这篇案例还在整理中，后续会补充可公开的资料。</p><dl><div><dt>项目背景</dt><dd>项目服务的对象，以及需要解决的问题。</dd></div><div><dt>我的工作</dt><dd>我负责的范围、关键判断和具体产出。</dd></div><div><dt>方案与复盘</dt><dd>可公开的界面、流程、结果，以及回头看的思考。</dd></div></dl></div>
      </details>
    </>
  );
}

export default function WorkStudio() {
  const project = useSyncExternalStore(subscribeToProject, getActiveProject, () => defaultProject);
  const active = project.id;

  useEffect(() => {
    if (window.location.hash === `#${active}`) {
      document.getElementById(active)?.scrollIntoView();
    }
  }, [active]);

  return (
    <main className={styles.page}>
      <a href={`#${active}`} className={styles.skip} onClick={(event) => {
        event.preventDefault();
        document.getElementById(active)?.scrollIntoView();
        document.getElementById(`${active}-title`)?.focus({ preventScroll: true });
      }}>跳到项目内容</a>
      <header className={styles.topbar}>
        <Link href="/about" className={styles.back}><span className={styles.doorIcon} aria-hidden="true" />Jerry 的世界</Link>
        <span className={styles.brand}>数字造物工坊 <span>/ JERRY’S WORKROOM</span></span>
        <Link href="/" className={styles.home}>网站首页</Link>
      </header>
      <div className={styles.layout}>
        <WorkPavilion projects={projects} active={active} />
        <div id="work-content" className={styles.content}>
          <section key={active} id={active} className={styles.project} aria-labelledby={`${active}-title`}>
            <div className={styles.projectMeta}>
              {project.id !== 'baisi' && <span>{project.english}</span>}
              <span>{project.kind}</span>
            </div>
            <div className={styles.projectHeading}>
              <div>
                <h2 id={`${active}-title`} tabIndex={-1}>{project.name}</h2>
                {project.id !== 'baisi' && <p>{project.caption}</p>}
              </div>
              {project.id !== 'baisi' && <span className={styles.projectStamp}>案例整理中</span>}
            </div>
            {project.id === 'baisi' ? <BaisiProject /> : <ProjectPlaceholder project={project} />}
          </section>
          <footer className={styles.footer}>JERRY’S DIGITAL WORKSHOP</footer>
        </div>
      </div>
    </main>
  );
}
