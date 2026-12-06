import Image from 'next/image';
import { useState } from 'react';
import { NightclubProjects } from './Nightclub';
import { enterpriseLevels, money, properties, propertyMonthlyRent, venues, type Property, type PropertyId, type ResidenceId, type VenueId } from './content';
import { activePerson, buyProperty, canApplyForJobs, canSeekWork, canSellProperty, careerPeople, household, netWorth, personAge,
  sellProperty, startEnterprise, upgradeHome, venueShiftAvailable, visitVenue, type Game } from './game';
import { expansionBeds, housingWorkCost, inspectionAge, propertyResale, residenceCapacity, residences } from './housing';
import styles from './property-map.module.css';
import gameStyles from './family-ledger.module.css';

type Play = (operation: (game: Game) => Game) => void;
const sites = {
  flat: [5, 3, 23, 36],
  courtyard: [39, 8, 22, 32],
  manor: [65, 11, 28, 29],
  stall: [3, 63, 19, 25],
  tea: [25, 60, 17, 29],
  bookshop: [47, 51, 20, 38],
  inn: [71, 60, 28, 29],
} satisfies Partial<Record<PropertyId, number[]>>;

const housingArt: Record<ResidenceId, string> = {
  laneway: 'laneway', studio: 'studio', eastflat: 'eastflat', flat: 'apartment', schoolflat: 'schoolflat',
  garden: 'townhouse', townhouse: 'townhouse', courtyard: 'villa', duplex: 'duplex', villa: 'villa',
  orchard: 'orchard', terrace: 'villa', manor: 'duplex', residences: 'riverapartments',
  riverapartments: 'riverapartments', lanternhouse: 'estate', pinecourt: 'pinecourt', lakecommunity: 'estate',
};

function PropertyDetails({ game, property, play, catalog = false }: { game: Game; property: Property; play: Play; catalog?: boolean }) {
  const owned = game.owned.includes(property.id);
  const affordable = game.money >= property.price;
  const canSell = owned && canSellProperty(game, property.id);
  const home = property.category === 'home' ? property : null;
  const status = home && owned ? game.housing?.[home.id] : undefined;
  const illustration = home && housingArt[home.id];
  return (
    <div className={styles.details} data-owned={owned}>
      <div aria-live={catalog ? undefined : 'polite'}>
        {catalog && illustration && <Image src={'/games/family-ledger/housing/' + illustration + '.webp'}
          width={900} height={600} sizes="(max-width: 560px) 88vw, (max-width: 950px) 42vw, 24vw"
          className={styles.housingArt} alt="" />}
        {(!catalog || owned) && <p className={gameStyles.setting}>{owned ? '已购置' : home ? '自住住宅' : '出租产业'}</p>}
        <h3>{property.name}</h3>
        <p className={styles.note}>{property.note}</p>
        <dl>
          <div><dt>{owned ? '出售可得' : '购置价格'}</dt><dd>{money(owned ? propertyResale(game, property) : property.price)}</dd></div>
          {home ? <div><dt>可入住</dt><dd>{residenceCapacity(home, status)} 人{status?.expanded ? ' · 已扩建' : ''}</dd></div> :
            <div><dt>每月租金</dt><dd>{money(propertyMonthlyRent(property), true)}</dd></div>}
          {owned && home && <div><dt>居住条件</dt><dd>{status?.renovated ? '已改善' : '基础配置'}</dd></div>}
        </dl>
      </div>
      {owned ? (
        <div className={styles.propertyActions}>
          {home && !status?.expanded && <button type="button" className={gameStyles.primary}
            disabled={game.money < housingWorkCost(home, 'expand')}
            onClick={() => play(current => upgradeHome(current, home.id, 'expand'))}>
            扩建 · +{expansionBeds(home)} 人 · {money(housingWorkCost(home, 'expand'))}
          </button>}
          {home && !status?.renovated && <button type="button" className={gameStyles.secondary}
            disabled={game.money < housingWorkCost(home, 'renovate')}
            onClick={() => play(current => upgradeHome(current, home.id, 'renovate'))}>
            翻新 · {money(housingWorkCost(home, 'renovate'))}
          </button>}
          <button type="button" className={styles.sell} disabled={!canSell}
            onClick={() => play(current => sellProperty(current, property.id))}>出售{property.name}</button>
          {!canSell && <p className={styles.payment}>出售后住不下现有家人。</p>}
        </div>
      ) : (
        <button type="button" className={gameStyles.primary} disabled={!affordable}
          onClick={() => play(current => buyProperty(current, property.id))}>{affordable ? '购买' + property.name : '余额不足'}</button>
      )}
    </div>
  );
}

