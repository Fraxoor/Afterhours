import { useEffect, useState } from 'react';
import { TopBar } from './TopBar';
import { useUiStore } from '../store/uiStore';
import { StorePanel } from './StorePanel';
import { DialogPanel } from './DialogPanel';
import { useTouchDevice } from './useTouchDevice';

function InteractionPrompt() {
  const snapshot = useUiStore((state) => state.snapshot);
  const prompt = snapshot?.prompt;
  const touch = useTouchDevice();

  if (!prompt) return null;

  return (
    <div className="interaction-prompt" role="status">
      {touch ? (
        <span>Interact</span>
      ) : (
        <>
          <kbd>E</kbd>
          <span>{prompt.label}</span>
        </>
      )}
    </div>
  );
}

function Hint() {
  const snapshot = useUiStore((state) => state.snapshot);
  const touch = useTouchDevice();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (snapshot?.prompt) setDismissed(true);
  }, [snapshot?.prompt]);

  if (dismissed) return null;

  return (
    <div className={touch ? 'hint hint--touch' : 'hint'}>
      <span>
        {touch ? (
          'Joystick to move · Interact to shop'
        ) : (
          <>
            <kbd>WASD</kbd> / <kbd>Arrows</kbd> move · <kbd>E</kbd> interact · <kbd>Esc</kbd> close
          </>
        )}
      </span>
      <span className="hint-sub">Find the Corner Store on the south side of the plaza.</span>
    </div>
  );
}

export function Hud({ assetErrors }: { assetErrors: string[] }) {
  const snapshot = useUiStore((state) => state.snapshot);

  if (!snapshot) return null;

  return (
    <div className="hud">
      <TopBar snapshot={snapshot} />
      <InteractionPrompt />
      <Hint />
      {snapshot.notice ? <div className="toast" role="status">{snapshot.notice}</div> : null}
      {snapshot.panel?.kind === 'business' ? (
        <StorePanel businessId={snapshot.panel.businessId} />
      ) : null}
      {snapshot.panel?.kind === 'dialog' ? <DialogPanel npcId={snapshot.panel.npcId} /> : null}
      {assetErrors.length > 0 ? (
        <div className="asset-warning">
          Some assets are missing and were replaced with placeholders ({assetErrors.length}).
        </div>
      ) : null}
    </div>
  );
}