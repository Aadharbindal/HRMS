'use client';

import { useState } from 'react';
import { mockContributions, mockAvailableContributions, mockLeaderboard } from '../../../lib/mock-data/contributions';
import { Trophy, Star, CheckCircle, Clock, Plus, Sparkles, ArrowRight } from 'lucide-react';
import { useRole } from '../../../context/RoleContext';
import { motion, AnimatePresence } from 'framer-motion';

const TABS = [
  { id: 'my-contributions', label: 'My Log' },
  { id: 'opportunities', label: 'Board' },
  { id: 'leaderboard', label: 'Ranking' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 400, damping: 30 } }
};

export default function ContributionsPage() {
  const { role } = useRole();
  const [activeTab, setActiveTab] = useState('my-contributions');

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 flex flex-col gap-6"
    >
      <motion.div variants={itemVariants} className="flex items-center justify-between mt-2">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground" style={{ fontFamily: 'var(--font-serif)' }}>Contributions</h1>
          <p className="text-sm text-muted-foreground mt-1">Log value, earn points, get rewarded.</p>
        </div>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="h-12 w-12 rounded-full shadow-md shadow-glass-inner bg-primary text-primary-foreground flex items-center justify-center hover:shadow-lg transition-all"
        >
          <Plus className="h-5 w-5" />
        </motion.button>
      </motion.div>

      {/* Apple-style Segmented Control */}
      <motion.div variants={itemVariants} className="bg-border/40 p-1.5 rounded-full flex relative shadow-inner">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex-1 py-2.5 text-xs font-bold tracking-wider uppercase transition-colors z-10 ${isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/80'}`}
            >
              {isActive && (
                <motion.div
                  layoutId="contributionsTabBubble"
                  className="absolute inset-0 bg-white rounded-full shadow-sm shadow-glass-inner -z-10"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              {tab.label}
            </button>
          );
        })}
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col gap-4"
        >
          {activeTab === 'my-contributions' && (
            <>
              <div className="bg-secondary border border-border/60 rounded-[2rem] p-6 flex items-center justify-between shadow-sm shadow-glass-inner relative overflow-hidden">
                <div className="absolute right-0 top-0 w-32 h-32 bg-accent/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                <div className="relative z-10">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-1">Total Points</p>
                  <p className="text-4xl font-extrabold text-foreground tracking-tight tabular-nums">8,500</p>
                </div>
                <div className="h-14 w-14 rounded-full bg-white shadow-soft flex items-center justify-center relative z-10">
                  <Trophy className="h-6 w-6 text-accent" />
                </div>
              </div>

              <div className="space-y-3 mt-2">
                {mockContributions.map((contribution) => (
                  <motion.div 
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    key={contribution.id} 
                    className="bg-white border border-border/80 rounded-3xl p-5 shadow-sm shadow-glass-inner relative overflow-hidden group cursor-pointer"
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent opacity-80" />
                    <div className="flex justify-between items-start mb-3 pl-2">
                      <div>
                        <h3 className="text-sm font-bold text-foreground tracking-tight mb-1">{contribution.title}</h3>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{contribution.category.replace('-', ' ')}</p>
                      </div>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${contribution.status === 'completed' ? 'bg-secondary text-foreground' : 'bg-muted text-muted-foreground'}`}>
                        {contribution.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed pl-2 mb-4 line-clamp-2">{contribution.description}</p>
                    
                    <div className="flex items-center justify-between pt-3 border-t border-border/50 pl-2">
                      <div className="flex gap-1.5">
                        {contribution.tags.map(tag => (
                          <span key={tag} className="text-[9px] font-medium bg-secondary text-muted-foreground px-2 py-0.5 rounded-full">
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-1 font-bold text-accent text-xs">
                        <Star className="h-3.5 w-3.5 fill-accent" />
                        +{contribution.awardedPoints || contribution.suggestedPoints}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'opportunities' && (
            <>
              <p className="text-sm text-muted-foreground mb-2 px-1">Pick up available tasks to earn extra points and climb the ranks.</p>
              <div className="space-y-3">
                {mockAvailableContributions.map((opp) => (
                  <div key={opp.id} className="bg-white border border-border/80 rounded-3xl p-5 shadow-sm shadow-glass-inner flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                      <h3 className="text-sm font-bold text-foreground tracking-tight">{opp.title}</h3>
                      <span className="text-[10px] font-bold text-primary-foreground bg-primary px-2.5 py-1 rounded-full whitespace-nowrap shadow-glass-inner">
                        +{opp.suggestedPoints} pts
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{opp.description}</p>
                    <button className="w-full bg-secondary hover:bg-border/60 text-foreground text-xs font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                      Claim Opportunity <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'leaderboard' && (
            <div className="space-y-3 mt-2">
              {mockLeaderboard.map((entry, idx) => (
                <div key={entry.employeeId} className={`flex items-center justify-between p-4 rounded-3xl border shadow-sm shadow-glass-inner ${idx === 0 ? 'bg-primary border-primary text-primary-foreground' : 'bg-white border-border/80 text-foreground'}`}>
                  <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm shadow-inner ${idx === 0 ? 'bg-white text-primary' : 'bg-secondary text-muted-foreground'}`}>
                      #{entry.rank}
                    </div>
                    <div>
                      <p className={`text-sm font-bold tracking-tight ${idx === 0 ? 'text-primary-foreground' : 'text-foreground'}`}>{entry.employeeName}</p>
                      <p className={`text-[10px] uppercase tracking-wider mt-0.5 ${idx === 0 ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>{entry.badges.join(' • ')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold tabular-nums ${idx === 0 ? 'text-accent' : 'text-foreground'}`}>{entry.totalPoints.toLocaleString()}</p>
                    <p className={`text-[9px] uppercase tracking-[0.2em] mt-0.5 ${idx === 0 ? 'text-primary-foreground/70' : 'text-muted-foreground/60'}`}>Pts</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
