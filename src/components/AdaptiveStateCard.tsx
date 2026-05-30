'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { cn } from '@/lib/utils';

interface AdaptiveStateCardProps {
  title: string;
  value: number;
  icon?: React.ReactNode;
  color?: 'cyan' | 'violet' | 'blue';
  className?: string;
}

export function AdaptiveStateCard({ title, value, icon, color = 'cyan', className }: AdaptiveStateCardProps) {
  const { mode } = useHumanState();
  
  const colorClasses = {
    cyan: 'from-glow-cyan/20 to-glow-cyan/5 border-glow-cyan/30',
    violet: 'from-glow-violet/20 to-glow-violet/5 border-glow-violet/30',
    blue: 'from-glow-blue/20 to-glow-blue/5 border-glow-blue/30',
  };

  const isStressMode = mode === 'stress' || mode === 'overload';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={cn(
        'glass rounded-2xl p-6 relative overflow-hidden',
        isStressMode ? 'p-4' : 'p-6',
        className
      )}
    >
      <div className={cn(
        'absolute inset-0 bg-gradient-to-br opacity-50',
        colorClasses[color]
      )} />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <h3 className={cn(
            'text-sm font-medium text-muted-foreground',
            isStressMode && 'text-xs'
          )}>
            {title}
          </h3>
          {icon && (
            <motion.div
              animate={{ 
                scale: [1, 1.1, 1],
                opacity: [0.7, 1, 0.7]
              }}
              transition={{ 
                duration: 3, 
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              className="text-primary"
            >
              {icon}
            </motion.div>
          )}
        </div>
        
        <motion.div
          key={value}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className={cn(
            'text-3xl font-bold text-glow-cyan text-glow-subtle',
            isStressMode && 'text-2xl'
          )}
        >
          {Math.round(value)}
        </motion.div>
        
        <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${value}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className={cn(
              'h-full rounded-full',
              color === 'cyan' && 'bg-glow-cyan',
              color === 'violet' && 'bg-glow-violet',
              color === 'blue' && 'bg-glow-blue'
            )}
          />
        </div>
      </div>
      
      {!isStressMode && (
        <motion.div
          className="absolute -bottom-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
    </motion.div>
  );
}
