'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { AdaptiveNotificationCard } from '@/components/AdaptiveNotificationCard';
import { AmbientAIStatus } from '@/components/AmbientAIStatus';
import { DynamicUXModeIndicator } from '@/components/DynamicUXModeIndicator';
import { Bell, BellOff, Shield, Clock, Filter, CheckCircle2, TrendingDown } from 'lucide-react';
import Link from 'next/link';

interface NotificationStats {
  total: number;
  filtered: number;
  suppressed: number;
  delivered: number;
  prioritized: number;
}

export default function NotificationsPage() {
  const { mode, current } = useHumanState();
  const isStressMode = mode === 'stress' || mode === 'overload';

  const stats: NotificationStats = {
    total: 47,
    filtered: 23,
    suppressed: 12,
    delivered: 8,
    prioritized: 4,
  };

  const suppressionRate = Math.round((stats.suppressed / stats.total) * 100);
  const filterRate = Math.round((stats.filtered / stats.total) * 100);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient background effects */}
      <div className="fixed inset-0 bg-gradient-to-br from-glow-violet/5 via-background to-glow-cyan/5 pointer-events-none" />
      <div className="fixed top-1/3 left-0 w-96 h-96 bg-glow-violet/10 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />
      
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
              <h1 className="text-3xl font-bold text-glow-violet text-glow mb-2">
                Adaptive Notification Center
              </h1>
              <p className="text-muted-foreground">
                AI-powered intelligent notification orchestration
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

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8"
        >
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="glass rounded-2xl p-4 text-center"
          >
            <Bell className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
            <div className="text-2xl font-bold text-foreground">{stats.total}</div>
            <div className="text-xs text-muted-foreground">Total</div>
          </motion.div>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="glass rounded-2xl p-4 text-center"
          >
            <Filter className="w-6 h-6 text-glow-cyan mx-auto mb-2" />
            <div className="text-2xl font-bold text-glow-cyan">{stats.filtered}</div>
            <div className="text-xs text-muted-foreground">Filtered</div>
          </motion.div>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="glass rounded-2xl p-4 text-center"
          >
            <BellOff className="w-6 h-6 text-glow-violet mx-auto mb-2" />
            <div className="text-2xl font-bold text-glow-violet">{stats.suppressed}</div>
            <div className="text-xs text-muted-foreground">Suppressed</div>
          </motion.div>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="glass rounded-2xl p-4 text-center"
          >
            <Clock className="w-6 h-6 text-glow-blue mx-auto mb-2" />
            <div className="text-2xl font-bold text-glow-blue">{stats.delivered}</div>
            <div className="text-xs text-muted-foreground">Delivered</div>
          </motion.div>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="glass rounded-2xl p-4 text-center col-span-2 lg:col-span-1"
          >
            <Shield className="w-6 h-6 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold text-primary">{stats.prioritized}</div>
            <div className="text-xs text-muted-foreground">Prioritized</div>
          </motion.div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Notification Feed */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <AdaptiveNotificationCard />
            </motion.div>

            {/* AI Decision Log */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                AI Decision Log
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
                  <Shield className="w-4 h-4 text-glow-cyan mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-foreground mb-1">
                      Suppressed social media notification during focus mode
                    </p>
                    <span className="text-xs text-muted-foreground">2 minutes ago</span>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-glow-cyan" />
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
                  <Filter className="w-4 h-4 text-glow-violet mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-foreground mb-1">
                      Filtered promotional email based on low priority
                    </p>
                    <span className="text-xs text-muted-foreground">5 minutes ago</span>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-glow-violet" />
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
                  <Clock className="w-4 h-4 text-glow-blue mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-foreground mb-1">
                      Delayed system update notification until break time
                    </p>
                    <span className="text-xs text-muted-foreground">8 minutes ago</span>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-glow-blue" />
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
                  <Bell className="w-4 h-4 text-primary mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-foreground mb-1">
                      Delivered urgent meeting reminder as prioritized
                    </p>
                    <span className="text-xs text-muted-foreground">12 minutes ago</span>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Analytics */}
          <div className="space-y-6">
            {/* Suppression Rate */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Interruption Protection
              </h3>
              
              <div className="flex items-center justify-center mb-4">
                <div className="relative">
                  <svg width="120" height="120" className="transform -rotate-90">
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      stroke="hsl(var(--card))"
                      strokeWidth="10"
                      fill="none"
                      className="opacity-30"
                    />
                    <motion.circle
                      cx="60"
                      cy="60"
                      r="50"
                      stroke="hsl(var(--glow-cyan))"
                      strokeWidth="10"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={314}
                      initial={{ strokeDashoffset: 314 }}
                      animate={{ strokeDashoffset: 314 - (314 * suppressionRate) / 100 }}
                      transition={{ duration: 1 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-glow-cyan">{suppressionRate}%</span>
                  </div>
                </div>
              </div>
              
              <p className="text-xs text-muted-foreground text-center">
                {suppressionRate}% of interruptions prevented
              </p>
            </motion.div>

            {/* Filter Rate */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Smart Filtering
              </h3>
              
              <div className="flex items-center justify-center mb-4">
                <div className="relative">
                  <svg width="120" height="120" className="transform -rotate-90">
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      stroke="hsl(var(--card))"
                      strokeWidth="10"
                      fill="none"
                      className="opacity-30"
                    />
                    <motion.circle
                      cx="60"
                      cy="60"
                      r="50"
                      stroke="hsl(var(--glow-violet))"
                      strokeWidth="10"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={314}
                      initial={{ strokeDashoffset: 314 }}
                      animate={{ strokeDashoffset: 314 - (314 * filterRate) / 100 }}
                      transition={{ duration: 1 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-glow-violet">{filterRate}%</span>
                  </div>
                </div>
              </div>
              
              <p className="text-xs text-muted-foreground text-center">
                {filterRate}% filtered by intelligence
              </p>
            </motion.div>

            {/* Mode Impact */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Current Mode Impact
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Mode</span>
                  <span className="text-xs font-medium text-glow-cyan capitalize">{mode}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Filtering</span>
                  <span className="text-xs font-medium text-glow-violet">Enhanced</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Suppression</span>
                  <span className="text-xs font-medium text-glow-blue">Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Priority</span>
                  <span className="text-xs font-medium text-primary">Adaptive</span>
                </div>
              </div>
            </motion.div>

            {/* Benefits */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Cognitive Benefits
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-glow-cyan" />
                  <span className="text-xs text-foreground">
                    Reduced context switching
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-glow-violet" />
                  <span className="text-xs text-foreground">
                    Improved focus retention
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-glow-blue" />
                  <span className="text-xs text-foreground">
                    Lower cognitive load
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-primary" />
                  <span className="text-xs text-foreground">
                    Better energy management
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
