'use client';

import { useState, useEffect } from 'react';
import { useRole } from '@/context/RoleContext';
import { fetchWithAuth } from '@/lib/auth/authService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Target, Trophy, MessageSquare, Plus } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface Goal {
  id: number;
  employeeId: number;
  title: string;
  description: string;
  progress: number;
  dueDate: string;
  status: string;
}

interface Feedback {
  id: number;
  reviewerName: string;
  content: string;
  rating: number;
  date: string;
}

export default function PerformancePage() {
  const { role } = useRole();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);

  // New Goal State
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDesc, setGoalDesc] = useState('');
  const [goalDate, setGoalDate] = useState('');

  // New Feedback State
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [feedbackEmpId, setFeedbackEmpId] = useState('');
  const [feedbackContent, setFeedbackContent] = useState('');
  const [feedbackRating, setFeedbackRating] = useState('5');

  const fetchData = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      
      const goalsRes = await fetchWithAuth(`${baseUrl}/api/performance/goals`);
      if (goalsRes.ok) {
        setGoals(await goalsRes.json());
      }

      const feedbackRes = await fetchWithAuth(`${baseUrl}/api/performance/feedbacks`);
      if (feedbackRes.ok) {
        setFeedbacks(await feedbackRes.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/performance/goals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: goalTitle,
          description: goalDesc,
          dueDate: new Date(goalDate).toISOString()
        })
      });

      if (res.ok) {
        setIsGoalModalOpen(false);
        setGoalTitle('');
        setGoalDesc('');
        setGoalDate('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProgress = async (id: number, currentProgress: number) => {
    const newProgress = Math.min(100, currentProgress + 10);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/performance/goals/${id}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProgress)
      });

      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/performance/feedbacks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: Number(feedbackEmpId),
          content: feedbackContent,
          rating: Number(feedbackRating)
        })
      });

      if (res.ok) {
        setIsFeedbackModalOpen(false);
        alert("Feedback submitted.");
        fetchData(); // Fetch again (if they submitted for themselves it will show)
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Performance</h1>
          <p className="text-slate-500 text-sm">Track your goals and reviews.</p>
        </div>
        
        <div className="flex gap-2">
          {(role === 'admin' || role === 'manager') && (
            <Dialog open={isFeedbackModalOpen} onOpenChange={setIsFeedbackModalOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="text-xs h-8 rounded-lg">
                  <MessageSquare className="h-4 w-4 mr-1" /> Add Feedback
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8">
                <DialogHeader className="mb-2">
                  <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-indigo-600" />
                    Submit Review
                  </DialogTitle>
                  <DialogDescription className="text-slate-500 text-sm">
                    Provide constructive feedback and a rating for your peer.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmitFeedback} className="flex flex-col gap-5 mt-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Employee ID</label>
                    <Input placeholder="e.g. 104" type="number" value={feedbackEmpId} onChange={e => setFeedbackEmpId(e.target.value)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Rating (1-5)</label>
                    <Input placeholder="5" type="number" min="1" max="5" value={feedbackRating} onChange={e => setFeedbackRating(e.target.value)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Review Comments</label>
                    <Textarea placeholder="Share your detailed feedback here..." value={feedbackContent} onChange={e => setFeedbackContent(e.target.value)} required className="text-sm min-h-[100px] bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm resize-none" />
                  </div>
                  <Button type="submit" className="w-full text-sm font-semibold h-11 mt-2 bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-white rounded-xl shadow-md transition-all active:scale-[0.98]">
                    Submit Feedback
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}

          <Dialog open={isGoalModalOpen} onOpenChange={setIsGoalModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold gap-1.5 h-9 px-4 rounded-xl shadow-sm transition-all active:scale-95">
                <Plus className="h-4 w-4" /> New Goal
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8">
              <DialogHeader className="mb-2">
                <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                  <Target className="h-5 w-5 text-indigo-600" />
                  Create New Goal
                </DialogTitle>
                <DialogDescription className="text-slate-500 text-sm">
                  Set a clear, measurable goal and track your progress over time.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateGoal} className="flex flex-col gap-5 mt-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Goal Title</label>
                  <Input placeholder="e.g. Complete Q3 Deliverables" value={goalTitle} onChange={e => setGoalTitle(e.target.value)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Description</label>
                  <Textarea placeholder="What exactly do you want to achieve?" value={goalDesc} onChange={e => setGoalDesc(e.target.value)} required className="text-sm min-h-[100px] bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm resize-none" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Target Date</label>
                  <Input type="date" value={goalDate} onChange={e => setGoalDate(e.target.value)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm px-3" />
                </div>
                <Button type="submit" className="w-full text-sm font-semibold h-11 mt-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl shadow-md transition-all active:scale-[0.98]">
                  Create Goal
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <Card className="shadow-sm border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500" />
          <CardContent className="p-3.5 flex flex-col gap-1.5 pl-5">
            <div className="flex justify-between items-center">
              <p className="text-xs text-slate-500 font-semibold">Active Goals</p>
              <Target className="h-4 w-4 text-slate-400" />
            </div>
            <p className="text-xl font-bold text-slate-800 tracking-tight">
              {goals.filter(g => g.status !== 'Completed').length}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
          <CardContent className="p-3.5 flex flex-col gap-1.5 pl-5">
            <div className="flex justify-between items-center">
              <p className="text-xs text-slate-500 font-semibold">Achievements</p>
              <Trophy className="h-4 w-4 text-slate-400" />
            </div>
            <p className="text-xl font-bold text-slate-800 tracking-tight">
              {goals.filter(g => g.status === 'Completed').length}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="goals" className="w-full">
        <TabsList className="w-full bg-slate-100/50 p-1 rounded-xl grid grid-cols-2">
          <TabsTrigger value="goals" className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">
            My Goals
          </TabsTrigger>
          <TabsTrigger value="reviews" className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Feedback
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="goals" className="mt-4 flex flex-col gap-3">
          {loading ? (
             <div className="p-6 text-center text-slate-400 text-xs">Loading goals...</div>
          ) : goals.length === 0 ? (
             <div className="p-6 text-center text-slate-400 text-xs">No active goals found.</div>
          ) : (
            goals.map((goal) => (
              <Card key={goal.id} className="shadow-sm border-slate-100">
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-1">
                      <h3 className="font-bold text-slate-800 text-sm">{goal.title}</h3>
                      <p className="text-xs text-slate-500">{goal.description}</p>
                    </div>
                    <Badge variant={goal.status === 'Completed' ? 'default' : 'secondary'} className={goal.status === 'Completed' ? 'bg-emerald-500 hover:bg-emerald-600 text-[10px]' : 'text-[10px]'}>
                      {goal.status}
                    </Badge>
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] font-semibold">
                      <span className="text-indigo-600">Progress</span>
                      <span className="text-slate-600">{goal.progress}%</span>
                    </div>
                    <Progress value={goal.progress} className="h-2" />
                  </div>
                  
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-[10px] text-slate-400 font-medium bg-slate-50 px-2 py-1 rounded">
                      Due: {new Date(goal.dueDate).toLocaleDateString()}
                    </span>
                    {goal.progress < 100 && (
                      <Button onClick={() => handleUpdateProgress(goal.id, goal.progress)} variant="ghost" size="sm" className="text-xs h-7 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50">
                        Update Progress +10%
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
        
        <TabsContent value="reviews" className="mt-4 flex flex-col gap-3">
           {loading ? (
             <div className="p-6 text-center text-slate-400 text-xs">Loading reviews...</div>
          ) : feedbacks.length === 0 ? (
             <div className="p-6 text-center text-slate-400 text-xs">No reviews found.</div>
          ) : (
            feedbacks.map((fb) => (
              <Card key={fb.id} className="shadow-sm border-slate-100">
                <CardContent className="p-4 flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-[10px] font-bold">
                        {fb.reviewerName.charAt(0)}
                      </div>
                      <span className="text-xs font-bold text-slate-800">{fb.reviewerName}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {new Date(fb.date).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 italic">
                    "{fb.content}"
                  </p>
                  
                  <div className="flex items-center gap-1 mt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg key={star} className={`w-3 h-3 ${star <= fb.rating ? 'text-amber-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
