import { createContext } from 'react';
import type { Simulation } from '../sim/sim';

export const SimContext = createContext<Simulation | null>(null);
