'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Home, MessageSquare, Brain, Bell, Watch } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <Home className="w-5 h-5" />, href: '/' },
  { id: 'workspace', label: 'Workspace', icon: <MessageSquare className="w-5 h-5" />, href: '/interaction' },
  { id: 'intelligence', label: 'Intelligence', icon: <Brain className="w-5 h-5" />, href: '/intelligence' },
  { id: 'notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" />, href: '/notifications' },
  { id: 'wearable', label: 'Wearable', icon: <Watch className="w-5 h-5" />, href: '/wearable' },
];

export function NavigationRail() {
  const pathname = usePathname();

  return (
    <motion.div
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed left-0 top-0 bottom-0 w-14 glass border-r border-white/[0.08] z-50 flex flex-col items-center py-6 gap-2"
    >
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        
        return (
          <Link key={item.id} href={item.href} className="relative group">
            <motion.div
              className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center transition-all',
                isActive ? 'bg-cyan-500/20' : 'hover:bg-white/[0.05]'
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ backgroundColor: 'rgba(255, 255, 255, 0)' }}
              animate={{ backgroundColor: isActive ? 'rgba(6, 182, 212, 0.2)' : 'rgba(255, 255, 255, 0)' }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className={cn(
                  'transition-colors',
                  isActive ? 'text-cyan-500' : 'text-[#475569] group-hover:text-[#94a3b8]'
                )}
              >
                {item.icon}
              </motion.div>
            </motion.div>

            {/* Active glow dot */}
            {isActive && (
              <motion.div
                layoutId="activeNav"
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-cyan-500"
                style={{
                  boxShadow: '0 0 10px currentColor',
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
          </Link>
        );
      })}
    </motion.div>
  );
}
