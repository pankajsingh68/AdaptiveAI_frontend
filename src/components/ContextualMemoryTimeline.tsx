'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { Clock, MessageSquare, Brain, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MemoryItem {
  id: string;
  type: 'conversation' | 'insight' | 'adaptation' | 'context';
  content: string;
  timestamp: Date;
}

interface ContextualMemoryTimelineProps {
  className?: string;
}

export function ContextualMemoryTimeline({ className }: ContextualMemoryTimelineProps) {
  const { mode } = useHumanState();
  const isStressMode = mode === 'stress' || mode === 'overload';

  const memories: MemoryItem[] = [
    {
      id: '1',
      type: 'conversation',
      content: 'User expressed preference for minimal UI during deep work',
      timestamp: new Date(Date.now() - 10 * 60 * 1000),
    },
    {
      id: '2',
      type: 'insight',
      content: 'Detected pattern: stress increases before deadlines',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
      id: '3',
      type: 'adaptation',
      content: 'Interface adapted to focus mode automatically',
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
    },
    {
      id: '4',
      type: 'context',
      content: 'Context: Working on project deliverables',
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
    },
  ];

  const getIcon = (type: MemoryItem['type']) => {
    switch (type) {
      case 'conversation':
        return <MessageSquare className="w-4 h-4 text-glow-cyan" />;
      case 'insight':
        return <Lightbulb className="w-4 h-4 text-glow-violet" />;
      case 'adaptation':
        return <Brain className="w-4 h-4 text-glow-blue" />;
      case 'context':
        return <Clock className="w-4 h-4 text-primary" />;
    }
  };

  const getTypeColor = (type: MemoryItem['type']) => {
    switch (type) {
      case 'conversation':
        return 'bg-glow-cyan/10 border-glow-cyan/30';
      case 'insight':
        return 'bg-glow-violet/10 border-glow-violet/30';
      case 'adaptation':
        return 'bg-glow-blue/10 border-glow-blue/30';
      case 'context':
        return 'bg-primary/10 border-primary/30';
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
          Contextual Memory
        </h3>
        
        <div className="space-y-3">
          {memories.slice(0, isStressMode ? 2 : 4).map((memory, index) => (
            <motion.div
              key={memory.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className={cn(
                'p-3 rounded-xl border',
                getTypeColor(memory.type)
              )}
            >
              <div className="flex items-start gap-3">
                {getIcon(memory.type)}
                
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-sm text-foreground',
                    isStressMode && 'text-xs'
                  )}>
                    {memory.content}
                  </p>
                  <span className="text-xs text-muted-foreground mt-1 block">
                    {memory.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      
      {!isStressMode && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-glow-violet/5 to-glow-cyan/5"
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
