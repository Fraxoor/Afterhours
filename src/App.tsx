import { useEffect, useState, useRef } from 'react';
import { GameCanvas } from './game/rendering/GameCanvas';
import { Simulation } from './game/sim/sim';
import { loadAssets, type AssetBundle } from './game/assets/glbLoader';
import { useUiStore } from './game/store/uiStore';
import { loadSave } from './game/sim/save';
import { GameSession } from './game/GameSession';
import { Hud } from './game/ui/Hud';
import { LoadingScreen, type Progress } from './game/ui/LoadingScreen';
import { ErrorBoundary } from './game/ui/ErrorBoundary';
import { SimProvider } from './game/rendering/SimContext';

type Boot =
  | { status: 'loading'; progress: Progress }
  | { status: 'ready'; session: Simulation }
  | { status: 'error'; message: string };

function Game({ session, assetErrors }: { session: Simulation; assetErrors: string[] }) {
  const gameRef = useRef<GameSession | null>(null);

  useEffect(() => {
    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>).__afterhours = {
        get sim(): Simulation {
          return session;
        },
      };
    }

    const game = new GameSession(session);
    gameRef.current = game;
    game.start();
    return () => {
      game.dispose();
      gameRef.current = null;
    };
  }, [session]);

  return (
    <SimProvider value={session}>
      <div className="game-shell">
        <GameCanvas />
        <Hud assetErrors={assetErrors} />
      </div>
    </SimProvider>
  );
}

export default function App() {
  const [boot, setBoot] = useState<Boot>({
    status: 'loading',
    progress: { done: 0, total: 2, label: 'Loading assets' },
  });

  useEffect(() => {
    let cancelled = false;
    let session: Simulation | null = null;
    let game: GameSession | null = null;

    const start = async () => {
      try {
        const assets: AssetBundle = await loadAssets((progress) => {
          if (!cancelled) setBoot({ status: 'loading', progress });
        });

        if (cancelled) return;

        session = await Simulation.create({
          save: loadSave(),
          assets,
          onSnapshot: (snapshot) => useUiStore.getState().applySnapshot(snapshot),
        });

        if (cancelled) {
          session.dispose();
          return;
        }

        game = new GameSession(session);
        game.start();

        setBoot({ status: 'ready', session });
        if (assets.errors.length > 0) {
          console.warn('AFTERHOURS asset placeholders used:', assets.errors);
        }
      } catch (error) {
        if (cancelled) return;
        setBoot({
          status: 'error',
          message: error instanceof Error ? error.message : String(error),
        });
      }
    };

    void start();

    return () => {
      cancelled = true;
      game?.dispose();
      session?.dispose();
    };
  }, []);

  return (
    <ErrorBoundary>
      {boot.status === 'error' ? (
        <LoadingScreen error={boot.message} onReload={() => window.location.reload()} />
      ) : boot.status === 'ready' ? (
        <Game
          session={boot.session}
          assetErrors={[]}
        />
      ) : (
        <LoadingScreen progress={boot.progress} />
      )}
    </ErrorBoundary>
  );
}