'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { cn } from '@/lib/utils';

interface DynamicUXModeIndicatorProps {
  className?: string;
}

export function DynamicUXModeIndicator({ className }: DynamicUXModeIndicatorProps) {
  const { mode } = useHumanState();
  
  const modes = [
    { key: 'calm', label: 'Calm', color: 'bg-glow-cyan' },
    { key: 'focus', label: 'Focus', color: 'bg-glow-violet' },
    { key: 'stress', label: 'Stress', color: 'bg-glow-blue' },
    { key: 'fatigue', label: 'Fatigue', color: 'bg-glow-cyan' },
    { key: 'overload', label: 'Overload', color: 'bg-glow-blue' },
  ];

  const currentIndex = modes.findIndex(m => m.key === mode);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('glass rounded-full p-1.5 flex gap-1', className)}
    >
      {modes.map((m, index) => (
        <motion.div
          key={m.key}
          className="relative"
        >
          <motion.div
            className={cn(
              'px-4 py-2 rounded-full text-xs font-medium transition-all',
              mode === m.key ? 'text-background' : 'text-muted-foreground'
            )}
            animate={{
              backgroundColor: mode === m.key ? 'hsl(var(--primary))' : 'transparent',
              scale: mode === m.key ? 1.05 : 1,
            }}
            transition={{ duration: 0.3 }}
          >
            {m.label}
          </motion.div>
          
          {mode === m.key && (
            <motion.div
              layoutId="activeMode"
              className={cn(
                'absolute inset-0 rounded-full -z-10',
                m.color
              )}
              style={{ opacity: 0.3 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
          )}
        </motion.div>
      ))}
    </motion.div>
  );
}
