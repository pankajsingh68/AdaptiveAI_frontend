'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHumanState } from '@/contexts/HumanStateContext';
import { Send, Mic, Paperclip, Sparkles, Brain, Activity, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
  stateContext?: string;
  memoryAnchor?: string;
}

interface AIInteractionWorkspaceProps {
  className?: string;
}

export function AIInteractionWorkspace({ className }: AIInteractionWorkspaceProps) {
  const { current, mode } = useHumanState();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'ai',
      content: 'I\'m observing your current state. You seem to be in a calm, focused mindset. How can I help you today?',
      timestamp: new Date(),
      stateContext: 'Adapted for calm state',
      memoryAnchor: 'Initial context established',
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isStressMode = mode === 'stress' || mode === 'overload';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getGlowColor = () => {
    if (mode === 'stress' || mode === 'overload') return 'border-amber-500/30';
    if (mode === 'focus') return 'border-cyan-500/30';
    if (mode === 'fatigue') return 'border-violet-500/30';
    return 'border-white/10';
  };

  const getGlowDotColor = () => {
    if (mode === 'stress' || mode === 'overload') return 'bg-amber-500';
    if (mode === 'focus') return 'bg-cyan-500';
    if (mode === 'fatigue') return 'bg-violet-500';
    return 'bg-white';
  };

  const generateAIResponse = (userInput: string): Message => {
    const responses = [
      {
        content: `Based on your current ${mode} state, I've adapted my response to be more ${mode === 'focus' ? 'concise and direct' : mode === 'stress' ? 'calming and simplified' : 'comprehensive and contextual'}.`,
        stateContext: `Adapted for ${mode} state`,
        memoryAnchor: 'User interaction pattern logged',
      },
      {
        content: 'I\'ve noted this in your contextual memory. This aligns with your recent patterns of interaction during this time of day.',
        stateContext: 'Memory anchor saved',
        memoryAnchor: 'Temporal context established',
      },
      {
        content: 'Your cognitive load is currently at ' + Math.round(current.cognitiveLoad) + '%. I\'m adjusting the information density accordingly.',
        stateContext: 'Cognitive load adaptation',
        memoryAnchor: 'Biometric context integrated',
      },
    ];

    const selected = responses[Math.floor(Math.random() * responses.length)];
    
    return {
      id: Date.now().toString(),
      role: 'ai',
      content: selected.content,
      timestamp: new Date(),
      stateContext: selected.stateContext,
      memoryAnchor: selected.memoryAnchor,
    };
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    // Simulate AI response after a delay
    setTimeout(() => {
      const aiResponse = generateAIResponse(input);
      setMessages(prev => [...prev, aiResponse]);
    }, 1000);
  };

  const memoryAnchors = [
    'Project context active',
    'Focus mode detected',
    'Recent task patterns',
  ];

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-6 py-4 space-y-6">
        <AnimatePresence mode="popLayout">
          {messages.map((message, index) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className={cn(
                'max-w-3xl',
                message.role === 'user' ? 'ml-auto' : 'mr-auto'
              )}
            >
              {message.role === 'ai' ? (
                <div className={cn(
                  'relative p-6 rounded-2xl backdrop-blur-xl',
                  'bg-white/[0.03] border',
                  getGlowColor(),
                  'shadow-lg'
                )}>
                  {/* Left glow border */}
                  <motion.div
                    className={cn(
                      'absolute left-0 top-4 bottom-4 w-0.5 rounded-full',
                      getGlowDotColor()
                    )}
                    animate={{
                      opacity: [0.5, 1, 0.5],
                      boxShadow: `0 0 10px currentColor`,
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />

                  {/* Animated pulse dot */}
                  <motion.div
                    className={cn(
                      'absolute top-6 left-6 w-1.5 h-1.5 rounded-full',
                      getGlowDotColor()
                    )}
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.5, 1, 0.5],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />

                  {/* Message content */}
                  <div className="pl-6">
                    <p className="text-[15px] leading-[1.8] text-[#e2e8f0] font-normal">
                      {message.content}
                    </p>

                    {/* Metadata row */}
                    <div className="mt-4 flex items-center gap-3 text-[11px] text-[#475569]">
                      {message.stateContext && (
                        <>
                          <span>{message.stateContext}</span>
                          <span>·</span>
                        </>
                      )}
                      {message.memoryAnchor && (
                        <>
                          <span>{message.memoryAnchor}</span>
                          <span>·</span>
                        </>
                      )}
                      <span>
                        {Math.floor((Date.now() - message.timestamp.getTime()) / 1000)}s ago
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative p-4 rounded-2xl backdrop-blur-xl bg-white/[0.02] border border-white/[0.05] max-w-xl">
                  <p className="text-[14px] text-[#94a3b8]">
                    {message.content}
                  </p>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Contextual Memory Timeline Strip */}
      <div className="px-6 py-3">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <span className="text-[11px] text-[#475569] whitespace-nowrap">
            Memory anchors:
          </span>
          {memoryAnchors.map((anchor, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-[11px] text-[#94a3b8] whitespace-nowrap"
            >
              {anchor}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Ambient Status Line */}
      <div className="px-6 py-2">
        <motion.div
          className="flex items-center gap-2 text-[11px] text-[#475569]"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <motion.div
            className={cn('w-1 h-1 rounded-full', getGlowDotColor())}
            animate={{ scale: [1, 1.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span>AI is observing your current state...</span>
        </motion.div>
      </div>

      {/* Input Bar */}
      <div className="px-6 py-4">
        <div className="relative">
          <div className="flex items-center gap-3 p-4 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/[0.08]">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 rounded-lg hover:bg-white/[0.05] transition-colors"
            >
              <Paperclip className="w-5 h-5 text-[#475569]" />
            </motion.button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Share what's on your mind..."
              className="flex-1 bg-transparent outline-none text-[15px] text-[#e2e8f0] placeholder:text-[#475569]"
            />

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 rounded-lg hover:bg-white/[0.05] transition-colors"
            >
              <Mic className="w-5 h-5 text-[#475569]" />
            </motion.button>

            <motion.button
              onClick={handleSend}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={!input.trim()}
              className={cn(
                'p-2 rounded-lg transition-colors',
                input.trim() ? 'bg-cyan-500/20 hover:bg-cyan-500/30' : 'bg-white/[0.05]'
              )}
            >
              <Send className={cn(
                'w-5 h-5',
                input.trim() ? 'text-cyan-500' : 'text-[#475569]'
              )} />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
