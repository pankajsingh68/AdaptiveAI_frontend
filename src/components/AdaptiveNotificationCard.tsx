'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { Bell, BellOff, Clock, Filter, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'filtered' | 'suppressed' | 'prioritized' | 'delivered';
  timestamp: Date;
}

interface AdaptiveNotificationCardProps {
  className?: string;
}

export function AdaptiveNotificationCard({ className }: AdaptiveNotificationCardProps) {
  const { mode } = useHumanState();
  const isStressMode = mode === 'stress' || mode === 'overload';

  const notifications: NotificationItem[] = [
    {
      id: '1',
      title: 'Meeting Reminder',
      message: 'Team sync in 30 minutes',
      type: 'prioritized',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
    },
    {
      id: '2',
      title: 'Email Update',
      message: 'New message from project lead',
      type: 'filtered',
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
    },
    {
      id: '3',
      title: 'Social Notification',
      message: '3 new mentions',
      type: 'suppressed',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
      id: '4',
      title: 'System Alert',
      message: 'Update available',
      type: 'filtered',
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
    },
  ];

  const getTypeIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'filtered':
        return <Filter className="w-4 h-4 text-glow-cyan" />;
      case 'suppressed':
        return <BellOff className="w-4 h-4 text-glow-violet" />;
      case 'prioritized':
        return <Bell className="w-4 h-4 text-glow-blue" />;
      case 'delivered':
        return <Clock className="w-4 h-4 text-primary" />;
    }
  };

  const getTypeLabel = (type: NotificationItem['type']) => {
    switch (type) {
      case 'filtered':
        return 'Filtered';
      case 'suppressed':
        return 'Suppressed';
      case 'prioritized':
        return 'Prioritized';
      case 'delivered':
        return 'Delivered';
    }
  };

  const getTypeColor = (type: NotificationItem['type']) => {
    switch (type) {
      case 'filtered':
        return 'bg-glow-cyan/10 border-glow-cyan/30';
      case 'suppressed':
        return 'bg-glow-violet/10 border-glow-violet/30';
      case 'prioritized':
        return 'bg-glow-blue/10 border-glow-blue/30';
      case 'delivered':
        return 'bg-primary/10 border-primary/30';
    }
  };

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
            Adaptive Notification Center
          </h3>
          
          <motion.div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5"
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Shield className="w-3 h-3 text-glow-cyan" />
            <span className={cn(
              'text-xs text-muted-foreground',
              isStressMode && 'text-[10px]'
            )}>
              AI Active
            </span>
          </motion.div>
        </div>
        
        <div className="space-y-3">
          {notifications.slice(0, isStressMode ? 2 : 4).map((notification, index) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className={cn(
                'p-4 rounded-xl border',
                getTypeColor(notification.type)
              )}
            >
              <div className="flex items-start gap-3">
                {getTypeIcon(notification.type)}
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={cn(
                      'text-sm font-medium text-foreground',
                      isStressMode && 'text-xs'
                    )}>
                      {notification.title}
                    </h4>
                    <span className={cn(
                      'text-[10px] px-2 py-0.5 rounded-full',
                      getTypeColor(notification.type)
                    )}>
                      {getTypeLabel(notification.type)}
                    </span>
                  </div>
                  
                  <p className={cn(
                    'text-xs text-muted-foreground',
                    isStressMode && 'text-[10px]'
                  )}>
                    {notification.message}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {!isStressMode && (
          <div className="mt-4 p-3 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Shield className="w-4 h-4 text-glow-cyan" />
              <span>
                AI decided not to interrupt with 3 notifications during focus period
              </span>
            </div>
          </div>
        )}
      </div>
      
      {!isStressMode && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-glow-cyan/5 to-glow-violet/5"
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
