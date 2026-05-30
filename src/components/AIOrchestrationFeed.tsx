'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { Brain, Zap, Shield, Sparkles, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActivityItem {
  id: string;
  type: 'adaptation' | 'prediction' | 'protection' | 'enhancement';
  message: string;
  timestamp: Date;
}

interface AIOrchestrationFeedProps {
  className?: string;
}

export function AIOrchestrationFeed({ className }: AIOrchestrationFeedProps) {
  const { mode, current } = useHumanState();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const isStressMode = mode === 'stress' || mode === 'overload';

  const generateActivity = (): ActivityItem => {
    const types: ActivityItem['type'][] = ['adaptation', 'prediction', 'protection', 'enhancement'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    const messages: Record<ActivityItem['type'], string[]> = {
      adaptation: [
        'UI simplified for current state',
        'Color palette adjusted for reduced stimulation',
        'Animation speed decreased',
        'Information density optimized',
      ],
      prediction: [
        'Predicting user intent based on patterns',
        'Contextual suggestions prepared',
        'Anticipating next action',
        'Pre-loading relevant resources',
      ],
      protection: [
        'Filtering non-urgent notifications',
        'Suppressing interruption during focus',
        'Protecting cognitive bandwidth',
        'Delaying low-priority alerts',
      ],
      enhancement: [
        'Enhancing focus mode',
        'Optimizing for current energy level',
        'Adapting to emotional state',
        'Personalizing interaction flow',
      ],
    };

    return {
      id: Date.now().toString(),
      type,
      message: messages[type][Math.floor(Math.random() * messages[type].length)],
      timestamp: new Date(),
    };
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (activities.length < 5) {
        setActivities(prev => [generateActivity(), ...prev]);
      } else {
        setActivities(prev => [generateActivity(), ...prev.slice(0, 4)]);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'adaptation':
        return <Sparkles className="w-4 h-4" />;
      case 'prediction':
        return <Brain className="w-4 h-4" />;
      case 'protection':
        return <Shield className="w-4 h-4" />;
      case 'enhancement':
        return <Zap className="w-4 h-4" />;
    }
  };

  const getColor = (type: ActivityItem['type']) => {
    switch (type) {
      case 'adaptation':
        return 'text-glow-cyan';
      case 'prediction':
        return 'text-glow-violet';
      case 'protection':
        return 'text-glow-blue';
      case 'enhancement':
        return 'text-primary';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'glass rounded-2xl p-6 relative overflow-hidden',
        isStressMode && 'p-4',
        className
      )}
    >
      <div className="relative z-10">
        <h3 className={cn(
          'text-sm font-medium text-muted-foreground mb-4',
          isStressMode && 'text-xs mb-2'
        )}>
          AI Orchestration Activity
        </h3>
        
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {activities.slice(0, isStressMode ? 3 : 5).map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex items-start gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
              >
                <motion.div
                  className={cn('mt-0.5', getColor(activity.type))}
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {getIcon(activity.type)}
                </motion.div>
                
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-sm text-foreground',
                    isStressMode && 'text-xs'
                  )}>
                    {activity.message}
                  </p>
                  <span className="text-xs text-muted-foreground">
                    {activity.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                
                <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
      
      {!isStressMode && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent"
          animate={{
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
