'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { Brain, Activity, Sparkles, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AmbientAIStatusProps {
  className?: string;
}

export function AmbientAIStatus({ className }: AmbientAIStatusProps) {
  const { mode, current } = useHumanState();
  
  const getStatusInfo = () => {
    switch (mode) {
      case 'calm':
        return {
          icon: <Sparkles className="w-5 h-5" />,
          text: 'Adaptive Mode Active',
          subtext: 'Optimizing for calm interaction',
          color: 'text-glow-cyan',
          glow: 'from-glow-cyan/20 to-transparent',
        };
      case 'focus':
        return {
          icon: <Brain className="w-5 h-5" />,
          text: 'Focus Enhancement',
          subtext: 'Minimizing interruptions',
          color: 'text-glow-violet',
          glow: 'from-glow-violet/20 to-transparent',
        };
      case 'stress':
        return {
          icon: <Activity className="w-5 h-5" />,
          text: 'Stress Response',
          subtext: 'Simplifying interface',
          color: 'text-glow-blue',
          glow: 'from-glow-blue/20 to-transparent',
        };
      case 'fatigue':
        return {
          icon: <Zap className="w-5 h-5" />,
          text: 'Energy Conservation',
          subtext: 'Reducing cognitive load',
          color: 'text-glow-cyan',
          glow: 'from-glow-cyan/20 to-transparent',
        };
      case 'overload':
        return {
          icon: <Activity className="w-5 h-5" />,
          text: 'Overload Protection',
          subtext: 'Critical simplification',
          color: 'text-glow-blue',
          glow: 'from-glow-blue/20 to-transparent',
        };
      default:
        return {
          icon: <Sparkles className="w-5 h-5" />,
          text: 'Adaptive Mode Active',
          subtext: 'Monitoring human state',
          color: 'text-glow-cyan',
          glow: 'from-glow-cyan/20 to-transparent',
        };
    }
  };

  const status = getStatusInfo();
  const isStressMode = mode === 'stress' || mode === 'overload';

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'glass rounded-2xl p-6 relative overflow-hidden',
        isStressMode && 'p-4',
        className
      )}
    >
      <div className={`absolute inset-0 bg-gradient-to-r ${status.glow} opacity-50`} />
      
      <div className="relative z-10">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{
              rotate: [0, 360],
              scale: [1, 1.1, 1],
            }}
            transition={{
              rotate: { duration: 8, repeat: Infinity, ease: 'linear' },
              scale: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
            }}
            className={cn('p-2 rounded-xl bg-white/5', status.color)}
          >
            {status.icon}
          </motion.div>
          
          <div className="flex-1">
            <motion.h3
              key={status.text}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn(
                'text-sm font-medium text-foreground',
                isStressMode && 'text-xs'
              )}
            >
              {status.text}
            </motion.h3>
            
            {!isStressMode && (
              <motion.p
                key={status.subtext}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-xs text-muted-foreground mt-1"
              >
                {status.subtext}
              </motion.p>
            )}
          </div>
          
          <motion.div
            className="flex gap-1"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
          </motion.div>
        </div>
      </div>
      
      {!isStressMode && (
        <motion.div
          className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3],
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
