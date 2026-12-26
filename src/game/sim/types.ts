export interface Vec2 {
  x: number;
  z: number;
}

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

export type Panel =
  | { kind: 'business'; businessId: string }
  | { kind: 'dialog'; npcId: string };

export interface Prompt {
  id: string;
  label: string;
}

export type InteractableKind = 'business' | 'npc' | 'object';

export interface InteractableDef {
  id: string;
  kind: InteractableKind;
  label: string;
  x: number;
  z: number;
  radius: number;
  payload?: string;
}

export interface Snapshot {
  money: number;
  inventory: Record<string, number>;
  time: { minutes: number; day: number };
  daylight: number;
  prompt: Prompt | null;
  panel: Panel | null;
  districtName: string;
  player: { x: number; z: number };
  notice: string | null;
  savedAt: string | null;
}

export interface SaveData {
  version: number;
  money: number;
  inventory: Record<string, number>;
  player: Vec2;
  time: { minutes: number; day: number };
  savedAt: string;
}