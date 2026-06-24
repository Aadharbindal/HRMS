"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle, Circle, PlayCircle, FileText, Settings, User, Sparkles } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { motion } from "framer-motion";
import { fetchWithAuth } from '@/lib/auth/authService';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 400, damping: 30 } }
} as const;

export default function OnboardingPage() {
  const { role } = useRole();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/development/onboarding`);
      if (res.ok) setTasks(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [role]);

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  const toggleTask = async (id: number) => {
    // Optimistic update
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      await fetchWithAuth(`${baseUrl}/api/development/onboarding/${id}/toggle`, {
        method: 'PUT'
      });
    } catch (err) {
      console.error(err);
      // Revert optimistic update on failure
      fetchTasks();
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'User': return <User className={`w-4 h-4 text-muted-foreground`} />;
      case 'FileText': return <FileText className={`w-4 h-4 text-muted-foreground`} />;
      case 'PlayCircle': return <PlayCircle className={`w-4 h-4 text-muted-foreground`} />;
      case 'Settings': return <Settings className={`w-4 h-4 text-muted-foreground`} />;
      default: return <FileText className={`w-4 h-4 text-muted-foreground`} />;
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 flex flex-col gap-8"
    >
      <motion.div variants={itemVariants} className="bg-primary rounded-[2rem] p-7 text-primary-foreground shadow-lg shadow-glass-inner relative overflow-hidden">
        {/* Subtle background element */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

        <div className="relative z-10">
          <p className="text-[10px] font-bold tracking-[0.2em] text-primary-foreground/70 uppercase mb-2">Onboarding</p>
          <h1 className="text-3xl font-extrabold mb-3 tracking-tight" style={{ fontFamily: 'var(--font-serif)' }}>Welcome Aboard.</h1>
          <p className="text-primary-foreground/80 mb-8 text-sm leading-relaxed max-w-[85%]">
            We're excited to have you here. Let's get you set up so you can start making an impact.
          </p>

          <div className="space-y-3">
            <div className="flex justify-between text-xs font-bold tracking-wider uppercase text-primary-foreground/90">
              <span>Progress</span>
              <span className="tabular-nums">{progress}%</span>
            </div>
            <div className="w-full bg-black/30 rounded-full h-1.5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.2 }}
                className="bg-accent h-full rounded-full"
              />
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-5">
        <h2 className="text-lg font-bold text-foreground tracking-tight" style={{ fontFamily: 'var(--font-serif)' }}>Your Action Items</h2>
        <div className="space-y-3">
          {loading ? (
            <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs font-medium">No tasks assigned.</div>
          ) : tasks.map((task) => (
            <motion.div
              key={task.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleTask(task.id)}
              className={`p-5 rounded-3xl border transition-colors cursor-pointer flex items-start space-x-4 shadow-sm shadow-glass-inner
                ${task.completed 
                  ? 'bg-secondary border-transparent' 
                  : 'bg-white border-border/80 hover:border-border'
                }`}
            >
              <div className="shrink-0 mt-0.5">
                {task.completed ? (
                  <CheckCircle className="w-6 h-6 text-accent" />
                ) : (
                  <Circle className="w-6 h-6 text-muted-foreground/30" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <div className={task.completed ? "opacity-50 text-accent" : ""}>
                    {getIcon(task.iconName)}
                  </div>
                  <h3 className={`text-sm font-bold tracking-tight ${task.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                    {task.title}
                  </h3>
                </div>
                <p className={`text-xs mt-1.5 leading-relaxed ${task.completed ? 'text-muted-foreground/70' : 'text-muted-foreground'}`}>
                  {task.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {progress === 100 && tasks.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="p-5 bg-accent/10 text-accent-foreground rounded-3xl border border-accent/20 flex items-center justify-center space-x-3 shadow-glass-inner"
        >
          <Sparkles className="w-5 h-5 text-accent" />
          <span className="font-bold text-sm tracking-tight text-foreground">You've completed all tasks!</span>
        </motion.div>
      )}
    </motion.div>
  );
}
