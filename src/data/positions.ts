import type { Position } from '../types/player';

export type PositionGroupKey = 'ATT' | 'MID' | 'DEF' | 'GK';

export interface PositionMeta {
  label: string;
  group: PositionGroupKey;
  /** Horizontal coordinate on a vertical pitch (0 = left, 50 = center, 100 = right) */
  x: number;
  /** Vertical coordinate on a vertical pitch attacking upward (10 = top goal, 90 = bottom goal) */
  y: number;
}

export const POSITION_LIST: Position[] = [
  'ST',
  'CF',
  'LW',
  'RW',
  'CAM',
  'LM',
  'RM',
  'CM',
  'CDM',
  'LWB',
  'RWB',
  'LB',
  'RB',
  'CB',
  'GK',
];

export const POSITION_META: Record<Position, PositionMeta> = {
  ST: { label: 'Striker', group: 'ATT', x: 50, y: 10 },
  CF: { label: 'Center Forward', group: 'ATT', x: 50, y: 21 },
  LW: { label: 'Left Winger', group: 'ATT', x: 18, y: 21 },
  RW: { label: 'Right Winger', group: 'ATT', x: 82, y: 21 },
  CAM: { label: 'Attacking Mid', group: 'MID', x: 50, y: 34 },
  LM: { label: 'Left Mid', group: 'MID', x: 14, y: 46 },
  RM: { label: 'Right Mid', group: 'MID', x: 86, y: 46 },
  CM: { label: 'Center Mid', group: 'MID', x: 50, y: 48 },
  CDM: { label: 'Defensive Mid', group: 'MID', x: 50, y: 61 },
  LWB: { label: 'Left Wing Back', group: 'DEF', x: 14, y: 66 },
  RWB: { label: 'Right Wing Back', group: 'DEF', x: 86, y: 66 },
  LB: { label: 'Left Back', group: 'DEF', x: 19, y: 76 },
  RB: { label: 'Right Back', group: 'DEF', x: 81, y: 76 },
  CB: { label: 'Center Back', group: 'DEF', x: 50, y: 77 },
  GK: { label: 'Goalkeeper', group: 'GK', x: 50, y: 90 },
};

export const POSITION_GROUPS: Record<PositionGroupKey, Position[]> = {
  ATT: ['ST', 'CF', 'LW', 'RW'],
  MID: ['CAM', 'LM', 'RM', 'CM', 'CDM'],
  DEF: ['LWB', 'RWB', 'LB', 'RB', 'CB'],
  GK: ['GK'],
};
