'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { fetchWithAuth } from '@/lib/auth/authService';
import { useRole } from '@/context/RoleContext';
import { CheckCircle2, Circle, Clock, MessageSquare, MapPin, Users, Target, Rocket, Award, Video, Navigation, ShieldCheck, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 400, damping: 30 } }
};

export default function OnboardingPage() {
  const { role } = useRole();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOnboardingData = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
        const res = await fetchWithAuth(`${baseUrl}/api/onboarding`);
        if (res.ok) {
          setData(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch onboarding data", err);
      } finally {
        setLoading(false);
      }
    };
    
    if (role === 'employee') {
      fetchOnboardingData();
    } else {
      setLoading(false);
    }
  }, [role]);

  const toggleTask = async (taskId: number) => {
    // Optimistic update
    const updatedTasks = data.tasks.map((t: any) => t.id === taskId ? { ...t, completed: !t.completed } : t);
    setData({ ...data, tasks: updatedTasks });

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      await fetchWithAuth(`${baseUrl}/api/onboarding/tasks/${taskId}/complete`, { method: 'PUT' });
    } catch (err) {
      console.error("Failed to toggle task", err);
      // Revert if failed
      setData({ ...data, tasks: data.tasks });
    }
  };

  if (role !== 'employee') {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center h-[70vh]">
        <ShieldCheck className="h-12 w-12 text-slate-300 mb-4" />
        <h2 className="text-lg font-semibold text-slate-700">Access Restricted</h2>
        <p className="text-sm text-slate-500 max-w-[250px] mt-2">
          The onboarding dashboard is only visible to new joiners. Use the admin panel to configure onboarding templates.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6 flex flex-col gap-6 animate-pulse">
        <div className="h-12 bg-slate-200/50 rounded-xl w-3/4"></div>
        <div className="h-24 bg-slate-200/50 rounded-2xl w-full mt-4"></div>
        <div className="h-64 bg-slate-200/50 rounded-2xl w-full"></div>
      </div>
    );
  }

  const tasks = data?.tasks || [];
  const completedTasks = tasks.filter((t: any) => t.completed).length;
  const progress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const phases = [...new Set(tasks.map((t: any) => t.phase))] as string[];

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="p-6 flex flex-col gap-6 pb-24">
      {/* Header & Progress */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-primary/10 p-2.5 rounded-2xl">
            <Rocket className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground" style={{ fontFamily: 'var(--font-serif)' }}>Welcome to Onboarding</h1>
            <p className="text-sm text-muted-foreground">Your first 90 days, guided.</p>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-secondary rounded-[2rem] p-6 relative overflow-hidden border border-border/60 shadow-glass-inner">
        <div className="flex justify-between items-end mb-4 relative z-10">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase mb-1">Overall Progress</p>
            <p className="text-4xl font-semibold text-foreground tracking-tight">{progress}%</p>
          </div>
          <p className="text-sm font-medium text-muted-foreground">{completedTasks} of {tasks.length} tasks</p>
        </div>
        <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden relative z-10">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, delay: 0.5, type: 'spring' }}
            className="h-full bg-primary rounded-full relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20" style={{ transform: 'skewX(-20deg) translateX(-100%)', animation: 'shimmer 2s infinite' }} />
          </motion.div>
        </div>
      </motion.div>

      {/* Welcome Messages */}
      {data?.welcomeMessages?.length > 0 && (
        <motion.div variants={itemVariants} className="flex flex-col gap-3">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground ml-1">Messages for you</h2>
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar">
            {data.welcomeMessages.map((msg: any) => (
              <Card key={msg.id} className="min-w-[280px] w-[280px] snap-center shrink-0 bg-gradient-to-br from-card to-secondary/30 border-border/50 shadow-glass">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg dark:bg-indigo-900 dark:text-indigo-300">
                      {msg.senderName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground">{msg.senderName}</p>
                      <p className="text-xs text-muted-foreground">{msg.senderRole}</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">"{msg.message}"</p>
                  {msg.videoUrl && (
                    <Button variant="outline" size="sm" className="mt-4 w-full gap-2 rounded-xl text-xs bg-white/50 dark:bg-black/20 hover:bg-white dark:hover:bg-black border-border/50">
                      <Video className="h-3.5 w-3.5" /> Watch Video
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      )}

      {/* Task Checklist by Phase */}
      <motion.div variants={itemVariants} className="flex flex-col gap-6 mt-2">
        {phases.map((phase) => {
          const phaseTasks = tasks.filter((t: any) => t.phase === phase);
          const isPhaseComplete = phaseTasks.every((t: any) => t.completed);

          return (
            <div key={phase} className="flex flex-col gap-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center justify-between">
                {phase}
                {isPhaseComplete && <span className="text-[10px] bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400 px-2 py-0.5 rounded-full lowercase tracking-normal font-medium flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> completed</span>}
              </h2>
              
              <div className="flex flex-col gap-2.5">
                {phaseTasks.map((task: any) => (
                  <Card key={task.id} className={`border-border/50 shadow-sm transition-all duration-300 ${task.completed ? 'opacity-60 bg-secondary/50' : 'hover:border-primary/50 bg-card'}`}>
                    <CardContent className="p-4 flex items-start gap-4">
                      <button 
                        onClick={() => toggleTask(task.id)}
                        disabled={task.assignee !== 'Employee' && !task.completed}
                        className={`mt-0.5 transition-colors ${task.completed ? 'text-primary' : 'text-slate-300 hover:text-primary'}`}
                      >
                        {task.completed ? <CheckCircle2 className="h-6 w-6" /> : <Circle className="h-6 w-6" />}
                      </button>
                      <div className="flex-1 flex flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`font-semibold text-sm ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                            {task.title}
                          </p>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider shrink-0 ${task.priority === 'High' ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                            {task.priority}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                        {task.title.toLowerCase().includes('document') && !task.completed && (
                          <div className="mt-2.5">
                            <Link href="/documents">
                              <Button size="sm" variant="outline" className="h-7 text-[10px] px-2.5 gap-1.5 border-teal-200 hover:border-teal-300 hover:bg-teal-50/30 text-teal-700 font-semibold rounded-lg">
                                <FileText className="h-3 w-3 animate-pulse" /> Go to Document Vault
                              </Button>
                            </Link>
                          </div>
                        )}
                        <div className="flex items-center gap-3 mt-3">
                          <span className="text-[10px] font-medium text-slate-500 flex items-center gap-1.5 bg-secondary px-2 py-0.5 rounded-md">
                            <Users className="h-3 w-3" /> {task.assignee}
                          </span>
                          {task.dueDate && !task.completed && (
                            <span className="text-[10px] font-medium text-amber-600 flex items-center gap-1.5 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-md">
                              <Clock className="h-3 w-3" /> Due {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* Relocation & Team Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {data?.relocationSupport && (
          <Card className="bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-950/40 dark:to-card border-indigo-100 dark:border-indigo-900/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-indigo-900 dark:text-indigo-300">
                <Navigation className="h-4 w-4" /> Relocation Support
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 flex flex-col gap-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Visa</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-black/20 px-2 py-1 rounded shadow-sm border border-slate-100 dark:border-slate-800">{data.relocationSupport.visaStatus}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Accommodation</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-black/20 px-2 py-1 rounded shadow-sm border border-slate-100 dark:border-slate-800">{data.relocationSupport.accommodationStatus}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Travel</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-black/20 px-2 py-1 rounded shadow-sm border border-slate-100 dark:border-slate-800">{data.relocationSupport.travelStatus}</span>
              </div>
              {data.relocationSupport.localBuddyName && (
                <div className="mt-2 pt-3 border-t border-indigo-100 dark:border-indigo-900/50">
                  <p className="text-[10px] uppercase tracking-wider text-indigo-500 font-bold mb-1">Local Buddy</p>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{data.relocationSupport.localBuddyName}</p>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400">{data.relocationSupport.localBuddyContact}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {data?.teamIntroductions?.length > 0 && (
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" /> Meet the Team
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 space-y-4">
              {data.teamIntroductions.map((member: any) => (
                <div key={member.id} className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 font-bold text-sm shrink-0 shadow-sm border border-border/50">
                    {member.teamMemberName.split(' ').map((n: string) => n[0]).join('')}
                  </div>
                  <div className="flex flex-col">
                    <p className="text-sm font-semibold text-foreground">{member.teamMemberName}</p>
                    <p className="text-[10px] font-bold text-primary uppercase tracking-wider mb-1">{member.teamMemberRole}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2 italic">"{member.funFact}"</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Milestones */}
      {data?.milestones?.length > 0 && (
        <motion.div variants={itemVariants} className="mt-4 bg-secondary rounded-[2rem] p-6 border border-border/60">
          <h2 className="text-sm font-bold flex items-center gap-2 mb-4 text-foreground"><Target className="h-4 w-4 text-primary" /> Upcoming Milestones</h2>
          <div className="flex flex-col gap-4">
            {data.milestones.map((milestone: any, i: number) => (
              <div key={milestone.id} className="flex items-start gap-4 relative">
                {i !== data.milestones.length - 1 && <div className="absolute left-[11px] top-6 bottom-[-20px] w-px bg-border"></div>}
                <div className="w-6 h-6 rounded-full bg-white dark:bg-black border-2 border-primary flex items-center justify-center shrink-0 z-10 shadow-sm">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                </div>
                <div className="flex flex-col bg-card w-full p-4 rounded-xl shadow-sm border border-border/50">
                  <p className="font-semibold text-sm text-foreground">{milestone.title}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium mt-1 mb-2">
                    {new Date(milestone.scheduledDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{milestone.description}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {progress === 100 && (
        <motion.div variants={itemVariants} className="flex justify-center mt-6">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8 py-6 text-sm font-medium shadow-glass hover:shadow-lg transition-all duration-300 w-full md:w-auto">
            Complete Onboarding & Enter Dashboard
          </Button>
        </motion.div>
      )}

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes shimmer {
          100% { transform: skewX(-20deg) translateX(200%); }
        }
      `}</style>
    </motion.div>
  );
}
