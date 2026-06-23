'use client';

import { useState } from 'react';
import { mockJobs, mockCandidates } from '../../../lib/mock-data/recruitment';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Briefcase, Users, Calendar, MapPin, Search, Filter, LockKeyhole, Star } from 'lucide-react';
import { useRole } from '../../../context/RoleContext';

export default function RecruitmentPage() {
  const { role } = useRole();
  const [activeTab, setActiveTab] = useState('jobs');

  if (role !== 'hr' && role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center h-[70vh]">
        <LockKeyhole className="h-12 w-12 text-slate-300 mb-4" />
        <h2 className="text-lg font-semibold text-slate-700">Access Restricted</h2>
        <p className="text-sm text-slate-500 max-w-[250px] mt-2">
          Only HR and Administrators can access the recruitment pipeline.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4 max-w-[430px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Recruitment</h1>
          <p className="text-sm text-muted-foreground">Manage jobs and candidates.</p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
          Post Job
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mt-2">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="jobs">Active Jobs</TabsTrigger>
          <TabsTrigger value="candidates">Pipeline</TabsTrigger>
        </TabsList>

        <TabsContent value="jobs" className="space-y-4 mt-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-slate-700">Open Positions ({mockJobs.length})</h2>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
              <Filter className="h-4 w-4" />
            </Button>
          </div>

          {mockJobs.map((job) => (
            <Card key={job.id} className="border-slate-200 hover:border-emerald-200 transition-colors cursor-pointer">
              <CardContent className="p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-900 leading-tight">{job.title}</h3>
                    <p className="text-xs text-slate-500 font-medium">{job.department}</p>
                  </div>
                  <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 capitalize text-[10px]">
                    {job.status}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-3 text-[10px] text-slate-500">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {job.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <Briefcase className="h-3 w-3" /> {job.experienceYears}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100">
                  <div className="text-center bg-slate-50 rounded p-1.5">
                    <p className="text-sm font-bold text-slate-700">{job.applicantCount}</p>
                    <p className="text-[9px] uppercase tracking-wider text-slate-500">Applied</p>
                  </div>
                  <div className="text-center bg-slate-50 rounded p-1.5">
                    <p className="text-sm font-bold text-blue-600">{job.shortlistedCount}</p>
                    <p className="text-[9px] uppercase tracking-wider text-slate-500">Shortlisted</p>
                  </div>
                  <div className="text-center bg-emerald-50 rounded p-1.5">
                    <p className="text-sm font-bold text-emerald-600">{job.interviewingCount}</p>
                    <p className="text-[9px] uppercase tracking-wider text-emerald-700">Interviewing</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="candidates" className="space-y-4 mt-4">
          <div className="relative mb-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input 
              placeholder="Search candidates..." 
              className="pl-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50" 
            />
          </div>

          {mockCandidates.map((candidate) => (
            <Card key={candidate.id} className="border-slate-200 relative overflow-hidden">
              <div className={`absolute left-0 top-0 bottom-0 w-1 ${candidate.status === 'interview-scheduled' ? 'bg-amber-400' : 'bg-blue-400'}`} />
              <CardContent className="p-4 pl-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-900 leading-tight">{candidate.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{candidate.currentCompany}</p>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-50 px-1.5 py-0.5 rounded text-xs font-semibold text-slate-700 border">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {candidate.rating.toFixed(1)}
                  </div>
                </div>

                <div className="mt-3">
                  <Badge variant="outline" className="text-[10px] uppercase font-medium bg-slate-50 text-slate-600 border-slate-200">
                    {candidate.status.replace('-', ' ')}
                  </Badge>
                </div>

                {candidate.interviewDate && (
                  <div className="mt-3 flex items-center gap-2 text-xs bg-amber-50 text-amber-800 p-2 rounded border border-amber-100">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span className="font-medium">Interview: {new Date(candidate.interviewDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                  </div>
                )}
                
                <div className="mt-3 flex flex-wrap gap-1">
                  {candidate.skills.slice(0, 3).map(skill => (
                    <span key={skill} className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                      {skill}
                    </span>
                  ))}
                  {candidate.skills.length > 3 && (
                    <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                      +{candidate.skills.length - 3}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
