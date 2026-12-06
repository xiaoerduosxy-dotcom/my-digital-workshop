import { useState } from 'react';
import BaisiRetrospective from './BaisiRetrospective';
import styles from './baisi.module.css';

const frontViews = {
  answer: { title: '百思问答', purpose: '从内部资料中找答案', topic: '销售制度', prompt: '申请退货需要提交哪些材料？' },
  query: { title: '百思问数', purpose: '用自然语言查询业务数据', topic: '订单分析', prompt: '本季度各区域有多少笔退货订单？' },
  report: { title: '百思报告', purpose: '把数据和判断整理成报告', topic: '订单分析', prompt: '生成一份本季度退货分析简报。' },
} as const;

type FrontView = keyof typeof frontViews;
type View = FrontView | 'admin';

const frontIds: FrontView[] = ['answer', 'query', 'report'];
const returnOrders = [
  { area: '华东', count: 32 },
  { area: '华北', count: 21 },
  { area: '华南', count: 17 },
];
const totalReturns = returnOrders.reduce((total, { count }) => total + count, 0);
const maxReturns = Math.max(...returnOrders.map(({ count }) => count));

function FrontResult({ view }: { view: FrontView }) {
  if (view === 'answer') {
    return (
      <div className={styles.demoResult}>
        <h4>问答结果</h4>
        <p>提交退货申请、原订单编号和退货原因。如果涉及商品问题，可附上照片或情况说明。</p>
        <details className={styles.demoDetail}>
          <summary>查看文档引用</summary>
          <p>《退货处理流程》（演示资料）· 申请材料一节</p>
        </details>
      </div>
    );
  }

  if (view === 'query') {
    return (
      <div className={styles.demoResult}>
        <h4>各区域退货订单（笔）</h4>
        <dl className={styles.demoChart}>
          {returnOrders.map(({ area, count }) => (
            <div key={area}>
              <dt>{area}</dt>
              <dd><span aria-hidden="true"><i style={{ width: `${count / maxReturns * 100}%` }} /></span><strong>{count}</strong></dd>
            </div>
          ))}
        </dl>
        <details className={styles.demoDetail}>
          <summary>查看查询口径</summary>
          <p>在订单分析主题中，按申请时间筛选本季度记录，再按区域统计去重后的退货订单数。</p>
        </details>
      </div>
    );
  }

  return (
    <div className={styles.demoResult}>
      <h4>本季度退货分析简报</h4>
      <p>本季度共记录 {totalReturns} 笔退货订单。华东有 {returnOrders[0].count} 笔，后续可结合各区域总订单量核对退货率。</p>
      <details className={styles.demoDetail}>
        <summary>查看报告大纲</summary>
        <ol>
          <li>本季度退货概况</li>
          <li>各区域退货分布</li>
          <li>待核对的数据与后续行动</li>
        </ol>
      </details>
    </div>
  );
}

export default function BaisiProject() {
  const [view, setView] = useState<View>('answer');

  return (
    <>
      <details open className={styles.prototype}>
        <summary className={styles.prototypeSummary}>
          <span className={styles.prototypeTitle}>产品交互演示</span>
          <span className={styles.prototypeLabel}>演示数据</span>
        </summary>
        <nav className={styles.previewNav} aria-label="切换产品演示">
          <div role="group" aria-label="前台" className={styles.previewGroup}>
            <span aria-hidden="true">前台</span>
            {frontIds.map((id) => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>
                {frontViews[id].title}
              </button>
            ))}
          </div>
          <div role="group" aria-label="后台" className={styles.previewGroup}>
            <span aria-hidden="true">后台</span>
            <button type="button" aria-pressed={view === 'admin'} onClick={() => setView('admin')}>配置后台</button>
          </div>
        </nav>
        <div className={styles.stage}>
          {view !== 'admin' && (
            <section key={view} className={styles.frontPreview} aria-label={frontViews[view].title}>
              <div className={styles.demoPrompt}>
                <span className={styles.demoLabel}>前台流程示意</span>
                <h3>{frontViews[view].purpose}</h3>
                <p className={styles.demoTopic}>主题 · {frontViews[view].topic}</p>
                <p className={styles.demoQuestion}>{frontViews[view].prompt}</p>
              </div>
              <FrontResult view={view} />
            </section>
          )}
          <iframe
            hidden={view !== 'admin'}
            className={styles.prototypeFrame}
            src="/prototypes/baixiaosi/index.html"
            title="百小思后台交互原型"
            sandbox="allow-scripts"
            loading="lazy"
          />
        </div>
      </details>

      <BaisiRetrospective />
    </>
  );
}
