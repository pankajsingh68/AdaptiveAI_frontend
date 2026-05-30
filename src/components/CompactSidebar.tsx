'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { Activity, Brain, Heart, Target, Zap, Watch, Bluetooth, Signal, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CompactSidebarProps {
  className?: string;
}

export function CompactSidebar({ className }: CompactSidebarProps) {
  const { current, mode } = useHumanState();
  const [isExpanded, setIsExpanded] = useState(false);
  const isStressMode = mode === 'stress' || mode === 'overload';

  const getGlowColor = () => {
    if (mode === 'stress' || mode === 'overload') return 'border-red-500/30';
    if (mode === 'focus') return 'border-cyan-500/30';
    if (mode === 'fatigue') return 'border-violet-500/30';
    return 'border-white/[0.08]';
  };

  const getGlowDotColor = () => {
    if (mode === 'stress' || mode === 'overload') return 'bg-red-500';
    if (mode === 'focus') return 'bg-cyan-500';
    if (mode === 'fatigue') return 'bg-violet-500';
    return 'bg-white';
  };

  return (
    <motion.div
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'relative h-full flex flex-col gap-4',
        isExpanded ? 'w-80' : 'w-72',
        className
      )}
      style={{ backgroundColor: 'transparent' }}
    >
      {/* Expand/Collapse Toggle */}
      <motion.button
        onClick={() => setIsExpanded(!isExpanded)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="absolute -left-8 top-6 w-8 h-8 rounded-lg glass flex items-center justify-center border border-white/[0.08]"
      >
        <ChevronLeft className={cn(
          'w-4 h-4 text-[#475569] transition-transform',
          !isExpanded && 'rotate-180'
        )} />
      </motion.button>

      {/* Human State Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="glass rounded-2xl p-4 border border-white/[0.08]"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[11px] font-medium text-[#475569]">
            Human State
          </h3>
          <motion.div
            className={cn('w-2 h-2 rounded-full', getGlowDotColor())}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 rounded-lg bg-white/[0.02]">
            <div className="flex items-center gap-1.5 mb-1">
              <Activity className="w-3 h-3 text-[#475569]" />
              <span className="text-[10px] text-[#475569]">Stress</span>
            </div>
            <span className="text-lg font-bold text-[#e2e8f0]">
              {Math.round(current.stress)}
            </span>
          </div>

          <div className="p-2 rounded-lg bg-white/[0.02]">
            <div className="flex items-center gap-1.5 mb-1">
              <Target className="w-3 h-3 text-[#475569]" />
              <span className="text-[10px] text-[#475569]">Focus</span>
            </div>
            <span className="text-lg font-bold text-[#e2e8f0]">
              {Math.round(current.focus)}
            </span>
          </div>

          <div className="p-2 rounded-lg bg-white/[0.02]">
            <div className="flex items-center gap-1.5 mb-1">
              <Zap className="w-3 h-3 text-[#475569]" />
              <span className="text-[10px] text-[#475569]">Fatigue</span>
            </div>
            <span className="text-lg font-bold text-[#e2e8f0]">
              {Math.round(current.fatigue)}
            </span>
          </div>

          <div className="p-2 rounded-lg bg-white/[0.02]">
            <div className="flex items-center gap-1.5 mb-1">
              <Heart className="w-3 h-3 text-[#475569]" />
              <span className="text-[10px] text-[#475569]">Balance</span>
            </div>
            <span className="text-lg font-bold text-[#e2e8f0]">
              {Math.round(current.emotionalBalance)}
            </span>
          </div>
        </div>
      </motion.div>

      {/* AI Orchestration Feed */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="glass rounded-2xl p-4 border border-white/[0.08] flex-1"
      >
        <h3 className="text-[11px] font-medium text-[#475569] mb-3">
          AI Activity
        </h3>

        <div className="space-y-2 overflow-y-auto scrollbar-hide max-h-40">
          {[
            { type: 'adaptation', message: 'UI simplified for current state' },
            { type: 'prediction', message: 'Contextual suggestions prepared' },
            { type: 'protection', message: 'Filtering non-urgent notifications' },
          ].map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.05]"
            >
              <p className="text-[11px] text-[#94a3b8]">
                {item.message}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Biometric Stream */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="glass rounded-2xl p-4 border border-white/[0.08]"
      >
        <h3 className="text-[11px] font-medium text-[#475569] mb-3">
          Biometrics
        </h3>

        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 rounded-lg bg-white/[0.02]">
            <div className="flex items-center gap-1.5 mb-1">
              <Heart className="w-3 h-3 text-cyan-500" />
              <span className="text-[10px] text-[#475569]">HR</span>
            </div>
            <span className="text-sm font-bold text-[#e2e8f0]">72 BPM</span>
          </div>

          <div className="p-2 rounded-lg bg-white/[0.02]">
            <div className="flex items-center gap-1.5 mb-1">
              <Activity className="w-3 h-3 text-violet-500" />
              <span className="text-[10px] text-[#475569]">HRV</span>
            </div>
            <span className="text-sm font-bold text-[#e2e8f0]">45 ms</span>
          </div>
        </div>
      </motion.div>

      {/* Wearable Sync Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="glass rounded-2xl p-4 border border-white/[0.08]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Watch className="w-4 h-4 text-cyan-500" />
            <span className="text-[11px] text-[#94a3b8]">
              Galaxy Watch
            </span>
          </div>
          <motion.div
            className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30"
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
            <span className="text-[10px] text-cyan-500">Connected</span>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