const housingGroups = [
  { id: 'compact', label: '小户型', from: 0, to: 6 },
  { id: 'family', label: '多代住宅', from: 7, to: 20 },
  { id: 'community', label: '家族公寓与社区', from: 21, to: Infinity },
] as const;

function HousingMarket({ game, play }: { game: Game; play: Play }) {
  const [group, setGroup] = useState<'all' | (typeof housingGroups)[number]['id']>('all');
  const { count, beds, comfortBeds, moodBonus } = household(game);
  const owned = residences.filter(home => game.owned.includes(home.id)).length;
  const visible = housingGroups.filter(entry => group === 'all' || group === entry.id);
  return (
    <section aria-labelledby="housing-title">
      <div className={styles.heading}>
        <div><h2 id="housing-title">城市住宅</h2><p>入住名额可叠加。扩建能多住人，翻新能提升家人每月心情。</p></div>
      </div>
      <dl className={styles.housingSummary} aria-label="全家住房" aria-live="polite">
        <div><dt>目前入住</dt><dd>{count} / {beds} 人</dd></div>
        <div><dt>尚可入住</dt><dd>{Math.max(0, beds - count)} 人</dd></div>
        <div><dt>已购住宅</dt><dd>{owned} / {residences.length} 处</dd></div>
        <div><dt>已改善的居住名额</dt><dd>{comfortBeds} 人{moodBonus > 0 && <small>每月心情 +{moodBonus}</small>}</dd></div>
      </dl>
      <p className={styles.housingNote}>住宅购置或改造满 {inspectionAge} 年后，可能收到安全改造通知。</p>
      <div className={styles.districts} role="group" aria-label="住宅类型">
        <button type="button" aria-pressed={group === 'all'} onClick={() => setGroup('all')}>全部住宅</button>
        {housingGroups.map(entry => <button type="button" key={entry.id} aria-pressed={group === entry.id}
          onClick={() => setGroup(entry.id)}>{entry.label}</button>)}
      </div>
      {visible.map(entry => (
        <section key={entry.id} className={styles.housingGroup} aria-label={entry.label}>
          <h3>{entry.label}</h3>
          <div className={styles.housingGrid}>
            {residences.filter(home => home.capacity >= entry.from && home.capacity <= entry.to).map(home =>
              <PropertyDetails key={home.id} game={game} property={home} play={play} catalog />)}
          </div>
        </section>
      ))}
    </section>
  );
}

