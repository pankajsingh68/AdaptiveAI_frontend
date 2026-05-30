'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { AdaptiveStateCard } from '@/components/AdaptiveStateCard';
import { CognitiveLoadRing } from '@/components/CognitiveLoadRing';
import { EmotionPulseGraph } from '@/components/EmotionPulseGraph';
import { AIOrchestrationFeed } from '@/components/AIOrchestrationFeed';
import { AmbientAIStatus } from '@/components/AmbientAIStatus';
import { DynamicUXModeIndicator } from '@/components/DynamicUXModeIndicator';
import { BiometricSignalStream } from '@/components/BiometricSignalStream';
import { WearableSyncPanel } from '@/components/WearableSyncPanel';
import { Activity, Brain, Heart, Target, Zap } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { current, mode, simulateStateChange, resetToBaseline } = useHumanState();
  
  const isStressMode = mode === 'stress' || mode === 'overload';

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient background effects */}
      <div className="fixed inset-0 bg-gradient-to-br from-glow-cyan/5 via-background to-glow-violet/5 pointer-events-none" />
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-glow-cyan/10 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-glow-violet/10 rounded-full blur-3xl pointer-events-none animate-pulse-slow" style={{ animationDelay: '2s' }} />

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
              <h1 className="text-4xl font-bold text-glow-cyan text-glow mb-2">
                PulseCompanion
              </h1>
              <p className="text-muted-foreground">
                Adaptive Intelligence Layer
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <DynamicUXModeIndicator />
              
              <motion.button
                onClick={simulateStateChange}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 rounded-xl glass hover:bg-white/10 transition-colors text-sm"
              >
                Simulate State
              </motion.button>
              
              <motion.button
                onClick={resetToBaseline}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 rounded-xl glass hover:bg-white/10 transition-colors text-sm"
              >
                Reset
              </motion.button>
            </div>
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
          {/* Left Column - State Overview */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Human State Overview
              </h3>
              <div className="flex justify-center mb-6">
                <CognitiveLoadRing size={180} />
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-4">
              <AdaptiveStateCard
                title="Stress"
                value={current.stress}
                icon={<Activity className="w-4 h-4" />}
                color="blue"
              />
              <AdaptiveStateCard
                title="Focus"
                value={current.focus}
                icon={<Target className="w-4 h-4" />}
                color="cyan"
              />
              <AdaptiveStateCard
                title="Fatigue"
                value={current.fatigue}
                icon={<Zap className="w-4 h-4" />}
                color="violet"
              />
              <AdaptiveStateCard
                title="Emotional Balance"
                value={current.emotionalBalance}
                icon={<Heart className="w-4 h-4" />}
                color="cyan"
              />
            </div>
          </div>

          {/* Middle Column - AI Activity */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <AIOrchestrationFeed />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <EmotionPulseGraph />
            </motion.div>
          </div>

          {/* Right Column - Biometrics & Wearable */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <BiometricSignalStream />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              <WearableSyncPanel />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Quick Actions
              </h3>
              <div className="space-y-2">
                <Link
                  href="/interaction"
                  className="block p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Brain className="w-4 h-4 text-glow-cyan" />
                    <span className="text-sm">AI Interaction Workspace</span>
                  </div>
                </Link>
                <Link
                  href="/intelligence"
                  className="block p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Activity className="w-4 h-4 text-glow-violet" />
                    <span className="text-sm">Human-State Intelligence</span>
                  </div>
                </Link>
                <Link
                  href="/notifications"
                  className="block p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Zap className="w-4 h-4 text-glow-blue" />
                    <span className="text-sm">Adaptive Notifications</span>
                  </div>
                </Link>
                <Link
                  href="/wearable"
                  className="block p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Heart className="w-4 h-4 text-primary" />
                    <span className="text-sm">Wearable Integration</span>
                  </div>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
