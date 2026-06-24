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
import { Textarea } from '@/components/ui/textarea';
import { Calendar, Plus, CalendarRange, User2 } from 'lucide-react';
import { LeaveBalance } from '@/types';

interface BackendLeaveRequest {
  id: number;
  employeeId: number;
  employeeName: string;
  startDate: string;
  endDate: string;
  type: string;
  reason: string;
  status: string;
  appliedOn: string;
}

export default function LeavePage() {
  const { role } = useRole();
  
  const [balances, setBalances] = useState<any[]>([]);
  const [requests, setRequests] = useState<BackendLeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [balancesLoading, setBalancesLoading] = useState(true);
  
  const [leaveType, setLeaveType] = useState('casual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [calculatedDays, setCalculatedDays] = useState(0);

  const fetchBalances = async () => {
    try {
      setBalancesLoading(true);
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/Leave/balance`);
      if (res.ok) {
        const data = await res.json();
        setBalances(data);
      }
    } catch (err) {
      console.error('Failed to fetch leave balances', err);
    } finally {
      setBalancesLoading(false);
    }
  };

  const fetchLeaves = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/Leave`);
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
    fetchBalances();
    const params = new URLSearchParams(window.location.search);
    if (params.get('apply') === 'true') {
      setIsApplyModalOpen(true);
    }
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = end.getTime() - start.getTime();
      if (diffTime >= 0) {
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        let workingDays = 0;
        for (let i = 0; i < diffDays; i++) {
          const current = new Date(start);
          current.setDate(start.getDate() + i);
          if (current.getDay() !== 0 && current.getDay() !== 6) {
            workingDays++;
          }
        }
        setCalculatedDays(workingDays);
      } else {
        setCalculatedDays(0);
      }
    } else {
      setCalculatedDays(0);
    }
  }, [startDate, endDate]);

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason || calculatedDays <= 0) return;

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/Leave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
          type: leaveType,
          reason
        })
      });

      if (res.ok) {
        setIsApplyModalOpen(false);
        setStartDate('');
        setEndDate('');
        setReason('');
        fetchLeaves();
      } else {
        alert("Failed to request leave.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDecision = async (id: number, status: 'Approved' | 'Rejected') => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/Leave/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        fetchLeaves();
      } else {
        alert("Failed to update status.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return <Badge className="bg-teal-500 hover:bg-teal-600 font-semibold text-[10px] uppercase">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="font-semibold text-[10px] uppercase">Rejected</Badge>;
      default:
        return <Badge className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-[10px] uppercase">Pending</Badge>;
    }
  };

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Leaves</h1>
          <p className="text-slate-500 text-sm">Plan and track your vacation & sick time.</p>
        </div>

        {role === 'employee' && (
          <Dialog open={isApplyModalOpen} onOpenChange={setIsApplyModalOpen}>
            <DialogTrigger render={<Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-white text-xs gap-1 h-8 rounded-lg" />}>
              <Plus className="h-4 w-4" /> Apply
            </DialogTrigger>
            <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8">
              <DialogHeader className="mb-2">
                <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                  <Plus className="h-5 w-5 text-teal-600" />
                  Apply for Leave
                </DialogTitle>
                <DialogDescription className="text-slate-500 text-sm">
                  Fill in the details to submit your request.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleApplyLeave} className="flex flex-col gap-5 mt-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Leave Type</label>
                  <Select value={leaveType} onValueChange={(val) => setLeaveType(val || 'casual')}>
                    <SelectTrigger className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="casual" className="text-sm">Casual Leave</SelectItem>
                      <SelectItem value="sick" className="text-sm">Sick Leave</SelectItem>
                      <SelectItem value="personal" className="text-sm">Personal Leave</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Start Date</label>
                    <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">End Date</label>
                    <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3" />
                  </div>
                </div>

                {calculatedDays > 0 && (
                  <div className="bg-teal-50/80 p-3 rounded-xl border border-teal-100 flex items-center gap-2.5 text-teal-800 text-sm shadow-sm">
                    <CalendarRange className="h-5 w-5 text-teal-600 flex-shrink-0" />
                    <span className="font-semibold">{calculatedDays} Working Days Requested</span>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Reason</label>
                  <Textarea value={reason} onChange={e => setReason(e.target.value)} required placeholder="Provide reason for leave" className="text-sm min-h-[100px] bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm resize-none" />
                </div>

                <div className="flex gap-3 mt-2 w-full">
                  <Button type="button" variant="outline" onClick={() => setIsApplyModalOpen(false)} className="flex-1 text-sm font-semibold h-11 rounded-xl shadow-sm transition-all active:scale-[0.98]">
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 text-sm font-semibold h-11 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white rounded-xl shadow-md transition-all active:scale-[0.98]">
                    Submit Request
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {role === 'employee' ? (
        <>
          <div className="grid grid-cols-2 gap-3.5">
            {balancesLoading ? (
              <div className="col-span-2 p-4 text-center text-slate-400 text-xs">Loading balances...</div>
            ) : balances.map((bal) => (
              <Card key={bal.type} className="shadow-sm border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-teal-500" />
                <CardContent className="p-3.5 flex flex-col gap-1.5 pl-5">
                  <p className="text-xs text-slate-500 font-semibold">{bal.label}</p>
                  <div className="flex justify-between items-end mt-1">
                    <p className="text-xl font-bold text-slate-800 tracking-tight">{bal.available}d</p>
                    <p className="text-[10px] text-slate-400 font-medium">Used: {bal.used}d</p>
                  </div>
                  {bal.pending > 0 && (
                    <p className="text-[10px] text-amber-600 font-medium">{bal.pending}d pending approval</p>
                  )}
                  {bal.carriedForward > 0 && (
                    <p className="text-[10px] text-teal-600 font-medium">+{bal.carriedForward}d carried fwd</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Leave Requests</CardTitle>
              <CardDescription className="text-[10px]">History of submitted leave claims</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading leaves...</div>
              ) : requests.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">No leaves taken yet.</div>
              ) : (
                <div className="flex flex-col divide-y divide-slate-100">
                  {requests.map((req) => (
                    <div key={req.id} className="p-3.5 flex items-center justify-between">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-800 capitalize">{req.type} Leave</span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-medium">
                          {new Date(req.startDate).toLocaleDateString([], { month: 'short', day: 'numeric' })} - {new Date(req.endDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(req.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Pending Leave Claims</CardTitle>
              <CardDescription className="text-xs">Requires your approval</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading...</div>
              ) : requests.filter(r => r.status.toLowerCase() === 'pending').length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">All requests processed.</div>
              ) : (
                <div className="flex flex-col divide-y divide-slate-100">
                  {requests.filter(r => r.status.toLowerCase() === 'pending').map((req) => (
                    <div key={req.id} className="p-4 flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <User2 className="h-5 w-5 text-slate-400 bg-slate-100 rounded-full p-0.5" />
                          <div>
                            <p className="text-xs font-bold text-slate-800">{req.employeeName}</p>
                            <p className="text-[10px] text-slate-500 capitalize">{req.type} Leave</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium bg-slate-50 p-2 rounded">
                        <Calendar className="h-3.5 w-3.5 text-teal-600" />
                        <span>
                          {new Date(req.startDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })} to {new Date(req.endDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 italic">
                        &quot;{req.reason}&quot;
                      </p>
                      
                      <div className="flex gap-2 justify-end mt-1 border-t pt-3">
                        <Button onClick={() => handleDecision(req.id, 'Rejected')} variant="ghost" size="sm" className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs h-8 px-3">
                          Reject
                        </Button>
                        <Button onClick={() => handleDecision(req.id, 'Approved')} size="sm" className="bg-teal-600 hover:bg-teal-700 text-white text-xs h-8 px-3">
                          Approve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Leave Audit Log</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col divide-y divide-slate-100">
                {requests.filter(r => r.status.toLowerCase() !== 'pending').map((req) => (
                  <div key={req.id} className="p-3.5 flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <p className="text-xs font-bold text-slate-800">{req.employeeName}</p>
                      <p className="text-[10px] text-slate-500">
                        {req.type} • {new Date(req.startDate).toLocaleDateString()} to {new Date(req.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    {getStatusBadge(req.status)}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
