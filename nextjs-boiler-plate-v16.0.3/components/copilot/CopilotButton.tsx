"use client";

import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CopilotChat } from './CopilotChat';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AnimatePresence } from 'framer-motion';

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
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[425px] h-[80vh] flex flex-col p-0 gap-0 rounded-[2rem] overflow-hidden border-border/40 shadow-[0_24px_48px_rgba(0,0,0,0.08),_0_0_0_1px_rgba(0,0,0,0.03)] m-4 shadow-glass-inner z-[100]">
              <DialogHeader className="p-5 border-b border-border/20 bg-background/80 backdrop-blur-xl">
                <DialogTitle className="flex items-center gap-2 text-xl" style={{ fontFamily: 'var(--font-serif)' }}>
                  <Sparkles className="h-5 w-5 text-accent" />
                  HR Copilot
                </DialogTitle>
              </DialogHeader>
              <div className="flex-1 overflow-hidden bg-background">
                <CopilotChat />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
}
