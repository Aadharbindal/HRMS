'use client';
import { useState, useEffect } from 'react';
import { useRole } from '@/context/RoleContext';
import { mockLeaveBalances, mockLeaveRequests } from '@/lib/mock-data/leave';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  Calendar, CheckCircle, Clock, AlertCircle, XCircle, Plus, CalendarRange, Info, ChevronRight, User2
} from 'lucide-react';
import { LeaveRequest, LeaveBalance, LeaveType } from '@/types';

export default function LeavePage() {
  const { role } = useRole();
  
  // State for Employee leaves
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  
  // Leave Form State
  const [leaveType, setLeaveType] = useState<LeaveType>('casual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [calculatedDays, setCalculatedDays] = useState(0);

  // Load mock data on mount
  useEffect(() => {
    setBalances(mockLeaveBalances['EMP001'] || []);
    setRequests(mockLeaveRequests);
  }, []);

  // Recalculate days when dates change
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      
      // Basic weekend deduction simulation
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
  }, [startDate, endDate]);

  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason || calculatedDays <= 0) return;

    // Check balance first
    const balance = balances.find(b => b.type === leaveType);
    if (balance && balance.available < calculatedDays) {
      alert(`Insufficient leave balance! You have ${balance.available} days, but requested ${calculatedDays} days.`);
      return;
    }

    const newRequest: LeaveRequest = {
      id: `LV${Date.now()}`,
      employeeId: 'EMP001',
      employeeName: 'Alice Johnson',
      type: leaveType,
      startDate,
      endDate,
      totalDays: calculatedDays,
      reason,
      status: 'pending',
      appliedDate: new Date().toISOString().split('T')[0],
      approvalFlow: [
        {
          level: 1,
          role: 'manager',
          approverId: 'MGR001',
          approverName: 'Bob Smith',
          status: 'pending'
        }
      ]
    };

    setRequests(prev => [newRequest, ...prev]);
    setIsApplyModalOpen(false);

    // Optimistically update leave balances to show 'pending' increase
    setBalances(prev => prev.map(b => {
      if (b.type === leaveType) {
        return {
          ...b,
          pending: b.pending + calculatedDays,
          available: b.available - calculatedDays
        };
      }
      return b;
    }));

    // Reset Form
    setStartDate('');
    setEndDate('');
    setReason('');
  };

  const handleDecision = (id: string, status: 'approved' | 'rejected', comment?: string) => {
    setRequests(prev => prev.map(req => {
      if (req.id === id) {
        return {
          ...req,
          status,
          approvalFlow: req.approvalFlow.map(step => ({
            ...step,
            status,
            comment: comment || 'Actioned by manager',
            actionDate: new Date().toISOString().split('T')[0]
          }))
        };
      }
      return req;
    }));

    // If approved, deduct from balances for that employee (mock-updated in local state)
    const target = requests.find(r => r.id === id);
    if (target && status === 'approved') {
      setBalances(prev => prev.map(b => {
        if (b.type === target.type) {
          return {
            ...b,
            used: b.used + target.totalDays,
            pending: Math.max(0, b.pending - target.totalDays)
          };
        }
        return b;
      }));
    } else if (target && status === 'rejected') {
      // Revert available balance if rejected
      setBalances(prev => prev.map(b => {
        if (b.type === target.type) {
          return {
            ...b,
            available: b.available + target.totalDays,
            pending: Math.max(0, b.pending - target.totalDays)
          };
        }
        return b;
      }));
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-teal-500 hover:bg-teal-600 font-semibold text-[10px] uppercase">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="font-semibold text-[10px] uppercase">Rejected</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="text-slate-400 border-slate-200 font-semibold text-[10px] uppercase">Cancelled</Badge>;
      default:
        return <Badge className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-[10px] uppercase">Pending</Badge>;
    }
  };

  return (
    <div className="p-4 flex flex-col gap-4">
      {/* Page Header */}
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
            <DialogContent className="max-w-[360px] rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-sm">Apply for Leave</DialogTitle>
                <DialogDescription className="text-xs">
                  Fill in the details to submit your request.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleApplyLeave} className="flex flex-col gap-3.5 mt-2">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Leave Type</label>
                  <Select value={leaveType} onValueChange={(val: any) => setLeaveType(val)}>
                    <SelectTrigger className="text-xs h-9">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="casual" className="text-xs">Casual Leave</SelectItem>
                      <SelectItem value="sick" className="text-xs">Sick Leave</SelectItem>
                      <SelectItem value="personal" className="text-xs">Personal Leave</SelectItem>
                      <SelectItem value="comp-off" className="text-xs">Comp Off</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Start Date</label>
                    <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required className="text-xs h-9" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">End Date</label>
                    <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required className="text-xs h-9" />
                  </div>
                </div>

                {calculatedDays > 0 && (
                  <div className="bg-teal-50 p-2.5 rounded-lg border border-teal-100 flex items-center gap-2 text-teal-800 text-xs">
                    <CalendarRange className="h-4 w-4 text-teal-600 flex-shrink-0" />
                    <span className="font-semibold">{calculatedDays} Working Days Requested</span>
                  </div>
                )}

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Reason</label>
                  <Textarea value={reason} onChange={e => setReason(e.target.value)} required placeholder="Provide reason for leave" className="text-xs min-h-[60px]" />
                </div>

                <DialogFooter className="mt-2">
                  <Button type="button" variant="outline" onClick={() => setIsApplyModalOpen(false)} className="text-xs h-9">
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-teal-600 hover:bg-teal-700 text-xs h-9 text-white">
                    Submit Request
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {role === 'employee' ? (
        <>
          {/* Leave Balances Grid */}
          <div className="grid grid-cols-2 gap-3.5">
            {balances.map((bal) => (
              <Card key={bal.type} className="shadow-sm border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-teal-500" />
                <CardContent className="p-3.5 flex flex-col gap-1.5 pl-5">
                  <p className="text-xs text-slate-500 font-semibold">{bal.label}</p>
                  <div className="flex justify-between items-end mt-1">
                    <p className="text-xl font-bold text-slate-800 tracking-tight">{bal.available}d</p>
                    <p className="text-[10px] text-slate-400 font-medium">Used: {bal.used}d</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Leave History List */}
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Leave Requests</CardTitle>
              <CardDescription className="text-[10px]">History of submitted leave claims</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {requests.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">
                  No leaves taken yet.
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-slate-100">
                  {requests.map((req) => (
                    <div key={req.id} className="p-3.5 flex items-center justify-between">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-800 capitalize">{req.type} Leave</span>
                          <span className="text-[10px] text-slate-400">• {req.totalDays} days</span>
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
          {/* Manager / HR / Admin Inbox Panel */}
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Pending Leave Claims</CardTitle>
              <CardDescription className="text-xs">Requires approval from manager</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {requests.filter(r => r.status === 'pending').length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">
                  All requests processed.
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-slate-100">
                  {requests.filter(r => r.status === 'pending').map((req) => (
                    <div key={req.id} className="p-4 flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <User2 className="h-5 w-5 text-slate-400 bg-slate-100 rounded-full p-0.5" />
                          <div>
                            <p className="text-xs font-bold text-slate-800">{req.employeeName}</p>
                            <p className="text-[10px] text-slate-500 capitalize">{req.type} Leave</p>
                          </div>
                        </div>
                        <Badge className="bg-teal-50 text-teal-800 hover:bg-teal-50 border-teal-200 border text-[10px] font-bold">
                          {req.totalDays} Days
                        </Badge>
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
                      
                      {/* Approvals */}
                      <div className="flex gap-2 justify-end mt-1 border-t pt-3">
                        <Button 
                          onClick={() => handleDecision(req.id, 'rejected')} 
                          variant="ghost" 
                          size="sm" 
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs h-8 px-3"
                        >
                          Reject
                        </Button>
                        <Button 
                          onClick={() => handleDecision(req.id, 'approved')} 
                          size="sm" 
                          className="bg-teal-600 hover:bg-teal-700 text-white text-xs h-8 px-3"
                        >
                          Approve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Active Leave Requests History */}
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Leave Audit Log</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col divide-y divide-slate-100">
                {requests.filter(r => r.status !== 'pending').map((req) => (
                  <div key={req.id} className="p-3.5 flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <p className="text-xs font-bold text-slate-800">{req.employeeName}</p>
                      <p className="text-[10px] text-slate-500">
                        {req.totalDays}d {req.type} • {req.startDate} to {req.endDate}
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
