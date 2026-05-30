'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { HumanState, AdaptiveMode, HumanStateContextType, baselineState, determineMode } from '@/types/human-state';

const HumanStateContext = createContext<HumanStateContextType | undefined>(undefined);

export function HumanStateProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<HumanState>(baselineState);
  const [mode, setMode] = useState<AdaptiveMode>('calm');
  const [history, setHistory] = useState<HumanState[]>([baselineState]);

  useEffect(() => {
    const newMode = determineMode(current);
    setMode(newMode);
  }, [current]);

  const updateState = (updates: Partial<HumanState>) => {
    setCurrent(prev => {
      const newState = { ...prev, ...updates };
      setHistory(prevHistory => [...prevHistory.slice(-19), newState]);
      return newState;
    });
  };

  const simulateStateChange = () => {
    const changes: Partial<HumanState> = {};
    const keys = Object.keys(current) as (keyof HumanState)[];
    
    keys.forEach(key => {
      const change = (Math.random() - 0.5) * 20;
      changes[key] = Math.max(0, Math.min(100, current[key] + change));
    });
    
    updateState(changes);
  };

  const resetToBaseline = () => {
    setCurrent(baselineState);
    setHistory([baselineState]);
  };

  return (
    <HumanStateContext.Provider value={{ current, mode, history, updateState, simulateStateChange, resetToBaseline }}>
      {children}
    </HumanStateContext.Provider>
  );
}

export function useHumanState() {
  const context = useContext(HumanStateContext);
  if (context === undefined) {
    throw new Error('useHumanState must be used within a HumanStateProvider');
  }
  return context;
}
