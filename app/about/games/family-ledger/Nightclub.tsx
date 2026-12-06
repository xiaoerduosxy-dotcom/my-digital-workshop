import Image from 'next/image';
import { money, nightclubProjects, type NightclubScene } from './content';
import { canApplyForJobs, venueShiftAvailable, visitVenue, type Game, type Person } from './game';
import styles from './nightclub.module.css';

export function NightclubArt({ scene, animated = false }: { scene: NightclubScene; animated?: boolean }) {
  return (
    <div className={styles.art} data-scene={scene} data-motion={animated} aria-hidden="true">
      <Image src={'/games/family-ledger/nightclub/' + nightclubProjects[scene].image + '.webp'} alt=""
        width={960} height={540} unoptimized loading={animated ? 'eager' : 'lazy'} />
    </div>
  );
}

const scenes = Object.keys(nightclubProjects) as NightclubScene[];

export function NightclubProjects({ game, visitor, play }: { game: Game; visitor: Person; play: (operation: (game: Game) => Game) => void }) {
  const canApply = canApplyForJobs(game, visitor);
  return (
    <div className={styles.projects} aria-label="夜总会项目" role="group">
      {scenes.map(scene => {
        const { title, note, price } = nightclubProjects[scene];
        const blockedWork = (scene === 'shift' || scene === 'interview') && !canApply;
        const disabled = blockedWork || (scene === 'shift' ? !venueShiftAvailable(game, visitor) : price < 0 && game.money < -price);
        const fee = blockedWork ? '离开公职后可参加' : scene === 'shift' && disabled ? '本月已打过零工' :
          price === 0 ? '领取面试邀约' : money(Math.abs(price), price > 0);
        return (
          <button type="button" key={scene} className={styles.project} aria-label={title + ' · ' + fee} disabled={disabled}
            onClick={() => play(current => visitVenue(current, 'nightclub', visitor.id, scene))}>
            <NightclubArt scene={scene} />
            <span className={styles.projectText}>
              <strong>{title}</strong><span>{note}</span><small>{fee}</small>
            </span>
          </button>
        );
      })}
    </div>
  );
}
