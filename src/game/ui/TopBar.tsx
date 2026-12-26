import type { Snapshot } from '../sim/types';
import { clockParts } from '../sim/timeOfDay';
import { formatMoney } from '../sim/inventory';
import { clearSave } from '../sim/save';

export function TopBar({ snapshot }: { snapshot: Snapshot }) {
  const clock = clockParts(snapshot.time.minutes);

  return (
    <header className="top-bar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          ☕
        </span>
        <div>
          <h1>AFTERHOURS</h1>
          <p>{snapshot.districtName}</p>
        </div>
      </div>

      <div className="top-stats">
        <div className="stat">
          <span className="stat-label">Cash</span>
          <strong className="money">${formatMoney(snapshot.money)}</strong>
        </div>
        <div className="stat">
          <span className="stat-label">Clock</span>
          <strong>{clock.label}</strong>
        </div>
        <div className="stat">
          <span className="stat-label">Day</span>
          <strong>{snapshot.time.day}</strong>
        </div>
        <button
          type="button"
          className="ghost-button"
          onClick={() => {
            if (window.confirm('Reset your save, cash and inventory?')) {
              clearSave();
              window.location.reload();
            }
          }}
        >
          Reset save
        </button>
      </div>
    </header>
  );
}