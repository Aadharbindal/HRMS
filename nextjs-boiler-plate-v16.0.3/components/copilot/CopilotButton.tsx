"use client";

import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { CopilotChat } from './CopilotChat';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

export function CopilotButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={() => setIsOpen(true)} 
        className="h-8 w-8 text-muted-foreground hover:text-accent transition-colors relative group"
      >
        <Sparkles className="h-5 w-5 group-hover:scale-110 transition-transform" />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <div className="absolute inset-x-0 top-0 h-[100vh] z-[100] flex items-center justify-center pointer-events-none p-4">
            {/* Backdrop restricted to the app shell */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/20 backdrop-blur-xs pointer-events-auto cursor-pointer"
            />
            {/* Copilot Card Panel */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="relative w-full max-w-[398px] h-[72vh] bg-background border border-border/40 shadow-2xl rounded-[2.2rem] overflow-hidden flex flex-col pointer-events-auto z-10"
            >
              <div className="p-5 border-b border-border/20 bg-background/80 backdrop-blur-xl flex justify-between items-center shrink-0">
                <h3 className="flex items-center gap-2 text-base font-bold text-foreground" style={{ fontFamily: 'var(--font-serif)' }}>
                  <Sparkles className="h-4.5 w-4.5 text-accent" />
                  HR Copilot
                </h3>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setIsOpen(false)}
                  className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex-1 overflow-hidden bg-background">
                <CopilotChat />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
