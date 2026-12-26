import type { ReactNode } from 'react';
import { SimContext } from './simContext';
import type { Simulation } from '../sim/sim';

export function SimProvider({
  value,
  children,
}: {
  value: Simulation;
  children: ReactNode;
}) {
  return <SimContext.Provider value={value}>{children}</SimContext.Provider>;
}
