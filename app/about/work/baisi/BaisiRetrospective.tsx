import styles from './baisi.module.css';

const capabilities = [
  { name: '百思问答', description: '查制度、手册和业务资料，回答附文档引用。' },
  { name: '百思问数', description: '用自然语言查业务指标，返回数据、图表和解读。' },
  { name: '百思报告', description: '汇集知识、数据和图表，可编辑并导出 Word 或 PDF。' },
];

const deliverySteps = [
  { name: '确定业务任务', description: '先明确高频问题、使用角色、可用的数据源和验收依据。' },
  { name: '配置数据与权限', description: '关联主题表，补充字段与指标口径，确认不同角色的访问范围。' },
  { name: '联调与试用', description: '走查提问、结果展示和报告生成，覆盖歧义、缺数与越权等情况。' },
  { name: '按任务验收', description: '用标准答案核对结果，记录人工复核和修正成本，再决定是否放宽范围。' },
];

export default function BaisiRetrospective() {
  return (
    <article className={styles.review} aria-labelledby="baisi-review-title">
      <header className={styles.reviewHeader}>
        <h3 id="baisi-review-title">项目复盘</h3>
      </header>

      <section className={styles.background} aria-labelledby="baisi-background-title">
        <h4 id="baisi-background-title">项目背景</h4>
        <p className={styles.lead}>百思智能应用（百小思）面向政企客户，让业务人员用自然语言查内部知识、查询业务数据，并把结果整理成报告。</p>
        <p>过去，员工找办事流程要翻制度，临时查指标要等数据团队，一份经营简报还要重复取数和核对口径。前台把这三类任务放进同一个入口，后台由管理员配置可查询的主题、字段含义和访问权限。上方可切换查看三种前台流程和配置后台原型。</p>

        <figure className={styles.capabilityMap} aria-labelledby="baisi-capabilities">
          <figcaption id="baisi-capabilities">业务人员使用的前台</figcaption>
          <dl className={styles.capabilityGrid}>
            {capabilities.map(({ name, description }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.foundation}>
            <strong>管理员使用的后台</strong>
            <span>维护文件知识、库表主题与访问权限</span>
          </div>
        </figure>
        <p className={styles.contextNote}>客户可按业务需要单独部署某个模块。问答主要依赖文件知识，问数与报告共用已配置的库表主题。</p>
      </section>

      <div className={styles.reviewDetails}>
        <details className={styles.disclosure}>
          <summary>
            <h4>交付过程与结果<span>从备好数据到验证真实任务</span></h4>
          </summary>
          <div className={styles.detailBody}>
            <p>政企本地部署的难点之一，是把同一套产品接到不同客户的数据上。以问数为例，主题决定能查哪些表，字段说明告诉模型各列的业务含义，权限决定当前用户能拿到哪些结果。这三项准备好了，业务人员才能在选定范围内自助查数。</p>

            <figure className={styles.delivery} aria-labelledby="baisi-delivery-flow">
              <figcaption id="baisi-delivery-flow">以一个业务主题组织交付</figcaption>
              <ol className={styles.deliveryFlow} role="list">
                {deliverySteps.map(({ name, description }) => (
                  <li key={name}>
                    <strong>{name}</strong>
                    <span>{description}</span>
                  </li>
                ))}
              </ol>
            </figure>

            <p>联调时需要分别核对 SQL 能否执行、表和字段是否选对、指标口径是否一致，以及结果能否对上标准答案。报告还要检查章节数据与图表是否一致，缺失数据是否在对应章节标出。授权验收可用不同角色对同一主题提问，同时核对查询结果和导出的数据。</p>

            <dl className={styles.evidence}>
              <div>
                <dt>版本能力</dt>
                <dd>V1.0 产品资料记录了问答、问数、报告和后台配置能力，支持本地部署。问数支持 MySQL、Hive，报告的库表主题支持 MySQL。</dd>
              </div>
              <div>
                <dt>效果验证</dt>
                <dd>业务效果需要用客户环境里的任务记录来衡量，包括完成率、结果正确率和含复核的耗时。现有复盘材料能说明功能与流程，实测数据仍待补齐。</dd>
              </div>
            </dl>
          </div>
        </details>

        <details className={styles.disclosure}>
          <summary>
            <h4>复盘与反思<span>口径、复核成本与扩展条件</span></h4>
          </summary>
          <div className={styles.detailBody}>
            <section>
              <h5>先让一个主题的结果可核对</h5>
              <p>一条 SQL 可以执行，也可能把订单金额当成实收金额。回看这个项目，试点应先选一个客户、一个高频主题，由业务负责人确认指标口径和标准答案，再记录错误出在选表、过滤条件还是结果呈现。这样每次迭代都能找到最该改的位置。</p>
              <p>可展开的 SQL 对技术人员有用。面向业务人员，结果页还可以直接写明查了哪个指标、统计周期是什么、用了哪些筛选条件。报告复核也可以从章节回到数据和引用，定位要补数的地方。</p>
            </section>

            <section>
              <h5>把人工复核计入效率</h5>
              <p>响应快只说明系统更快返回内容。要判断业务是否省时，需要用同一批任务、同一质量标准比较两条流程，并用最终采纳情况验证结果是否真的进入工作。</p>
              <figure className={styles.comparison} aria-labelledby="baisi-time-comparison">
                <figcaption id="baisi-time-comparison">同一查数任务的耗时构成</figcaption>
                <dl>
                  <div><dt>原流程</dt><dd>提出需求 → 等待取数 → 核对结果</dd></div>
                  <div><dt>问数流程</dt><dd>提问与澄清 → 自助取数 → 人工复核与修正</dd></div>
                </dl>
              </figure>
            </section>

            <section>
              <h5>先记录实施成本，再判断可复用范围</h5>
              <p>主题结构和配置流程可以跨客户复用，字段含义、权限和指标口径需要结合客户业务重新确认。交付时记录每个主题从接入到启用所需的人力，以及维护口径的成本，才能估算扩展到更多主题的投入。</p>
            </section>
          </div>
        </details>
      </div>
    </article>
  );
}
