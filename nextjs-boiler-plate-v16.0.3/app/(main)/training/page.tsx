'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../../../components/ui/card';
import { Progress } from '../../../components/ui/progress';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { BookOpen, PlayCircle, FileText, HelpCircle, CheckCircle, Clock } from 'lucide-react';
import { useRole } from '../../../context/RoleContext';
import { motion } from 'framer-motion';
import { fetchWithAuth } from '@/lib/auth/authService';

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

export default function TrainingPage() {
  const { role } = useRole();
  const [trainingModules, setTrainingModules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTraining = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
        const res = await fetchWithAuth(`${baseUrl}/api/development/training`);
        if (res.ok) {
          setTrainingModules(await res.json());
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTraining();
  }, [role]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'video': return <PlayCircle className="h-4 w-4 text-blue-500" />;
      case 'document': return <FileText className="h-4 w-4 text-amber-500" />;
      case 'quiz': return <HelpCircle className="h-4 w-4 text-purple-500" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 flex flex-col gap-8 max-w-[430px] mx-auto"
    >
      <motion.div variants={itemVariants} className="flex flex-col gap-2 mt-4">
        <p className="text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase">Development</p>
        <h1 className="text-3xl font-extrabold text-foreground tracking-tight" style={{ fontFamily: 'var(--font-serif)' }}>
          Training.
        </h1>
        <p className="text-sm text-foreground leading-relaxed mt-2">
          Your learning path and mandatory modules.
        </p>
      </motion.div>

      <div className="space-y-6">
        {loading ? (
          <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading training modules...</div>
        ) : trainingModules.length === 0 ? (
          <div className="p-6 text-center text-slate-400 text-xs font-medium">No training modules assigned.</div>
        ) : trainingModules.map((module) => (
          <motion.div variants={itemVariants} key={module.id}>
            <div className={`relative overflow-hidden rounded-[2rem] border shadow-md shadow-glass-inner ${module.mandatory ? 'border-rose-500/30 bg-rose-50/10' : 'border-border/60 bg-secondary/50'}`}>
              
              {/* Mandatory indicator bar */}
              {module.mandatory && (
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-rose-500 rounded-l-[2rem]" />
              )}

              <div className="p-6 pb-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1.5 pr-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold leading-tight tracking-tight text-foreground">{module.title}</h3>
                      {module.mandatory && (
                        <Badge variant="destructive" className="text-[9px] px-1.5 py-0 h-4 uppercase tracking-widest bg-rose-500 hover:bg-rose-600 border-none shadow-sm shadow-rose-200">Required</Badge>
                      )}
                    </div>
                    <p className="text-xs font-medium text-muted-foreground capitalize tracking-wide">{module.category.replace('-', ' ')}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-foreground flex items-center gap-1 justify-end">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      {module.durationMinutes}m
                    </p>
                    <p className="text-[9px] font-medium text-muted-foreground mt-1 uppercase tracking-wider">Due {new Date(module.dueDate).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              <div className="px-6 space-y-5">
                <p className="text-sm text-foreground leading-relaxed">{module.description}</p>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground">Course Progress</span>
                    <span className="font-bold tracking-tight">{module.progress}%</span>
                  </div>
                  <Progress value={module.progress} className="h-1.5 bg-border" indicatorClassName={module.progress === 100 ? 'bg-green-500' : 'bg-primary'} />
                </div>

                <div className="space-y-2 border-t border-dashed border-border/60 pt-4">
                  {module.contents.map((content: any) => (
                    <div key={content.id} className="flex items-center justify-between p-3 bg-background/50 backdrop-blur-md rounded-2xl border border-border/40 shadow-sm transition-colors hover:bg-background/80">
                      <div className="flex items-center gap-3">
                        {getIcon(content.type)}
                        <span className={`text-xs font-semibold ${content.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                          {content.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-medium text-muted-foreground">{content.durationMinutes}m</span>
                        {content.completed ? (
                          <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                        ) : (
                          <div className="h-4 w-4 rounded-full border-2 border-muted shrink-0" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 pt-5">
                <Button 
                  className={cn(
                    "w-full rounded-full h-12 text-sm font-bold shadow-sm transition-all duration-300",
                    module.progress === 100 
                      ? 'bg-transparent border-border/60 text-foreground hover:bg-secondary/80 backdrop-blur-md shadow-soft' 
                      : 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-glass-inner hover:shadow-lg'
                  )}
                  variant={module.progress === 100 ? 'outline' : 'default'} 
                >
                  {module.progress === 100 ? 'Review Course' : module.progress > 0 ? 'Continue' : 'Start Course'}
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// Utility to merge class names if cn is not imported at top
function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

