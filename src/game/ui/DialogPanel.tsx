import { useSimulation } from '../rendering/useSimulation';
import { getNpc } from '../data/npcs';

export function DialogPanel({ npcId }: { npcId: string }) {
  const sim = useSimulation();
  const npc = getNpc(npcId);

  if (!npc) return null;

  return (
    <div
      className="panel-scrim"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) sim.closePanel();
      }}
    >
      <section className="panel dialog-panel" role="dialog" aria-modal="true" aria-label={`Talk to ${npc.name}`}>
        <header className="panel-header">
          <div>
            <p className="panel-eyebrow">{npc.name}</p>
            <h2>Small talk</h2>
          </div>
          <button type="button" className="icon-button" onClick={() => sim.closePanel()} aria-label="Close conversation">
            ✕
          </button>
        </header>
        <p className="dialog-bubble">{npc.dialog}</p>
        <footer>
          <button type="button" className="primary-button" onClick={() => sim.closePanel()}>
            Walk away
          </button>
        </footer>
      </section>
    </div>
  );
}