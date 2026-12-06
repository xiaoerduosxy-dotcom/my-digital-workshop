import Image from 'next/image';
import type { CSSProperties } from 'react';
import { cast, locations, type CastId } from './jie-deng-world';
import styles from './jie-deng.module.css';

export type LocationId = keyof typeof locations;

export function art(id: LocationId | CastId) {
  if (id === 'yanan') return '/games/jie-deng/divine/yanan-jade-disc.webp';
  if (id === 'zhaoyan') return '/games/jie-deng/divine/zhaoyan-crown.webp';
  if (id === 'changheng') return '/games/jie-deng/divine/changheng-v3.webp';
  if (id === 'lu') return '/games/jie-deng/divine/lu-v4.webp';
  if (!Object.hasOwn(cast, id)) return `/games/jie-deng/${id}.webp`;
  const revision = id === 'wenyan' ? 2 : 3;
  return `/games/jie-deng/divine/${id}.webp?v=${revision}`;
}

export function Avatar({ id, className }: { id: CastId; className?: string }) {
  return (
    <span className={`${styles.avatar} ${className ?? ''}`} data-character={id} style={{ '--character-color': cast[id].color } as CSSProperties}>
      <Image src={art(id)} alt="" width={512} height={1016} unoptimized />
    </span>
  );
}

export function Backdrop({ place, priority = false }: { place: LocationId; priority?: boolean }) {
  return <Image src={art(place)} alt="" className={styles.backdrop} fill preload={priority} sizes="100vw" unoptimized />;
}

export function SceneCast({ ids, speaking, memory, onProfile }: {
  ids: CastId[]; speaking?: CastId | 'narrator'; memory?: boolean; onProfile: (id: CastId) => void;
}) {
  return (
    <div className={styles.stageCast} data-count={ids.length} data-memory={memory || undefined}>
      {ids.map(id => (
        <button key={id} className={styles.stageActor} type="button" data-speaking={speaking === id || undefined}
          aria-label={`查看${cast[id].name}的人物卡`} onClick={() => onProfile(id)}>
          <Image src={art(id)} alt="" width={512} height={1016} unoptimized />
        </button>
      ))}
    </div>
  );
}
