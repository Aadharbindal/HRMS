'use client';
import { useState, useEffect } from 'react';
import { useRole } from '@/context/RoleContext';
import { fetchWithAuth } from '@/lib/auth/authService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, ArrowUpRight, Plus, DollarSign, Megaphone, UserPlus, Target, Award } from 'lucide-react';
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
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 400, damping: 30 } }
} as const;

export default function Home() {
  const { role } = useRole();
  const [showClockIn, setShowClockIn] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
        const res = await fetchWithAuth(`${baseUrl}/api/dashboard`);
        if (res.ok) {
          setDashboardData(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 flex flex-col gap-8"
    >
      <motion.div variants={itemVariants} className="flex flex-col gap-6 mt-4">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase mb-2">Today • {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight" style={{ fontFamily: 'var(--font-serif)' }}>
            Morning, {role.charAt(0).toUpperCase() + role.slice(1)}.
          </h1>
        </div>

        {loading ? (
          <div className="h-8 bg-slate-100 rounded animate-pulse w-3/4"></div>
        ) : (
          <p className="text-foreground leading-relaxed">
            Quiet start to the day. You have <strong>{dashboardData?.pendingTasks ?? 0} tasks</strong> pending and a team meeting at 11:00 AM. 
            You're currently tracking well against your quarterly goals.
          </p>
        )}

        {role === 'employee' && showClockIn && (
          <motion.div variants={itemVariants} className="flex gap-3 items-center">
            <Link href="/attendance">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6 py-6 text-sm font-medium shadow-md shadow-glass-inner hover:shadow-lg transition-all duration-300">
                Clock in for today
              </Button>
            </Link>
            <Button 
              onClick={() => setShowClockIn(false)}
              variant="outline" 
              className="rounded-full px-6 py-6 text-sm font-medium border-border/60 bg-transparent hover:bg-secondary/80 backdrop-blur-md transition-all duration-300 shadow-soft"
            >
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
          {loading ? (
             <div className="h-10 bg-slate-200/50 rounded animate-pulse w-24"></div>
          ) : (
            <p className="text-4xl font-semibold text-foreground tracking-tight tabular-nums">
              {dashboardData?.leaveBalanceDays ?? 0} Days
            </p>
          )}
          <p className="text-sm text-muted-foreground mt-5 max-w-[60%] leading-relaxed">
            You have accrued 2 more days than average for this quarter.
          </p>
        </motion.div>
      )}

      {role === 'manager' && (
        <div className="flex flex-col gap-6">
          <Link href="/team" className="flex items-center justify-between border-b border-border/50 pb-4 hover:opacity-80 transition-opacity">
            <div className="flex gap-4 items-center">
              <div className="w-8 h-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-bold">
                T
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground">Team Present</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Today</span>
              </div>
            </div>
            {loading ? (
              <div className="h-6 w-16 bg-slate-100 rounded animate-pulse"></div>
            ) : (
              <span className="font-bold text-lg flex items-center gap-1.5 text-foreground" style={{ fontFamily: 'var(--font-serif)' }}>
                {dashboardData?.teamPresent ?? 0} / {dashboardData?.teamTotal ?? 0} <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </span>
            )}
          </Link>

          <Link href="/leave" className="flex items-center justify-between border-b border-border/50 pb-4 hover:opacity-80 transition-opacity">
            <div className="flex gap-4 items-center">
              <div className="w-8 h-8 rounded-md bg-accent text-accent-foreground flex items-center justify-center font-bold">
                P
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground">Pending Approvals</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Requires Action</span>
              </div>
            </div>
            {loading ? (
              <div className="h-6 w-8 bg-slate-100 rounded animate-pulse"></div>
            ) : (
              <span className="font-bold text-lg flex items-center gap-1.5 text-foreground" style={{ fontFamily: 'var(--font-serif)' }}>
                {dashboardData?.pendingApprovals ?? 0} <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </span>
            )}
          </Link>
        </div>
      )}

      {(role === 'hr' || role === 'admin') && (
        <div className="flex flex-col gap-6">
          <Link href="/team" className="hover:opacity-80 transition-opacity flex flex-col w-fit">
            <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase mb-1">
              Company Size
            </p>
            {loading ? (
              <div className="h-10 w-24 bg-slate-100 rounded animate-pulse mt-1 mb-2"></div>
            ) : (
              <p className="text-4xl font-bold text-foreground flex items-baseline gap-1.5" style={{ fontFamily: 'var(--font-serif)' }}>
                {dashboardData?.companySize ?? 0} <span className="text-[10px] font-sans font-medium text-muted-foreground">(View Roster)</span>
              </p>
            )}
            <p className="text-sm font-bold text-accent mt-2 flex items-center gap-1">
              <ArrowUpRight className="h-4 w-4" />
              +12 this quarter
            </p>
          </Link>

          <div className="bg-secondary rounded-3xl p-4 flex items-center justify-between mt-4">
            {loading ? (
              <div className="h-5 w-32 bg-slate-200/50 rounded animate-pulse ml-2"></div>
            ) : (
              <span className="text-sm font-medium text-foreground ml-2">{dashboardData?.openPositions ?? 0} Open Positions</span>
            )}
            <Link href="/recruitment">
              <Button size="icon" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 h-10 w-10">
                <Plus className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Quick Actions Grid */}
      <motion.div variants={itemVariants} className="flex flex-col gap-3 mt-2">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3.5">
          {role === 'employee' && (
            <>
              <Link href="/leave?apply=true">
                <Card className="hover:bg-secondary/50 cursor-pointer transition-all duration-300 border-border/50 hover:border-border/80">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold dark:bg-teal-950 dark:text-teal-400">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-foreground">Apply Leave</span>
                      <span className="text-[10px] text-muted-foreground mt-0.5">Request time off</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/expenses?claim=true">
                <Card className="hover:bg-secondary/50 cursor-pointer transition-all duration-300 border-border/50 hover:border-border/80">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold dark:bg-indigo-950 dark:text-indigo-400">
                      <DollarSign className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-foreground">File Expense</span>
                      <span className="text-[10px] text-muted-foreground mt-0.5">Submit receipt</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/contributions" className="col-span-2">
                <Card className="hover:bg-secondary/50 cursor-pointer transition-all duration-300 border-border/50 hover:border-border/80">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold dark:bg-amber-950 dark:text-amber-400">
                      <Award className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-foreground">Log Value Contribution</span>
                      <span className="text-[10px] text-muted-foreground mt-0.5">Add to leaderboard points</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </>
          )}

          {role === 'manager' && (
            <>
              <Link href="/leave">
                <Card className="hover:bg-secondary/50 cursor-pointer transition-all duration-300 border-border/50 hover:border-border/80">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold dark:bg-teal-950 dark:text-teal-400">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-foreground">Review Leaves</span>
                      <span className="text-[10px] text-muted-foreground mt-0.5">Approve claims</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/performance">
                <Card className="hover:bg-secondary/50 cursor-pointer transition-all duration-300 border-border/50 hover:border-border/80">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold dark:bg-indigo-950 dark:text-indigo-400">
                      <Target className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-foreground">Set Goals</span>
                      <span className="text-[10px] text-muted-foreground mt-0.5">Manage objectives</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </>
          )}

          {(role === 'hr' || role === 'admin') && (
            <>
              <Link href="/recruitment?postJob=true">
                <Card className="hover:bg-secondary/50 cursor-pointer transition-all duration-300 border-border/50 hover:border-border/80">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold dark:bg-rose-950 dark:text-rose-400">
                      <Plus className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-foreground">Post Job</span>
                      <span className="text-[10px] text-muted-foreground mt-0.5">Create open role</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/recruitment?addCandidate=true">
                <Card className="hover:bg-secondary/50 cursor-pointer transition-all duration-300 border-border/50 hover:border-border/80">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold dark:bg-slate-800 dark:text-slate-300">
                      <UserPlus className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-foreground">Add Candidate</span>
                      <span className="text-[10px] text-muted-foreground mt-0.5">Register applicant</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/announcements" className="col-span-2">
                <Card className="hover:bg-secondary/50 cursor-pointer transition-all duration-300 border-border/50 hover:border-border/80">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold dark:bg-amber-950 dark:text-amber-400">
                      <Megaphone className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-foreground">Broadcast Announcement</span>
                      <span className="text-[10px] text-muted-foreground mt-0.5">Publish policy updates</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </>
          )}
        </div>
      </motion.div>

    </motion.div>
  );
}
