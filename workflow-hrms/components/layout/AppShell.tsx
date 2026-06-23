'use client';
import { ReactNode } from 'react';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { RoleProvider } from '@/context/RoleContext';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <RoleProvider>
      <div className="mx-auto flex min-h-screen max-w-[430px] flex-col bg-slate-50 shadow-xl overflow-hidden relative border-x border-slate-200">
        <Header />
        <main className="flex-1 overflow-y-auto pb-16 bg-slate-50/50">
          {children}
        </main>
        <BottomNav />
      </div>
    </RoleProvider>
  );
}
