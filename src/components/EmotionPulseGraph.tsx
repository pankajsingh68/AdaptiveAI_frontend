'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { cn } from '@/lib/utils';

interface EmotionPulseGraphProps {
  className?: string;
}

export function EmotionPulseGraph({ className }: EmotionPulseGraphProps) {
  const { current, mode, history } = useHumanState();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const isStressMode = mode === 'stress' || mode === 'overload';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    
    // Draw emotion history line
    if (history.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = 'hsl(var(--glow-cyan))';
      ctx.lineWidth = 2;
      
      history.forEach((state, index) => {
        const x = (index / (history.length - 1)) * width;
        const y = height - (state.emotionalBalance / 100) * height;
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      
      ctx.stroke();
      
      // Add glow effect
      ctx.shadowColor = 'hsl(var(--glow-cyan))';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    
    // Draw current emotion pulse
    const pulseX = width;
    const pulseY = height - (current.emotionalBalance / 100) * height;
    
    ctx.beginPath();
    ctx.arc(pulseX - 10, pulseY, 6, 0, Math.PI * 2);
    ctx.fillStyle = 'hsl(var(--glow-violet))';
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(pulseX - 10, pulseY, 12, 0, Math.PI * 2);
    ctx.strokeStyle = 'hsl(var(--glow-violet))';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [current, history]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={cn('glass rounded-2xl p-6 relative overflow-hidden', className)}
    >
      <div className="relative z-10">
        <h3 className={cn(
          'text-sm font-medium text-muted-foreground mb-4',
          isStressMode && 'text-xs mb-2'
        )}>
          Emotional Balance
        </h3>
        
        <div className="relative h-32">
          <canvas
            ref={canvasRef}
            width={300}
            height={128}
            className="w-full h-full"
          />
        </div>
        
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <motion.div
              className="w-2 h-2 rounded-full bg-glow-cyan"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            <span className={cn(
              'text-xs text-muted-foreground',
              isStressMode && 'text-[10px]'
            )}>
              Live
            </span>
          </div>
          
          <span className={cn(
            'text-lg font-bold text-glow-violet',
            isStressMode && 'text-sm'
          )}>
            {Math.round(current.emotionalBalance)}%
          </span>
        </div>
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
