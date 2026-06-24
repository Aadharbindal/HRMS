'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Heart, MessageCircle, Share2, Award, Zap, Users, Target, ThumbsUp, Star } from 'lucide-react';
import { useRole } from '@/context/RoleContext';
import { fetchWithAuth } from '@/lib/auth/authService';

interface Recognition {
  id: number;
  fromEmployeeName: string;
  toEmployeeName: string;
  category: string;
  message: string;
  createdAt: string;
  likes: number;
  comments: number;
  liked: boolean;
}

export default function RecognitionPage() {
  const { role } = useRole();
  const [filter, setFilter] = useState('all');
  const [recognitions, setRecognitions] = useState<Recognition[]>([]);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<{id: number, firstName: string, lastName: string}[]>([]);

  // Form
  const [isGiveModalOpen, setIsGiveModalOpen] = useState(false);
  const [toEmployeeId, setToEmployeeId] = useState('');
  const [category, setCategory] = useState('excellence');
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      
      const res = await fetchWithAuth(`${baseUrl}/api/recognition`);
      if (res.ok) setRecognitions(await res.json());

      const empRes = await fetchWithAuth(`${baseUrl}/api/employee`);
      if (empRes.ok) setEmployees(await empRes.json());

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [role]);

  const handleGiveKudos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toEmployeeId || !message) return;

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/recognition`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toEmployeeId: parseInt(toEmployeeId),
          category,
          message
        })
      });

      if (res.ok) {
        setIsGiveModalOpen(false);
        setToEmployeeId(''); setCategory('excellence'); setMessage('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async (id: number) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/recognition/${id}/like`, { method: 'PUT' });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'excellence': return <Award className="h-4 w-4 text-amber-500" />;
      case 'team-player': return <Users className="h-4 w-4 text-blue-500" />;
      case 'innovation': return <Zap className="h-4 w-4 text-purple-500" />;
      case 'customer-focus': return <Target className="h-4 w-4 text-rose-500" />;
      case 'leadership': return <Star className="h-4 w-4 text-indigo-500" />;
      default: return <ThumbsUp className="h-4 w-4 text-slate-500" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'excellence': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'team-player': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'innovation': return 'bg-purple-50 text-purple-700 border-purple-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 max-w-[430px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kudos Board</h1>
          <p className="text-sm text-muted-foreground">Celebrate team achievements.</p>
        </div>

        <Dialog open={isGiveModalOpen} onOpenChange={setIsGiveModalOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-rose-500 hover:bg-rose-600 shadow-md">Give Kudos</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8">
            <DialogHeader className="mb-2">
              <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                <Award className="h-5 w-5 text-rose-500" />
                Give Kudos
              </DialogTitle>
              <DialogDescription className="text-slate-500 text-sm">
                Recognize a teammate for their hard work.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleGiveKudos} className="flex flex-col gap-5 mt-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Teammate</label>
                <Select value={toEmployeeId} onValueChange={(val) => setToEmployeeId(val || '')}>
                  <SelectTrigger className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-rose-500/30 focus-visible:border-rose-500 transition-all rounded-xl shadow-sm px-3"><SelectValue placeholder="Select Teammate" /></SelectTrigger>
                  <SelectContent>
                    {employees.map(emp => (
                      <SelectItem key={emp.id} value={emp.id.toString()} className="text-sm">
                        {emp.firstName} {emp.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Category</label>
                <Select value={category} onValueChange={(val) => setCategory(val || 'excellence')}>
                  <SelectTrigger className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-rose-500/30 focus-visible:border-rose-500 transition-all rounded-xl shadow-sm px-3"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excellence" className="text-sm">Excellence</SelectItem>
                    <SelectItem value="team-player" className="text-sm">Team Player</SelectItem>
                    <SelectItem value="innovation" className="text-sm">Innovation</SelectItem>
                    <SelectItem value="leadership" className="text-sm">Leadership</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Message</label>
                <Textarea placeholder="e.g. Thanks for the help!" value={message} onChange={e => setMessage(e.target.value)} required className="text-sm min-h-[100px] bg-white/60 border-slate-200 focus-visible:ring-rose-500/30 focus-visible:border-rose-500 transition-all rounded-xl shadow-sm resize-none" />
              </div>
              
              <div className="flex gap-3 mt-2 w-full">
                <Button type="button" variant="outline" onClick={() => setIsGiveModalOpen(false)} className="flex-1 text-sm font-semibold h-11 rounded-xl shadow-sm transition-all active:scale-[0.98]">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 text-sm font-semibold h-11 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white rounded-xl shadow-md transition-all active:scale-[0.98]">
                  Post Kudos
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <Badge variant={filter === 'all' ? 'default' : 'outline'} className="cursor-pointer whitespace-nowrap" onClick={() => setFilter('all')}>
          All Activity
        </Badge>
        {/* 'received' and 'given' filter omitted for brevity but can be added */}
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading Kudos...</div>
        ) : recognitions.length === 0 ? (
          <div className="p-6 text-center text-slate-400 text-xs font-medium">No kudos yet. Be the first!</div>
        ) : recognitions.map((recognition) => (
          <Card key={recognition.id} className="overflow-hidden border-slate-200 shadow-sm">
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-sm uppercase">
                    {recognition.toEmployeeName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{recognition.toEmployeeName}</p>
                    <p className="text-[10px] text-slate-500">From {recognition.fromEmployeeName}</p>
                  </div>
                </div>
                <Badge variant="outline" className={`flex items-center gap-1 ${getCategoryColor(recognition.category)}`}>
                  {getCategoryIcon(recognition.category)}
                  <span className="capitalize text-[10px]">{recognition.category.replace('-', ' ')}</span>
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-2 space-y-4">
              <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-700 leading-relaxed italic border border-slate-100">
                &quot;{recognition.message}&quot;
              </div>
              
              <div className="flex items-center justify-between pt-2">
                <p className="text-[10px] text-slate-400">
                  {new Date(recognition.createdAt).toLocaleDateString()}
                </p>
                <div className="flex items-center gap-3">
                  <button onClick={() => handleLike(recognition.id)} className={`flex items-center gap-1 text-xs font-medium transition-colors ${recognition.liked ? 'text-rose-500' : 'text-slate-500 hover:text-slate-700'}`}>
                    <Heart className={`h-4 w-4 ${recognition.liked ? 'fill-current' : ''}`} />
                    <span>{recognition.likes}</span>
                  </button>
                  <button className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700 transition-colors">
                    <MessageCircle className="h-4 w-4" />
                    <span>{recognition.comments}</span>
                  </button>
                  <button className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700 transition-colors">
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
