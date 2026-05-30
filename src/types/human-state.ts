export type HumanState = {
  stress: number; // 0-100
  focus: number; // 0-100
  fatigue: number; // 0-100
  emotionalBalance: number; // 0-100
  cognitiveLoad: number; // 0-100
  contextualAwareness: number; // 0-100
};

export type AdaptiveMode = 'calm' | 'focus' | 'stress' | 'fatigue' | 'overload';

export type HumanStateContextType = {
  current: HumanState;
  mode: AdaptiveMode;
  history: HumanState[];
  updateState: (updates: Partial<HumanState>) => void;
  simulateStateChange: () => void;
  resetToBaseline: () => void;
};

export const baselineState: HumanState = {
  stress: 30,
  focus: 70,
  fatigue: 20,
  emotionalBalance: 75,
  cognitiveLoad: 40,
  contextualAwareness: 80,
};

export function determineMode(state: HumanState): AdaptiveMode {
  if (state.stress > 70) return 'stress';
  if (state.cognitiveLoad > 80) return 'overload';
  if (state.fatigue > 70) return 'fatigue';
  if (state.focus > 75 && state.stress < 40) return 'focus';
  return 'calm';
}
