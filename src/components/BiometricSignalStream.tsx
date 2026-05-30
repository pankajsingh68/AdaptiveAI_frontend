'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { Activity, Heart, Waves } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BiometricSignalStreamProps {
  className?: string;
}

export function BiometricSignalStream({ className }: BiometricSignalStreamProps) {
  const { mode, current } = useHumanState();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [heartRate, setHeartRate] = useState(72);
  const [hrv, setHrv] = useState(45);
  const isStressMode = mode === 'stress' || mode === 'overload';

  useEffect(() => {
    const interval = setInterval(() => {
      setHeartRate(prev => Math.max(60, Math.min(100, prev + (Math.random() - 0.5) * 5)));
      setHrv(prev => Math.max(30, Math.min(60, prev + (Math.random() - 0.5) * 3)));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const width = canvas.width;
    const height = canvas.height;
    let offset = 0;
    
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      
      // Draw ECG-like wave
      ctx.beginPath();
      ctx.strokeStyle = 'hsl(var(--glow-cyan))';
      ctx.lineWidth = 2;
      
      for (let x = 0; x < width; x++) {
        const y = height / 2 + 
          Math.sin((x + offset) * 0.05) * 20 +
          Math.sin((x + offset) * 0.1) * 10;
        
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      
      ctx.stroke();
      
      // Add glow
      ctx.shadowColor = 'hsl(var(--glow-cyan))';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
      
      offset += 2;
      requestAnimationFrame(draw);
    };
    
    draw();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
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
            Biometric Stream
          </h3>
          
          <motion.div
            className="flex items-center gap-2"
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Activity className="w-4 h-4 text-glow-cyan" />
            <span className={cn(
              'text-xs text-muted-foreground',
              isStressMode && 'text-[10px]'
            )}>
              Live
            </span>
          </motion.div>
        </div>
        
        <div className="relative h-24 mb-4">
          <canvas
            ref={canvasRef}
            width={300}
            height={96}
            className="w-full h-full"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-xl bg-white/5">
            <div className="flex items-center gap-2 mb-1">
              <Heart className="w-4 h-4 text-glow-cyan" />
              <span className={cn(
                'text-xs text-muted-foreground',
                isStressMode && 'text-[10px]'
              )}>
                Heart Rate
              </span>
            </div>
            <motion.span
              key={heartRate}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className={cn(
                'text-2xl font-bold text-glow-cyan',
                isStressMode && 'text-xl'
              )}
            >
              {Math.round(heartRate)}
            </motion.span>
            <span className="text-xs text-muted-foreground ml-1">BPM</span>
          </div>
          
          <div className="p-3 rounded-xl bg-white/5">
            <div className="flex items-center gap-2 mb-1">
              <Waves className="w-4 h-4 text-glow-violet" />
              <span className={cn(
                'text-xs text-muted-foreground',
                isStressMode && 'text-[10px]'
              )}>
                HRV
              </span>
            </div>
            <motion.span
              key={hrv}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className={cn(
                'text-2xl font-bold text-glow-violet',
                isStressMode && 'text-xl'
              )}
            >
              {Math.round(hrv)}
            </motion.span>
            <span className="text-xs text-muted-foreground ml-1">ms</span>
          </div>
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
