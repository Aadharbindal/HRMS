'use client';

import { useState, useEffect } from 'react';
import { useRole } from '@/context/RoleContext';
import { fetchWithAuth } from '@/lib/auth/authService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Briefcase, Users, Plus, ChevronRight, MapPin, Building2, UserPlus } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface JobPosting {
  id: number;
  title: string;
  department: string;
  location: string;
  type: string;
  status: string;
  postedDate: string;
  candidateCount: number;
}

interface Candidate {
  id: number;
  jobPostingId: number;
  jobTitle: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  appliedDate: string;
}

export default function RecruitmentPage() {
  const { role } = useRole();
  
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);

  // New Job State
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDept, setJobDept] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [jobType, setJobType] = useState('Full-time');

  // New Candidate State
  const [isCandidateModalOpen, setIsCandidateModalOpen] = useState(false);
  const [candJobId, setCandJobId] = useState('');
  const [candFirst, setCandFirst] = useState('');
  const [candLast, setCandLast] = useState('');
  const [candEmail, setCandEmail] = useState('');

  const fetchData = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      
      const jobsRes = await fetchWithAuth(`${baseUrl}/api/recruitment/jobs`);
      if (jobsRes.ok) setJobs(await jobsRes.json());

      const candsRes = await fetchWithAuth(`${baseUrl}/api/recruitment/candidates`);
      if (candsRes.ok) setCandidates(await candsRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const params = new URLSearchParams(window.location.search);
    if (params.get('postJob') === 'true') {
      setIsJobModalOpen(true);
    } else if (params.get('addCandidate') === 'true') {
      setIsCandidateModalOpen(true);
    }
  }, []);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/recruitment/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: jobTitle,
          department: jobDept,
          location: jobLocation,
          type: jobType
        })
      });

      if (res.ok) {
        setIsJobModalOpen(false);
        setJobTitle(''); setJobDept(''); setJobLocation(''); setJobType('Full-time');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candJobId) return alert('Select a job posting');
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/recruitment/candidates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobPostingId: Number(candJobId),
          firstName: candFirst,
          lastName: candLast,
          email: candEmail
        })
      });

      if (res.ok) {
        setIsCandidateModalOpen(false);
        setCandJobId(''); setCandFirst(''); setCandLast(''); setCandEmail('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateCandidateStatus = async (id: number, status: string) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/recruitment/candidates/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'hired': return <Badge className="bg-emerald-500 hover:bg-emerald-600 text-[10px]">Hired</Badge>;
      case 'rejected': return <Badge variant="destructive" className="text-[10px]">Rejected</Badge>;
      case 'interviewing': return <Badge className="bg-indigo-500 hover:bg-indigo-600 text-[10px]">Interviewing</Badge>;
      case 'offered': return <Badge className="bg-amber-500 hover:bg-amber-600 text-[10px]">Offered</Badge>;
      default: return <Badge className="bg-slate-500 hover:bg-slate-600 text-[10px]">Applied</Badge>;
    }
  };

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Recruitment</h1>
          <p className="text-slate-500 text-sm">Manage job postings and candidates.</p>
        </div>

        {(role === 'admin' || role === 'hr') && (
          <div className="flex gap-2">
            <Dialog open={isCandidateModalOpen} onOpenChange={setIsCandidateModalOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="text-xs h-8 rounded-lg">
                  <UserPlus className="h-4 w-4 mr-1" /> Add Candidate
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[320px] rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="text-sm">New Candidate</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddCandidate} className="flex flex-col gap-3">
                  <Select value={candJobId} onValueChange={(val) => setCandJobId(val || '')}>
                    <SelectTrigger className="text-xs h-9">
                      <SelectValue placeholder="Select Job Posting" />
                    </SelectTrigger>
                    <SelectContent>
                      {jobs.filter(j => j.status === 'Active').map(j => (
                        <SelectItem key={j.id} value={j.id.toString()} className="text-xs">{j.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input placeholder="First Name" value={candFirst} onChange={e => setCandFirst(e.target.value)} required className="text-xs h-9" />
                  <Input placeholder="Last Name" value={candLast} onChange={e => setCandLast(e.target.value)} required className="text-xs h-9" />
                  <Input placeholder="Email" type="email" value={candEmail} onChange={e => setCandEmail(e.target.value)} required className="text-xs h-9" />
                  <Button type="submit" className="text-xs h-9">Add Candidate</Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={isJobModalOpen} onOpenChange={setIsJobModalOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-rose-600 hover:bg-rose-700 text-white text-xs gap-1 h-8 rounded-lg">
                  <Plus className="h-4 w-4" /> Post Job
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[320px] rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="text-sm">Create Job Posting</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateJob} className="flex flex-col gap-3">
                  <Input placeholder="Job Title" value={jobTitle} onChange={e => setJobTitle(e.target.value)} required className="text-xs h-9" />
                  <Input placeholder="Department" value={jobDept} onChange={e => setJobDept(e.target.value)} required className="text-xs h-9" />
                  <Input placeholder="Location" value={jobLocation} onChange={e => setJobLocation(e.target.value)} required className="text-xs h-9" />
                  <Select value={jobType} onValueChange={(val) => setJobType(val || 'Full-time')}>
                    <SelectTrigger className="text-xs h-9">
                      <SelectValue placeholder="Job Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full-time" className="text-xs">Full-time</SelectItem>
                      <SelectItem value="Part-time" className="text-xs">Part-time</SelectItem>
                      <SelectItem value="Contract" className="text-xs">Contract</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button type="submit" className="text-xs h-9 bg-rose-600 text-white hover:bg-rose-700">Post Job</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <Card className="shadow-sm border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-500" />
          <CardContent className="p-3.5 flex flex-col gap-1.5 pl-5">
            <div className="flex justify-between items-center">
              <p className="text-xs text-slate-500 font-semibold">Open Roles</p>
              <Briefcase className="h-4 w-4 text-slate-400" />
            </div>
            <p className="text-xl font-bold text-slate-800 tracking-tight">
              {jobs.filter(j => j.status === 'Active').length}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-800" />
          <CardContent className="p-3.5 flex flex-col gap-1.5 pl-5">
            <div className="flex justify-between items-center">
              <p className="text-xs text-slate-500 font-semibold">Total Candidates</p>
              <Users className="h-4 w-4 text-slate-400" />
            </div>
            <p className="text-xl font-bold text-slate-800 tracking-tight">
              {candidates.length}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="jobs" className="w-full">
        <TabsList className="w-full bg-slate-100/50 p-1 rounded-xl grid grid-cols-2">
          <TabsTrigger value="jobs" className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Job Postings
          </TabsTrigger>
          <TabsTrigger value="candidates" className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Candidates pipeline
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="jobs" className="mt-4 flex flex-col gap-3">
          {loading ? (
             <div className="p-6 text-center text-slate-400 text-xs">Loading jobs...</div>
          ) : jobs.length === 0 ? (
             <div className="p-6 text-center text-slate-400 text-xs">No active job postings.</div>
          ) : (
            jobs.map((job) => (
              <Card key={job.id} className="shadow-sm border-slate-100">
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-1">
                      <h3 className="font-bold text-slate-800 text-sm">{job.title}</h3>
                      <div className="flex items-center gap-3 text-[10px] font-medium text-slate-500">
                        <span className="flex items-center gap-1"><Building2 className="h-3 w-3" /> {job.department}</span>
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {job.location}</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px] font-medium bg-slate-50">
                      {job.type}
                    </Badge>
                  </div>
                  
                  <div className="flex justify-between items-center mt-1 border-t border-slate-100 pt-3">
                    <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-1 rounded">
                      {job.candidateCount} Applicants
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Posted: {new Date(job.postedDate).toLocaleDateString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
        
        <TabsContent value="candidates" className="mt-4 flex flex-col gap-3">
           {loading ? (
             <div className="p-6 text-center text-slate-400 text-xs">Loading candidates...</div>
          ) : candidates.length === 0 ? (
             <div className="p-6 text-center text-slate-400 text-xs">No candidates found.</div>
          ) : (
            candidates.map((cand) => (
              <Card key={cand.id} className="shadow-sm border-slate-100">
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-bold text-slate-800">{cand.firstName} {cand.lastName}</span>
                      <span className="text-[10px] text-slate-500">{cand.jobTitle}</span>
                      <span className="text-[10px] text-slate-400">{cand.email}</span>
                    </div>
                    {getStatusBadge(cand.status)}
                  </div>
                  
                  <div className="flex justify-between items-center mt-1 border-t border-slate-100 pt-3">
                     <span className="text-[10px] text-slate-400">
                      Applied: {new Date(cand.appliedDate).toLocaleDateString()}
                    </span>
                    {(role === 'admin' || role === 'hr') && cand.status !== 'Hired' && cand.status !== 'Rejected' && (
                      <div className="flex gap-2">
                         {cand.status === 'Applied' && <Button onClick={() => updateCandidateStatus(cand.id, 'Interviewing')} size="sm" variant="outline" className="h-7 text-[10px]">Interview</Button>}
                         {cand.status === 'Interviewing' && <Button onClick={() => updateCandidateStatus(cand.id, 'Offered')} size="sm" variant="outline" className="h-7 text-[10px]">Offer</Button>}
                         {cand.status === 'Offered' && <Button onClick={() => updateCandidateStatus(cand.id, 'Hired')} size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700 h-7 text-[10px]">Hire</Button>}
                         <Button onClick={() => updateCandidateStatus(cand.id, 'Rejected')} size="sm" variant="ghost" className="h-7 text-[10px] text-rose-600 hover:text-rose-700">Reject</Button>
                      </div>
                    )}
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
