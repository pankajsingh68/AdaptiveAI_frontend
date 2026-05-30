'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { AdaptiveStateCard } from '@/components/AdaptiveStateCard';
import { CognitiveLoadRing } from '@/components/CognitiveLoadRing';
import { EmotionPulseGraph } from '@/components/EmotionPulseGraph';
import { AmbientAIStatus } from '@/components/AmbientAIStatus';
import { DynamicUXModeIndicator } from '@/components/DynamicUXModeIndicator';
import { Activity, Brain, Heart, Target, Zap, TrendingUp, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function IntelligencePage() {
  const { current, mode, history } = useHumanState();
  const isStressMode = mode === 'stress' || mode === 'overload';

  const getStressLevel = (stress: number) => {
    if (stress < 30) return { label: 'Low', color: 'text-glow-cyan' };
    if (stress < 60) return { label: 'Moderate', color: 'text-glow-violet' };
    return { label: 'High', color: 'text-glow-blue' };
  };

  const getFocusLevel = (focus: number) => {
    if (focus < 40) return { label: 'Low', color: 'text-muted-foreground' };
    if (focus < 70) return { label: 'Moderate', color: 'text-glow-violet' };
    return { label: 'High', color: 'text-glow-cyan' };
  };

  const stressInfo = getStressLevel(current.stress);
  const focusInfo = getFocusLevel(current.focus);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient background effects */}
      <div className="fixed inset-0 bg-gradient-to-br from-glow-blue/5 via-background to-glow-cyan/5 pointer-events-none" />
      <div className="fixed bottom-0 left-1/4 w-96 h-96 bg-glow-blue/10 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <Link href="/" className="text-muted-foreground hover:text-foreground text-sm mb-2 block">
                ← Back to Dashboard
              </Link>
              <h1 className="text-3xl font-bold text-glow-blue text-glow mb-2">
                Human-State Intelligence
              </h1>
              <p className="text-muted-foreground">
                Real-time biometric and cognitive state analysis
              </p>
            </div>
            
            <DynamicUXModeIndicator />
          </div>
        </motion.div>

        {/* AI Status */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
          <AmbientAIStatus />
        </motion.div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Primary Metrics */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Cognitive Load
              </h3>
              <div className="flex justify-center mb-4">
                <CognitiveLoadRing size={160} />
              </div>
              <div className="text-center">
                <p className="text-xs text-muted-foreground">
                  {current.cognitiveLoad > 70 ? 'High cognitive load detected' : 'Cognitive load within normal range'}
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <EmotionPulseGraph />
            </motion.div>
          </div>

          {/* Middle Column - Detailed Metrics */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-6">
                State Analysis
              </h3>
              
              <div className="space-y-6">
                {/* Stress Analysis */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-glow-blue" />
                      <span className="text-sm font-medium">Stress Level</span>
                    </div>
                    <span className={`text-sm font-bold ${stressInfo.color}`}>
                      {stressInfo.label}
                    </span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${current.stress}%` }}
                      transition={{ duration: 1 }}
                      className="h-full bg-glow-blue rounded-full"
                    />
                  </div>
                </div>

                {/* Focus Analysis */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-glow-cyan" />
                      <span className="text-sm font-medium">Focus Level</span>
                    </div>
                    <span className={`text-sm font-bold ${focusInfo.color}`}>
                      {focusInfo.label}
                    </span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${current.focus}%` }}
                      transition={{ duration: 1 }}
                      className="h-full bg-glow-cyan rounded-full"
                    />
                  </div>
                </div>

                {/* Fatigue Analysis */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-glow-violet" />
                      <span className="text-sm font-medium">Fatigue Level</span>
                    </div>
                    <span className="text-sm font-bold text-glow-violet">
                      {current.fatigue > 60 ? 'Elevated' : 'Normal'}
                    </span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${current.fatigue}%` }}
                      transition={{ duration: 1 }}
                      className="h-full bg-glow-violet rounded-full"
                    />
                  </div>
                </div>

                {/* Emotional Balance */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium">Emotional Balance</span>
                    </div>
                    <span className="text-sm font-bold text-primary">
                      {current.emotionalBalance > 60 ? 'Balanced' : 'Fluctuating'}
                    </span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${current.emotionalBalance}%` }}
                      transition={{ duration: 1 }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Insights */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                AI Insights
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
                  <Brain className="w-4 h-4 text-glow-cyan mt-0.5" />
                  <p className="text-sm text-foreground">
                    Cognitive patterns suggest optimal focus window in 2-3 hours
                  </p>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
                  <TrendingUp className="w-4 h-4 text-glow-violet mt-0.5" />
                  <p className="text-sm text-foreground">
                    Stress levels trending upward - consider break scheduling
                  </p>
                </div>
                
                {current.stress > 60 && (
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-glow-blue/10 border border-glow-blue/30">
                    <AlertTriangle className="w-4 h-4 text-glow-blue mt-0.5" />
                    <p className="text-sm text-foreground">
                      Elevated stress detected - interface simplification active
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Right Column - Quick Stats */}
          <div className="space-y-6">
            <AdaptiveStateCard
              title="Contextual Awareness"
              value={current.contextualAwareness}
              icon={<Brain className="w-4 h-4" />}
              color="cyan"
            />
            
            <AdaptiveStateCard
              title="Stress Score"
              value={current.stress}
              icon={<Activity className="w-4 h-4" />}
              color="blue"
            />
            
            <AdaptiveStateCard
              title="Focus Score"
              value={current.focus}
              icon={<Target className="w-4 h-4" />}
              color="cyan"
            />
            
            <AdaptiveStateCard
              title="Fatigue Score"
              value={current.fatigue}
              icon={<Zap className="w-4 h-4" />}
              color="violet"
            />
            
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Historical Context
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Data points</span>
                  <span className="text-foreground">{history.length}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Avg stress</span>
                  <span className="text-foreground">
                    {Math.round(history.reduce((acc, h) => acc + h.stress, 0) / history.length)}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Avg focus</span>
                  <span className="text-foreground">
                    {Math.round(history.reduce((acc, h) => acc + h.focus, 0) / history.length)}%
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
