import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { activityReward, dailyActions, escortLegs, ferryDay, type DailyActionId, type DailyActivity, type FerryRun } from './jie-deng-ferry';
import { Backdrop, type LocationId } from './jie-deng-visuals';
import styles from './jie-deng-activity.module.css';
import game from './jie-deng.module.css';

type PlayProps = {
  run: FerryRun;
  finished: boolean;
  onComplete: (move: DailyActivity) => void;
};

const activities = {
  work: { place: 'ferry', location: '白沙坳 · 河岸' },
  train: { place: 'terrace', location: '东山 · 练水台' },
  help: { place: 'ferry', location: '白沙坳 · 渡船' },
  escort: { place: 'ferry', location: '白沙坳 · 航道' },
} as const satisfies Record<DailyActionId, { place: LocationId; location: string }>;

const patrolPoints = [
  { id: 'post', label: '摸一摸木桩', done: '木桩已检查', note: '里面的木头还结实。你把松了的绳结又勒紧一扣。' },
  { id: 'branch', label: '捞起漂枝', done: '漂枝已清走', note: '枯枝正往系船的地方缠，你用竹篙把它挑回岸上。' },
  { id: 'buoy', label: '扶正浮标', done: '浮标已扶正', note: '浮标斜在水里，你把它拖回原来的位置。' },
] as const;

function RiverPatrol({ run, finished, onComplete }: PlayProps) {
  const [checked, setChecked] = useState<string[]>([]);
  const [note, setNote] = useState('船工请你沿岸照看三处。点一处看看，能顺手收拾的就收拾了。');

  function inspect(point: typeof patrolPoints[number]) {
    if (finished || checked.includes(point.id)) return;
    const next = [...checked, point.id];
    setChecked(next);
    setNote(point.id === 'buoy' && !run.clue && !run.project
      ? '浮标底下刻着指向浅水道的记号。你沿着记号往前看，那里能绕开坏码头。' : point.note);
    if (next.length === patrolPoints.length) onComplete({ kind: 'activity', id: 'work' });
  }

  return (
    <>
      <div className={styles.patrol} aria-label="河岸巡查点">
        {patrolPoints.map(point => (
          <button type="button" key={point.id} data-point={point.id} disabled={checked.includes(point.id)}
            onClick={() => inspect(point)}>
            <span aria-hidden="true">{checked.includes(point.id) ? '✓' : '◇'}</span>
            {checked.includes(point.id) ? point.done : point.label}
          </button>
        ))}
      </div>
      <section className={styles.console}>
        <p className={styles.progress}>河岸巡查 {checked.length} / {patrolPoints.length}</p>
        <p role="status">{note}</p>
      </section>
    </>
  );
}

const maxStrength = 6;

function WaterPractice({ run, finished, onComplete }: PlayProps) {
  const [round, setRound] = useState(0);
  const [strength, setStrength] = useState(1);
  const targets = (run.seed + ferryDay(run)) % 2 ? [2, 5, 3] : [3, 5, 2];
  const target = targets[Math.min(round, targets.length - 1)];
  const matched = strength === target;
  const status = finished ? '最后一波水退下去了。'
    : matched ? '界线贴住了水面，可以稳住这一波。'
      : strength < target ? '水还在往前顶，再添一点法力。' : '水被压得回卷，收一点法力。';

  function hold() {
    if (!matched || finished) return;
    const next = round + 1;
    setRound(next);
    if (next === targets.length) onComplete({ kind: 'activity', id: 'train' });
  }

  return (
    <>
      <div className={styles.water} data-matched={matched || undefined}
        style={{ '--strength': strength / maxStrength } as CSSProperties} aria-hidden="true">
        <span className={styles.wave} /><span className={styles.wave} /><span className={styles.wave} />
        <span className={styles.barrier} />
      </div>
      <section className={styles.console}>
        <p className={styles.progress}>稳住的水波 {round} / {targets.length}</p>
        <p>长衡让你把法力调到水纹标出的位置，稳住这一波，再接下一波。</p>
        <div className={styles.meterLabel}><span>法力 {strength}</span><span>水势 {target}</span></div>
        <div className={styles.meter} role="meter" aria-label="界线法力" aria-valuemin={0} aria-valuemax={maxStrength}
          aria-valuenow={strength} aria-valuetext={`法力 ${strength}，这一波水势 ${target}`}>
          <span className={styles.meterFill} style={{ width: `${strength / maxStrength * 100}%` }} />
          <span className={styles.meterTarget} style={{ left: `${target / maxStrength * 100}%` }} />
        </div>
        <p role="status">{status}</p>
        <div className={styles.controls}>
          <button type="button" disabled={finished || strength === 0} onClick={() => setStrength(value => Math.max(0, value - 1))}>收一点法力</button>
          <button type="button" disabled={finished || strength === maxStrength} onClick={() => setStrength(value => Math.min(maxStrength, value + 1))}>添一点法力</button>
        </div>
        {!finished && <button className={game.goldButton} type="button" disabled={!matched} onClick={hold}>稳住这一波</button>}
      </section>
    </>
  );
}

