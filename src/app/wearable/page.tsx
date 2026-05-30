'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { BiometricSignalStream } from '@/components/BiometricSignalStream';
import { WearableSyncPanel } from '@/components/WearableSyncPanel';
import { AmbientAIStatus } from '@/components/AmbientAIStatus';
import { DynamicUXModeIndicator } from '@/components/DynamicUXModeIndicator';
import { Watch, Bluetooth, Signal, Heart, Activity, Waves, Battery, CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function WearablePage() {
  const { mode, current } = useHumanState();
  const [batteryLevel, setBatteryLevel] = useState(78);
  const [signalStrength, setSignalStrength] = useState(95);
  const isStressMode = mode === 'stress' || mode === 'overload';

  useEffect(() => {
    const interval = setInterval(() => {
      setBatteryLevel(prev => Math.max(60, Math.min(100, prev + (Math.random() - 0.5) * 2)));
      setSignalStrength(prev => Math.max(80, Math.min(100, prev + (Math.random() - 0.5) * 3)));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const syncStatus = [
    { metric: 'Heart Rate', value: '72 BPM', status: 'syncing', icon: Heart },
    { metric: 'HRV', value: '45 ms', status: 'synced', icon: Waves },
    { metric: 'Stress Level', value: `${Math.round(current.stress)}%`, status: 'syncing', icon: Activity },
    { metric: 'Sleep Quality', value: '85%', status: 'synced', icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient background effects */}
      <div className="fixed inset-0 bg-gradient-to-br from-glow-cyan/5 via-background to-glow-blue/5 pointer-events-none" />
      <div className="fixed top-0 right-1/4 w-96 h-96 bg-glow-cyan/10 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />
      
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
              <h1 className="text-3xl font-bold text-glow-cyan text-glow mb-2">
                Wearable Integration
              </h1>
              <p className="text-muted-foreground">
                Galaxy Watch biometric sensing layer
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
          {/* Left Column - Device Status */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-6">
                Device Status
              </h3>
              
              <div className="flex justify-center mb-6">
                <motion.div
                  className="w-32 h-32 rounded-3xl bg-gradient-to-br from-glow-cyan/20 to-glow-violet/20 border border-white/10 flex items-center justify-center relative"
                  animate={{
                    rotate: [0, 2, -2, 0],
                    scale: [1, 1.02, 1],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <Watch className="w-16 h-16 text-glow-cyan" />
                  <motion.div
                    className="absolute -top-2 -right-2 w-6 h-6 bg-glow-cyan rounded-full flex items-center justify-center"
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.7, 1, 0.7],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                    }}
                  >
                    <div className="w-2 h-2 bg-background rounded-full" />
                  </motion.div>
                </motion.div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                  <div className="flex items-center gap-2">
                    <Bluetooth className="w-4 h-4 text-glow-cyan" />
                    <span className="text-sm text-muted-foreground">Bluetooth</span>
                  </div>
                  <span className="text-sm text-glow-cyan">Connected</span>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                  <div className="flex items-center gap-2">
                    <Signal className="w-4 h-4 text-glow-violet" />
                    <span className="text-sm text-muted-foreground">Signal</span>
                  </div>
                  <span className="text-sm text-glow-violet">{Math.round(signalStrength)}%</span>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                  <div className="flex items-center gap-2">
                    <Battery className="w-4 h-4 text-glow-blue" />
                    <span className="text-sm text-muted-foreground">Battery</span>
                  </div>
                  <span className="text-sm text-glow-blue">{Math.round(batteryLevel)}%</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <WearableSyncPanel />
            </motion.div>
          </div>

          {/* Middle Column - Biometric Stream */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <BiometricSignalStream />
            </motion.div>

            {/* Sync Status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Real-time Sync
              </h3>
              
              <div className="space-y-3">
                {syncStatus.map((item, index) => (
                  <motion.div
                    key={item.metric}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.6 + index * 0.1 }}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5"
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-4 h-4 text-glow-cyan" />
                      <div>
                        <p className="text-sm text-foreground">{item.metric}</p>
                        <p className="text-xs text-muted-foreground">{item.value}</p>
                      </div>
                    </div>
                    <motion.div
                      className="flex items-center gap-1"
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-glow-cyan" />
                      <div className="w-1.5 h-1.5 rounded-full bg-glow-cyan" />
                      <div className="w-1.5 h-1.5 rounded-full bg-glow-cyan" />
                    </motion.div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column - Signal Flow & Info */}
          <div className="space-y-6">
            {/* Signal Flow Visualization */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Signal Flow
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-glow-cyan/20 flex items-center justify-center">
                    <Watch className="w-4 h-4 text-glow-cyan" />
                  </div>
                  <div className="flex-1">
                    <div className="h-0.5 bg-gradient-to-r from-glow-cyan to-glow-violet" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-glow-violet/20 flex items-center justify-center">
                    <Bluetooth className="w-4 h-4 text-glow-violet" />
                  </div>
                  <div className="flex-1">
                    <div className="h-0.5 bg-gradient-to-r from-glow-violet to-glow-blue" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-glow-blue/20 flex items-center justify-center">
                    <Activity className="w-4 h-4 text-glow-blue" />
                  </div>
                  <div className="flex-1">
                    <div className="h-0.5 bg-gradient-to-r from-glow-blue to-primary" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Heart className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="h-0.5 bg-gradient-to-r from-primary to-glow-cyan" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
              
              <div className="mt-4 p-3 rounded-xl bg-white/5">
                <p className="text-xs text-muted-foreground text-center">
                  Biometric signals flowing in real-time
                </p>
              </div>
            </motion.div>

            {/* Integration Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Integration Preview
              </h3>
              
              <div className="space-y-3 text-xs text-muted-foreground">
                <p>
                  This preview demonstrates the wearable sensing layer for future Samsung Galaxy Watch integration.
                </p>
                <p>
                  The watch serves as a biometric data source, feeding real-time physiological signals to the adaptive intelligence system.
                </p>
                <p>
                  Current implementation uses simulated data for demonstration purposes.
                </p>
              </div>
            </motion.div>

            {/* Capabilities */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Sensing Capabilities
              </h3>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <CheckCircle2 className="w-3 h-3 text-glow-cyan" />
                  <span className="text-foreground">Heart Rate Monitoring</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <CheckCircle2 className="w-3 h-3 text-glow-violet" />
                  <span className="text-foreground">HRV Analysis</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <CheckCircle2 className="w-3 h-3 text-glow-blue" />
                  <span className="text-foreground">Stress Detection</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <CheckCircle2 className="w-3 h-3 text-primary" />
                  <span className="text-foreground">Sleep Tracking</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <CheckCircle2 className="w-3 h-3 text-glow-cyan" />
                  <span className="text-foreground">Activity Recognition</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
