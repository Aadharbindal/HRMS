'use client';
import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { RoleProvider } from '@/context/RoleContext';
import { ErrorBoundary } from '../ErrorBoundary';

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <RoleProvider>
      <div className="mx-auto flex min-h-screen max-w-[430px] flex-col bg-background text-foreground shadow-[0_0_40px_-15px_rgba(0,0,0,0.1)] overflow-hidden relative border-x border-border/30">
        {/* Soft pale green radial background accent */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#eefcd5]/80 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />
        
        <Header />
        <main className="flex-1 overflow-y-auto pb-24 relative z-10 no-scrollbar">
          <ErrorBoundary>
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
                transition={{ type: 'spring', stiffness: 400, damping: 30, mass: 0.8 }}
                className="h-full"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </ErrorBoundary>
        </main>
        <BottomNav />
      </div>
    </RoleProvider>
  );
}
