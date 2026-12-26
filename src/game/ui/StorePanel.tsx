import { useSimulation } from '../rendering/useSimulation';
import { useUiStore } from '../store/uiStore';
import { getBusiness } from '../data/businesses';
import { getItem, type ItemDef } from '../data/items';
import { formatMoney } from '../sim/inventory';

function ItemRow({ item, onBuy }: { item: ItemDef; onBuy: (itemId: string) => void }) {
  const snapshot = useUiStore((state) => state.snapshot);
  const owned = snapshot?.inventory[item.id] ?? 0;
  const affordable = (snapshot?.money ?? 0) >= item.price;

  return (
    <li className="item-row">
      <span className="item-icon" aria-hidden="true">
        {item.icon}
      </span>
      <span className="item-info">
        <strong>{item.name}</strong>
        <small>{item.blurb}</small>
        {owned > 0 ? <em>{owned} in bag</em> : null}
      </span>
      <span className="item-price">${formatMoney(item.price)}</span>
      <button type="button" className="buy-button" disabled={!affordable} onClick={() => onBuy(item.id)}>
        Buy
      </button>
    </li>
  );
}

export function StorePanel({ businessId }: { businessId: string }) {
  const sim = useSimulation();
  const business = getBusiness(businessId);
  const snapshot = useUiStore((state) => state.snapshot);

  if (!business) return null;

  const items = business.itemIds
    .map((id) => getItem(id))
    .filter((item): item is ItemDef => item !== null);

  const close = () => sim.closePanel();
  const buy = (itemId: string) => sim.buyItem(business.id, itemId, 1);

  const ownedItems = items.filter((item) => (snapshot?.inventory[item.id] ?? 0) > 0);

  return (
    <div
      className="panel-scrim"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section className="panel store-panel" role="dialog" aria-modal="true" aria-label={business.name}>
        <header className="panel-header">
          <div>
            <p className="panel-eyebrow">Convenience store</p>
            <h2>{business.name}</h2>
            <p className="panel-tagline">{business.tagline}</p>
          </div>
          <button type="button" className="icon-button" onClick={close} aria-label="Close store">
            ✕
          </button>
        </header>

        <div className="store-layout">
          <ul className="item-list">
            {items.map((item) => (
              <ItemRow key={item.id} item={item} onBuy={buy} />
            ))}
          </ul>

          <aside className="inventory" aria-live="polite">
            <h3>Your bag</h3>
            {ownedItems.length === 0 ? (
              <p className="muted">Nothing yet. Buy something small.</p>
            ) : (
              <ul>
                {ownedItems.map((item) => (
                  <li key={item.id}>
                    <span>{item.icon}</span>
                    <span>{item.name}</span>
                    <strong>×{snapshot?.inventory[item.id] ?? 0}</strong>
                  </li>
                ))}
              </ul>
            )}
            <div className="money-row">
              <span>Cash</span>
              <strong>${formatMoney(snapshot?.money ?? 0)}</strong>
            </div>
          </aside>
        </div>

        <footer className="panel-footer">
          {snapshot?.notice ? <span className="notice-text">{snapshot.notice}</span> : <span>Prices in cash. Kindness not included.</span>}
        </footer>
      </section>
    </div>
  );
}