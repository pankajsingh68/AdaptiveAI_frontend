'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { cn } from '@/lib/utils';

interface CognitiveLoadRingProps {
  size?: number;
  className?: string;
}

export function CognitiveLoadRing({ size = 200, className }: CognitiveLoadRingProps) {
  const { current, mode } = useHumanState();
  const { cognitiveLoad } = current;
  
  const circumference = 2 * Math.PI * (size / 2 - 10);
  const strokeDashoffset = circumference - (cognitiveLoad / 100) * circumference;
  
  const isStressMode = mode === 'stress' || mode === 'overload';
  
  const getColor = (load: number) => {
    if (load < 40) return 'hsl(var(--glow-cyan))';
    if (load < 70) return 'hsl(var(--glow-violet))';
    return 'hsl(var(--glow-blue))';
  };

  return (
    <div className={cn('relative', className)}>
      <motion.div
        className="relative"
        animate={{ 
          scale: isStressMode ? 0.9 : 1,
          opacity: isStressMode ? 0.7 : 1
        }}
        transition={{ duration: 0.5 }}
      >
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={size / 2 - 10}
            stroke="hsl(var(--card))"
            strokeWidth="8"
            fill="none"
            className="opacity-30"
          />
          
          {/* Progress ring */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={size / 2 - 10}
            stroke={getColor(cognitiveLoad)}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: 'easeOut' }}
            style={{
              filter: 'drop-shadow(0 0 10px currentColor)',
            }}
          />
          
          {/* Inner glow */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={size / 2 - 20}
            fill={getColor(cognitiveLoad)}
            opacity="0.1"
          />
        </svg>
        
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            key={cognitiveLoad}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={cn(
              'text-4xl font-bold text-glow-cyan text-glow',
              isStressMode && 'text-3xl'
            )}
          >
            {Math.round(cognitiveLoad)}
          </motion.span>
          <span className={cn(
            'text-xs text-muted-foreground mt-1',
            isStressMode && 'text-[10px]'
          )}>
            Cognitive Load
          </span>
        </div>
      </motion.div>
      
      {/* Ambient glow effect */}
      {!isStressMode && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle, ${getColor(cognitiveLoad)}20 0%, transparent 70%)`,
          }}
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
    </div>
  );
}