function EntertainmentStreet({ game, play }: { game: Game; play: Play }) {
  const [selected, select] = useState<VenueId>('restaurant');
  const [visitorId, setVisitor] = useState(activePerson(game).id);
  const adults = careerPeople(game).filter(person => personAge(person, game.year, game.month) >= 18);
  const visitor = adults.find(person => person.id === visitorId) ?? adults[0];
  const venue = venues[selected];
  const canApply = visitor && canApplyForJobs(game, visitor);
  return (
    <section aria-labelledby="street-title">
      <div className={styles.heading}><div><h2 id="street-title">餐饮娱乐街</h2><p>点选店面，可进去消费、打零工或应聘。</p></div></div>
      <div className={styles.scroll} role="region" aria-label="餐饮娱乐街地图" tabIndex={0}>
        <div className={styles.street}>
          <Image src="/games/family-ledger/entertainment-street.webp" alt="" width={1500} height={652} unoptimized />
          <div className={styles.venuePins}>
            {(Object.keys(venues) as VenueId[]).map(id => (
              <button type="button" key={id} aria-pressed={selected === id} onClick={() => select(id)}><span>{venues[id].name}</span></button>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.venueDetails}>
        <div><h3>{venue.name}</h3><p>消费或工作时，可能认识新朋友，也可能遇到同事。</p></div>
        {visitor ? (
          <>
            <label className={styles.select}>前往的成员
              <select value={visitor.id} onChange={event => setVisitor(Number(event.target.value))}>
                {adults.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}
              </select>
            </label>
            {selected === 'nightclub' ? <NightclubProjects game={game} visitor={visitor} play={play} /> : <div className={styles.venueActions}>
              <button type="button" className={gameStyles.primary} disabled={game.money < venue.cost}
                onClick={() => play(current => visitVenue(current, selected, visitor.id, 'visit'))}>{venue.activity} · {money(venue.cost)}</button>
              <button type="button" className={gameStyles.secondary} disabled={!venueShiftAvailable(game, visitor)}
                onClick={() => play(current => visitVenue(current, selected, visitor.id, 'shift'))}>
                {!canApply ? '公职期间暂停零工' : venueShiftAvailable(game, visitor) ? '打零工 · ' + money(venue.shift, true) : '本月已打过零工'}
              </button>
              <button type="button" className={gameStyles.secondary} disabled={!canApply}
                onClick={() => play(current => visitVenue(current, selected, visitor.id, 'interview'))}>
                {canApply ? '应聘店内岗位' : '离开公职后可应聘'}
              </button>
            </div>}
          </>
        ) : <p>暂无可前往的成年家人。</p>}
      </div>
    </section>
  );
}

const districts = { map: '产业地图', housing: '住宅', street: '餐饮娱乐街', business: '家族经营' } as const;
type District = keyof typeof districts;

export function PropertyMap({ game, play }: { game: Game; play: Play }) {
  const [district, setDistrict] = useState<District>('map');
  const [selected, setSelected] = useState<PropertyId>('stall');
  const property = properties.find(item => item.id === selected) ?? properties[0];
  const { rent, profit } = household(game);
  const level = game.enterprise ?? 0;
  const plan = level === 0 ? enterpriseLevels[0] : level === 1 ? enterpriseLevels[1] : undefined;
  const worth = netWorth(game);
  return (
    <>
      <div className={styles.heading}>
        <div><h2>云川市</h2></div>
        <div className={styles.rent}><span>每月产业租金</span><strong>{money(rent, true)}</strong></div>
      </div>
      <nav className={styles.districts} aria-label="城市区域">
        {(Object.keys(districts) as District[]).map(id => (
          <button type="button" key={id} aria-pressed={district === id} onClick={() => setDistrict(id)}>{districts[id]}</button>
        ))}
      </nav>
      {district === 'map' && (
        <>
          <p className={styles.scrollHint}>左右滑动查看整张地图。</p>
          <div className={styles.layout}>
            <div className={styles.scroll} role="region" aria-label="可横向查看的产业地图" tabIndex={0}>
              <div className={styles.map}>
                <Image src="/games/family-ledger/property-map.webp" alt="" width={1320} height={880} unoptimized />
                {Object.entries(sites).map(([id, [left, top, width, height]]) => {
                  const item = properties.find(item => item.id === id);
                  if (!item) return null;
                  const purchased = game.owned.includes(item.id);
                  return (
                    <button type="button" key={id} className={styles.site}
                      style={{ left: left + '%', top: top + '%', width: width + '%', height: height + '%' }}
                      aria-pressed={selected === id} data-owned={purchased} onClick={() => setSelected(item.id)}>
                      <span className={styles.pin} aria-hidden="true" />
                      <span className={styles.mapLabel}><strong>{item.name}</strong><small>{purchased ? '已购置' : money(item.price)}</small></span>
                    </button>
                  );
                })}
              </div>
            </div>
            <PropertyDetails game={game} property={property} play={play} />
          </div>
        </>
      )}
      {district === 'housing' && <HousingMarket game={game} play={play} />}
      {district === 'street' && <EntertainmentStreet game={game} play={play} />}
      {district === 'business' && (
        <section className={styles.details} aria-labelledby="business-title">
          <div>
            <h2 id="business-title">{level ? enterpriseLevels[level - 1].name : '家族经营'}</h2>
            <dl>
              <div><dt>家族净资产</dt><dd>{money(worth)}</dd></div>
              <div><dt>每月经营利润</dt><dd>{money(profit, true)}</dd></div>
              {plan && <><div><dt>成立{plan.name}所需净资产</dt><dd>{money(plan.threshold)}</dd></div>
                <div><dt>出资金额</dt><dd>{money(plan.capital)}</dd></div>
                <div><dt>预计月利润</dt><dd>{money(plan.profit, true)}</dd></div></>}
            </dl>
          </div>
          {plan && <button type="button" className={gameStyles.primary}
            disabled={worth < plan.threshold || game.money < plan.capital || !canSeekWork(game, activePerson(game))}
            onClick={() => play(startEnterprise)}>{level ? '升级为' : '成立'}{plan.name}</button>}
        </section>
      )}
    </>
  );
}
