import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { cityCover } from './family-ledger/content';
import styles from './game-library.module.css';

export const metadata: Metadata = {
  title: '工坊小游戏｜数字造物工坊',
  description: '选择《界灯纪》或《岁岁人家》，体验原创互动故事与家族经营游戏。',
};

const games = [
  {
    id: 'jie-deng',
    title: '界灯纪',
    genre: '互动故事',
    description: '陪初醒的晏安探索界隙、结识伙伴，让白沙坳重新通船。',
    cover: '/games/jie-deng/terrace.webp',
  },
  {
    id: 'family-ledger',
    title: '岁岁人家',
    genre: '家族经营',
    description: '在现代都市找工作、结识伴侣、组建家庭，看日子一天天往前走。登录账号后进度自动保存在云端。',
    cover: cityCover,
    href: 'https://suisui-pingan-49258.app.workbuddy.host/?sharecode=NH6SFNG346',
  },
];

export default function GamesPage() {
  return (
    <main className={styles.page}>
      <nav className={styles.navigation} aria-label="页面导航">
        <Link href="/about" className={styles.back}><span aria-hidden="true">←</span> 返回关于我</Link>
        <Link href="/" className={styles.brand}>数字造物工坊</Link>
      </nav>
      <section className={styles.library} aria-labelledby="games-title">
        <h1 id="games-title">工坊小游戏</h1>
        <ul className={styles.games}>
          {games.map(game => {
            const card = (
              <>
                <div className={styles.art}>
                  <Image src={game.cover} alt="" fill sizes="(max-width: 690px) calc(100vw - 36px), (max-width: 1192px) 46vw, 548px" />
                </div>
                <div className={styles.details}>
                  <p id={`${game.id}-genre`} className={styles.genre}>{game.genre}</p>
                  <h2 id={`${game.id}-title`}>{game.title}</h2>
                  <p id={`${game.id}-description`} className={styles.description}>{game.description}</p>
                  <span className={styles.play} aria-hidden="true">进入游戏 <span>→</span></span>
                </div>
              </>
            );
            const shared = {
              className: styles.card,
              'data-game': game.id,
              'aria-labelledby': `${game.id}-title`,
              'aria-describedby': `${game.id}-genre ${game.id}-description`,
            };
            return (
              <li key={game.id}>
                {'href' in game && game.href ? (
                  <a {...shared} href={game.href} target="_blank" rel="noopener noreferrer">{card}</a>
                ) : (
                  <Link {...shared} href={`/about/games/${game.id}`}>{card}</Link>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
