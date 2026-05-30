'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { Watch, Bluetooth, Signal, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WearableSyncPanelProps {
  className?: string;
}

export function WearableSyncPanel({ className }: WearableSyncPanelProps) {
  const { mode } = useHumanState();
  const isStressMode = mode === 'stress' || mode === 'overload';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'glass rounded-2xl p-6 relative overflow-hidden',
        isStressMode && 'p-4',
        className
      )}
    >
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className={cn(
            'text-sm font-medium text-muted-foreground',
            isStressMode && 'text-xs'
          )}>
            Wearable Integration
          </h3>
          
          <motion.div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-glow-cyan/10 border border-glow-cyan/30"
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <CheckCircle2 className="w-3 h-3 text-glow-cyan" />
            <span className={cn(
              'text-xs text-glow-cyan',
              isStressMode && 'text-[10px]'
            )}>
              Connected
            </span>
          </motion.div>
        </div>
        
        <div className="flex items-center gap-4 mb-4">
          <motion.div
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-glow-cyan/20 to-glow-violet/20 border border-white/10 flex items-center justify-center"
            animate={{
              rotate: [0, 5, -5, 0],
              scale: [1, 1.02, 1],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Watch className="w-8 h-8 text-glow-cyan" />
          </motion.div>
          
          <div className="flex-1">
            <h4 className={cn(
              'text-sm font-medium text-foreground mb-1',
              isStressMode && 'text-xs'
            )}>
              Galaxy Watch Integration
            </h4>
            <p className={cn(
              'text-xs text-muted-foreground',
              isStressMode && 'text-[10px]'
            )}>
              Biometric sensing layer active
            </p>
          </div>
        </div>
        
        {!isStressMode && (
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
              <div className="flex items-center gap-2">
                <Bluetooth className="w-4 h-4 text-glow-cyan" />
                <span className="text-xs text-muted-foreground">Bluetooth</span>
              </div>
              <span className="text-xs text-glow-cyan">Connected</span>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
              <div className="flex items-center gap-2">
                <Signal className="w-4 h-4 text-glow-violet" />
                <span className="text-xs text-muted-foreground">Signal Strength</span>
              </div>
              <span className="text-xs text-glow-violet">Excellent</span>
            </div>
          </div>
        )}
        
        {isStressMode && (
          <div className="p-3 rounded-xl bg-white/5">
            <div className="flex items-center gap-2">
              <Signal className="w-4 h-4 text-glow-cyan" />
              <span className="text-xs text-muted-foreground">
                Sync active • Biometrics flowing
              </span>
            </div>
          </div>
        )}
      </div>
      
      {!isStressMode && (
        <motion.div
          className="absolute -bottom-8 -right-8 w-32 h-32 bg-glow-cyan/10 rounded-full blur-3xl"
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
