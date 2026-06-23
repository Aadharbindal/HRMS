'use client';
import { useRole } from '@/context/RoleContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Calendar, CheckCircle, ArrowUpRight, Plus, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 400, damping: 30 } }
};

export default function Home() {
  const { role } = useRole();

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 flex flex-col gap-8"
    >
      <motion.div variants={itemVariants} className="flex flex-col gap-6 mt-4">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase mb-2">Today • 8:42 AM</p>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight" style={{ fontFamily: 'var(--font-serif)' }}>
            Morning, {role.charAt(0).toUpperCase() + role.slice(1)}.
          </h1>
        </div>

        <p className="text-foreground leading-relaxed">
          Quiet start to the day. You have <strong>3 tasks</strong> pending and a team meeting at 11:00 AM. 
          You're currently tracking well against your quarterly goals.
        </p>

        {role === 'employee' && (
          <motion.div variants={itemVariants} className="flex gap-3 items-center">
            <Link href="/attendance">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6 py-6 text-sm font-medium shadow-md shadow-glass-inner hover:shadow-lg transition-all duration-300">
                Clock in for today
              </Button>
            </Link>
            <Button variant="outline" className="rounded-full px-6 py-6 text-sm font-medium border-border/60 bg-transparent hover:bg-secondary/80 backdrop-blur-md transition-all duration-300 shadow-soft">
              Not now
            </Button>
          </motion.div>
        )}
      </motion.div>

      {role === 'employee' && (
        <motion.div 
          variants={itemVariants}
          className="bg-secondary rounded-[2rem] p-7 mt-2 relative overflow-hidden border border-border/60 shadow-md shadow-glass-inner"
        >
          {/* Subtle bar chart aesthetic in background */}
          <div className="absolute right-8 bottom-8 flex items-end gap-2 opacity-60 mix-blend-multiply">
            <motion.div initial={{ height: 0 }} animate={{ height: 24 }} transition={{ delay: 0.3, type: 'spring' }} className="w-5 bg-border rounded-t-sm" />
            <motion.div initial={{ height: 0 }} animate={{ height: 32 }} transition={{ delay: 0.4, type: 'spring' }} className="w-5 bg-border rounded-t-sm" />
            <motion.div initial={{ height: 0 }} animate={{ height: 20 }} transition={{ delay: 0.5, type: 'spring' }} className="w-5 bg-border rounded-t-sm" />
            <motion.div initial={{ height: 0 }} animate={{ height: 48 }} transition={{ delay: 0.6, type: 'spring' }} className="w-5 bg-accent rounded-t-sm shadow-glass-inner" />
          </div>

          <p className="text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase mb-2">
            Leave Balance
          </p>
          <p className="text-4xl font-semibold text-foreground tracking-tight tabular-nums">
            12 Days
          </p>
          <p className="text-sm text-muted-foreground mt-5 max-w-[60%] leading-relaxed">
            You have accrued 2 more days than average for this quarter.
          </p>
        </motion.div>
      )}

      {role === 'manager' && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-border/50 pb-4">
            <div className="flex gap-4 items-center">
              <div className="w-8 h-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-bold">
                T
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground">Team Present</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Today</span>
              </div>
            </div>
            <span className="font-bold text-lg" style={{ fontFamily: 'var(--font-serif)' }}>12 / 15</span>
          </div>

          <div className="flex items-center justify-between border-b border-border/50 pb-4">
            <div className="flex gap-4 items-center">
              <div className="w-8 h-8 rounded-md bg-accent text-accent-foreground flex items-center justify-center font-bold">
                P
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground">Pending Approvals</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Requires Action</span>
              </div>
            </div>
            <span className="font-bold text-lg" style={{ fontFamily: 'var(--font-serif)' }}>3</span>
          </div>
        </div>
      )}

      {(role === 'hr' || role === 'admin') && (
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase mb-1">
              Company Size
            </p>
            <p className="text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--font-serif)' }}>
              142
            </p>
            <p className="text-sm font-bold text-accent mt-2 flex items-center gap-1">
              <ArrowUpRight className="h-4 w-4" />
              +12 this quarter
            </p>
          </div>

          <div className="bg-secondary rounded-3xl p-4 flex items-center justify-between mt-4">
            <span className="text-sm font-medium text-foreground ml-2">5 Open Positions</span>
            <Button size="icon" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 h-10 w-10">
              <Plus className="h-5 w-5" />
            </Button>
          </div>
        </div>
      )}

    </motion.div>
  );
}