const boatSlots = { bow: '船头', center: '船中央', cabin: '船舱' } as const;
type BoatSlot = keyof typeof boatSlots;
const cargo = {
  medicine: { name: '药箱', slot: 'cabin', hint: '药箱怕水，得收进船舱。' },
  grain: { name: '粮袋', slot: 'center', hint: '粮袋沉，摆在船中央才不会压偏。' },
  rope: { name: '缆绳', slot: 'bow', hint: '靠岸还要用缆绳，先放船头。' },
} as const satisfies Record<string, { name: string; slot: BoatSlot; hint: string }>;
type Cargo = keyof typeof cargo;
const cargoIds = Object.keys(cargo) as Cargo[];
const slotIds = Object.keys(boatSlots) as BoatSlot[];

function LoadBoat({ finished, onComplete }: PlayProps) {
  const [selected, setSelected] = useState<Cargo | null>(null);
  const [loaded, setLoaded] = useState<Cargo[]>([]);
  const [note, setNote] = useState('点一件货，再点船上的位置。也可以直接把货拖过去。');

  function load(slot: BoatSlot, id: Cargo | null) {
    if (finished) return;
    if (!id) {
      setNote('先从岸上拿一件货。');
      return;
    }
    if (loaded.includes(id)) return;
    if (cargo[id].slot !== slot) {
      setNote(cargo[id].hint);
      return;
    }
    const next = [...loaded, id];
    setLoaded(next);
    setSelected(null);
    setNote(`${cargo[id].name}已经放到${boatSlots[slot]}。`);
    if (next.length === cargoIds.length) onComplete({ kind: 'activity', id: 'help' });
  }

  return (
    <>
      <div className={styles.loadingBoat} aria-label="渡船上的货位">
        {slotIds.map(slot => {
          const occupied = loaded.find(id => cargo[id].slot === slot);
          return (
            <button type="button" key={slot} disabled={Boolean(occupied)} onClick={() => load(slot, selected)}
              onDragOver={event => { if (!occupied) event.preventDefault(); }}
              onDrop={event => {
                event.preventDefault();
                const id = event.dataTransfer.getData('text/plain');
                if (Object.hasOwn(cargo, id)) load(slot, id as Cargo);
              }}>
              <span>{boatSlots[slot]}</span>
              <strong>{occupied ? cargo[occupied].name : '空位'}</strong>
            </button>
          );
        })}
      </div>
      <section className={styles.console}>
        <p className={styles.progress}>装好的货 {loaded.length} / {cargoIds.length}</p>
        <p>船工说，药箱别沾水，粮袋别压偏，缆绳得伸手就够到。</p>
        <div className={styles.controls} aria-label="岸上的货">
          {cargoIds.map(id => (
            <button type="button" key={id} draggable={!loaded.includes(id)} aria-pressed={selected === id}
              disabled={loaded.includes(id)} onClick={() => setSelected(id)}
              onDragStart={event => { event.dataTransfer.setData('text/plain', id); setSelected(id); }}>
              {cargo[id].name}
            </button>
          ))}
        </div>
        <p role="status">{note}</p>
      </section>
    </>
  );
}

const lanes = ['左岸', '河心', '右岸'] as const;
const hazards = ['漂木', '浅滩', '急流'] as const;
const directions = [{ step: -1, text: '向左舵' }, { step: 0, text: '直行' }, { step: 1, text: '向右舵' }] as const;

