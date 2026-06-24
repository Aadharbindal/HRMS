'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Megaphone, FileText, Heart, MessageCircle, Eye, CheckCircle2, AlertCircle, Plus } from 'lucide-react';
import { useRole } from '@/context/RoleContext';
import { fetchWithAuth } from '@/lib/auth/authService';

interface Announcement {
  id: number;
  priority: string;
  category: string;
  title: string;
  authorName: string;
  publishedAt: string;
  content: string;
  attachmentUrl?: string;
  views: number;
  likes: number;
  comments: number;
  acknowledged: boolean;
}

export default function AnnouncementsPage() {
  const { role } = useRole();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  // New Announcement Form
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('policy');
  const [priority, setPriority] = useState('medium');
  const [content, setContent] = useState('');

  const fetchData = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/announcements`);
      if (res.ok) setAnnouncements(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [role]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/announcements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title, category, priority, content
        })
      });

      if (res.ok) {
        setIsNewModalOpen(false);
        setTitle(''); setContent('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async (id: number) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/announcements/${id}/like`, { method: 'PUT' });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAcknowledge = async (id: number) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/announcements/${id}/acknowledge`, {
        method: 'PUT'
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-rose-500 text-white border-rose-600';
      case 'high': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'medium': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'policy': return <FileText className="h-4 w-4" />;
      case 'hr-update': return <AlertCircle className="h-4 w-4" />;
      default: return <Megaphone className="h-4 w-4" />;
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 max-w-[430px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notice Board</h1>
          <p className="text-sm text-muted-foreground">Company updates & policies.</p>
        </div>
        
        {(role === 'hr' || role === 'admin') && (
          <Dialog open={isNewModalOpen} onOpenChange={setIsNewModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-teal-600 hover:bg-teal-700 gap-1 h-8 shadow-sm">
                <Plus className="h-4 w-4" /> Post
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8">
              <DialogHeader className="mb-2">
                <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                  <Megaphone className="h-5 w-5 text-teal-600" />
                  New Announcement
                </DialogTitle>
                <DialogDescription className="text-slate-500 text-sm">
                  Publish a notice to all employees.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handlePost} className="flex flex-col gap-5 mt-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Title</label>
                  <Input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Category</label>
                    <Select value={category} onValueChange={(val) => setCategory(val || 'policy')}>
                      <SelectTrigger className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="policy" className="text-sm">Policy</SelectItem>
                        <SelectItem value="hr-update" className="text-sm">HR Update</SelectItem>
                        <SelectItem value="general" className="text-sm">General</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Priority</label>
                    <Select value={priority} onValueChange={(val) => setPriority(val || 'medium')}>
                      <SelectTrigger className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="urgent" className="text-sm">Urgent</SelectItem>
                        <SelectItem value="high" className="text-sm">High</SelectItem>
                        <SelectItem value="medium" className="text-sm">Medium</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Content</label>
                  <Textarea placeholder="Message content..." value={content} onChange={e => setContent(e.target.value)} required className="text-sm min-h-[100px] bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm resize-none" />
                </div>
                <div className="flex gap-3 mt-2 w-full">
                  <Button type="button" variant="outline" onClick={() => setIsNewModalOpen(false)} className="flex-1 text-sm font-semibold h-11 rounded-xl shadow-sm transition-all active:scale-[0.98]">
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 text-sm font-semibold h-11 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white rounded-xl shadow-md transition-all active:scale-[0.98]">
                    Publish
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="space-y-4 mt-2">
        {loading ? (
          <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading notices...</div>
        ) : announcements.length === 0 ? (
          <div className="p-6 text-center text-slate-400 text-xs font-medium">No notices published.</div>
        ) : announcements.map((announcement) => (
          <Card key={announcement.id} className="overflow-hidden border-slate-200">
            <CardHeader className="p-4 pb-2 bg-slate-50/50">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`text-[10px] uppercase px-1.5 py-0 h-4 ${getPriorityColor(announcement.priority)}`}>
                      {announcement.priority}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
                      {getCategoryIcon(announcement.category)}
                      {announcement.category}
                    </span>
                  </div>
                  <CardTitle className="text-base font-bold leading-tight mt-1">{announcement.title}</CardTitle>
                </div>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-2">
                By <span className="font-semibold text-slate-700">{announcement.authorName}</span> • {new Date(announcement.publishedAt).toLocaleDateString()}
              </p>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <p className="text-sm text-slate-700 leading-relaxed">
                {announcement.content}
              </p>
              
              {announcement.attachmentUrl && (
                <div className="mt-2 p-2 bg-blue-50 border border-blue-100 rounded-md flex items-center justify-between">
                  <div className="flex items-center gap-2 text-blue-700 text-sm font-medium">
                    <FileText className="h-4 w-4" />
                    <span>View Attachment</span>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 text-blue-700 hover:bg-blue-100">Open</Button>
                </div>
              )}
            </CardContent>
            <CardFooter className="p-3 bg-slate-50 border-t flex items-center justify-between">
              <div className="flex items-center gap-4 text-slate-500">
                <div className="flex items-center gap-1 text-xs">
                  <Eye className="h-3.5 w-3.5" /> {announcement.views}
                </div>
                <button onClick={() => handleLike(announcement.id)} className="flex items-center gap-1 text-xs hover:text-rose-500 transition-colors">
                  <Heart className="h-3.5 w-3.5" /> {announcement.likes}
                </button>
                <div className="flex items-center gap-1 text-xs">
                  <MessageCircle className="h-3.5 w-3.5" /> {announcement.comments}
                </div>
              </div>
              
              {(announcement.category === 'policy' || announcement.priority === 'urgent') && (
                <Button 
                  size="sm" 
                  variant={announcement.acknowledged ? 'secondary' : 'default'}
                  className={`h-7 text-xs ${announcement.acknowledged ? 'bg-green-50 text-green-700 hover:bg-green-100' : ''}`}
                  disabled={announcement.acknowledged}
                  onClick={() => handleAcknowledge(announcement.id)}
                >
                  {announcement.acknowledged ? (
                    <><CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Acknowledged</>
                  ) : (
                    'Acknowledge'
                  )}
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
