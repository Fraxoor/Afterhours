import { useContext } from 'react';
import { SimContext } from './simContext';
import type { Simulation } from '../sim/sim';

export function useSimulation(): Simulation {
  const value = useContext(SimContext);
  if (!value) throw new Error('useSimulation must be used inside <SimProvider>');
  return value;
}