function Escort({ run, finished, onComplete }: PlayProps) {
  const [ship, setShip] = useState({ leg: 0, lane: 1, lost: 0, aid: 'available' as 'available' | 'ready' | 'used' });
  const [note, setNote] = useState('看前方哪一段水路有险情，再决定怎么打舵。');
  const obstruction = (run.seed + ferryDay(run) + ship.leg * 2) % lanes.length;
  const hazard = hazards[ship.leg];
  const help = run.skill > 0 ? '用稳水术护货' : run.trust > 0 ? '请船工护住货箱' : null;

  function steer(step: number) {
    const lane = ship.lane + step;
    if (finished || lane < 0 || lane >= lanes.length) return;
    const hit = lane === obstruction;
    const protectedCargo = hit && ship.aid === 'ready';
    const lost = ship.lost + (hit && !protectedCargo ? 1 : 0);
    const leg = ship.leg + 1;
    setShip({ leg, lane, lost, aid: protectedCargo ? 'used' : ship.aid });
    setNote(protectedCargo ? '船身晃了一下，货箱被稳稳护住了。'
      : hit ? `船从${hazard}旁擦过，一箱货滑进了河里。`
        : leg === escortLegs ? '船靠岸了，商队的人正来接货。' : `船从${lanes[lane]}绕开了${hazard}，货箱都在。`);
    if (leg === escortLegs) onComplete({ kind: 'activity', id: 'escort', cargoLost: lost });
  }

  return (
    <>
      <div className={styles.channel} style={{ '--lane': ship.lane, '--leg': ship.leg } as CSSProperties} aria-label="前方航道">
        {lanes.map((label, index) => (
          <div key={label} className={styles.lane} data-hazard={!finished && obstruction === index || undefined}>
            <span>{label}</span>
            {!finished && obstruction === index && <strong>{hazard}</strong>}
          </div>
        ))}
        <span className={styles.ship} data-protected={ship.aid === 'ready' || undefined} aria-hidden="true"><span /></span>
      </div>
      <section className={styles.console}>
        <div className={styles.progress}>航段 {ship.leg} / {escortLegs}<span>船上货箱 {escortLegs - ship.lost} / {escortLegs}</span></div>
        {!finished && <p>船在{lanes[ship.lane]}。前方{lanes[obstruction]}有{hazard}。</p>}
        {!finished && ship.leg === 0 && <p className={styles.wageHint}>三箱都到岸领 4 两。只送到两箱领 2 两。</p>}
        <p role="status">{note}</p>
        {!finished && (
          <>
            <div className={styles.controls}>
              {directions.map(({ step, text }) => (
                <button key={text} type="button" disabled={ship.lane + step < 0 || ship.lane + step >= lanes.length}
                  onClick={() => steer(step)}>{text}</button>
              ))}
            </div>
            {help && <button className={game.outlineButton} type="button" disabled={ship.aid !== 'available'} onClick={() => {
              setShip({ ...ship, aid: 'ready' });
              setNote('已经护住货箱。下一次船身被撞时，可以保住一箱。');
            }}>{ship.aid === 'used' ? '已经护住过一箱货' : ship.aid === 'ready' ? '货箱已护住' : help}</button>}
          </>
        )}
      </section>
    </>
  );
}

const games = { work: RiverPatrol, train: WaterPractice, help: LoadBoat, escort: Escort };

export function FerryActivity({ action, run, onExit, onSettle }: {
  action: DailyActionId; run: FerryRun; onExit: () => void; onSettle: (move: DailyActivity) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const settle = useRef<HTMLButtonElement>(null);
  const [result, setResult] = useState<DailyActivity | null>(null);
  const venue = activities[action];
  const Game = games[action];
  const reward = result ? activityReward(run, result) : null;

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { if (element?.open) element.close(); };
  }, []);

  useEffect(() => {
    if (result) settle.current?.focus();
  }, [result]);

  return (
    <dialog ref={dialog} className={styles.activity} aria-labelledby="ferry-activity-name" onCancel={event => {
      event.preventDefault();
      onExit();
    }}>
      <div className={styles.backdrop} aria-hidden="true"><Backdrop place={venue.place} /></div>
      <header className={styles.header}>
        <div>
          <p>{venue.location}</p>
          <h2 id="ferry-activity-name">{dailyActions[action].name}</h2>
        </div>
        <button className={game.outlineButton} type="button" onClick={onExit}>回到今日差事</button>
      </header>
      <Game run={run} finished={Boolean(result)} onComplete={setResult} />
      {result && reward && (
        <section className={styles.receipt} aria-label="差事结果" aria-live="polite">
          <div><strong>{[
            (reward.silver > 0 || action === 'escort') && `工钱 ${reward.silver} 两`,
            reward.skill > 0 && `本事 +${reward.skill}`,
            reward.trust > 0 && `信任 +${reward.trust}`,
            reward.clue && '找到浅水道',
          ].filter(Boolean).join(' · ')}</strong><p>{reward.detail}</p></div>
          <button className={game.goldButton} ref={settle} type="button" onClick={() => onSettle(result)}>结算今天 <span aria-hidden="true">→</span></button>
        </section>
      )}
    </dialog>
  );
}
