'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { AIInteractionWorkspace } from '@/components/AIInteractionWorkspace';
import { CompactSidebar } from '@/components/CompactSidebar';
import { NavigationRail } from '@/components/NavigationRail';
import { useHumanState } from '@/contexts/HumanStateContext';

export default function InteractionPage() {
  const { mode } = useHumanState();

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Deep space gradient background */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#0a0a0f] via-[#0d1117] to-[#0a0f1e]" />
      
      {/* Subtle radial glow behind chat area */}
      <div className="fixed top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      
      {/* Navigation Rail */}
      <NavigationRail />

      {/* Main Content Area */}
      <div className="relative z-10 flex h-screen pl-14">
        {/* Left Zone - AI Interaction Hero (65%) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex-1 flex flex-col"
        >
          <AIInteractionWorkspace />
        </motion.div>

        {/* Right Zone - Ambient State Sidebar (35%) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-[35%] min-w-[320px] max-w-[400px] p-6 flex flex-col"
          style={{ opacity: mode === 'stress' || mode === 'overload' ? 0.7 : 1 }}
        >
          <CompactSidebar />
        </motion.div>
      </div>
    </div>
  );
}
