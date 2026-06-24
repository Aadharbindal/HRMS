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
import { Receipt, Plus, AlertTriangle, Map } from 'lucide-react';

interface Reimbursement {
  id: number;
  employeeId: number;
  employeeName?: string;
  category: string;
  amount: number;
  currency: string;
  description: string;
  date: string;
  receiptAttached: boolean;
  status: string;
  policyCompliant: boolean;
  policyMessage?: string;
  submittedAt: string;
  approverComment?: string;
  mileage?: {
    fromLocation: string;
    toLocation: string;
    distanceKm: number;
    vehicleType: string;
    ratePerKm: number;
  };
}

export default function ExpensesPage() {
  const { role } = useRole();
  const [claims, setClaims] = useState<Reimbursement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  
  // Submit Claim Form State
  const [category, setCategory] = useState('travel');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [receiptAttached, setReceiptAttached] = useState(true);
  const [expenseType, setExpenseType] = useState('standard');
  
  // Mileage specific state
  const [fromLoc, setFromLoc] = useState('');
  const [toLoc, setToLoc] = useState('');
  const [distance, setDistance] = useState('');
  const [vehicle, setVehicle] = useState('4-wheeler');

  // Policy Alert State
  const [policyMessage, setPolicyMessage] = useState<string | null>(null);
  const [isCompliant, setIsCompliant] = useState(true);

  // Reject dialog state
  const [selectedClaim, setSelectedClaim] = useState<Reimbursement | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isRejectOpen, setIsRejectOpen] = useState(false);

  const fetchData = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/reimbursement`);
      if (res.ok) {
        setClaims(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const params = new URLSearchParams(window.location.search);
    if (params.get('claim') === 'true') {
      setIsSubmitModalOpen(true);
    }
  }, [role]);

  // Policy Engine Check
  useEffect(() => {
    if (!amount) {
      setPolicyMessage(null);
      setIsCompliant(true);
      return;
    }
    const amtVal = parseFloat(amount);
    if (isNaN(amtVal)) return;

    if (category === 'food' && amtVal > 50) {
      setPolicyMessage('Food claims exceed the daily meal limit of $50.');
      setIsCompliant(false);
    } else if (category === 'travel' && amtVal > 500) {
      setPolicyMessage('Travel expenses above $500 require executive pre-approval.');
      setIsCompliant(false);
    } else if (category === 'accommodation' && amtVal > 250) {
      setPolicyMessage('Hotel bookings are capped at $250 per night.');
      setIsCompliant(false);
    } else {
      setPolicyMessage(null);
      setIsCompliant(true);
    }
  }, [category, amount]);

  // Mileage rate calculator
  useEffect(() => {
    if (expenseType === 'mileage' && distance) {
      const distVal = parseFloat(distance);
      if (!isNaN(distVal)) {
        const rate = vehicle === '4-wheeler' ? 0.45 : 0.20;
        const totalCost = distVal * rate;
        setAmount(totalCost.toFixed(2));
      }
    }
  }, [expenseType, distance, vehicle]);

  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description || !date) return;

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/reimbursement`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: expenseType === 'mileage' ? 'travel' : category,
          amount: parseFloat(amount),
          currency: 'USD',
          description: expenseType === 'mileage' ? `Mileage: ${fromLoc} to ${toLoc} (${distance} km). ${description}` : description,
          date,
          receiptAttached: expenseType === 'mileage' ? false : receiptAttached,
          policyCompliant: isCompliant,
          policyMessage: policyMessage || undefined,
          mileage: expenseType === 'mileage' ? {
            fromLocation: fromLoc,
            toLocation: toLoc,
            distanceKm: parseFloat(distance),
            vehicleType: vehicle,
            ratePerKm: vehicle === '4-wheeler' ? 0.45 : 0.20
          } : undefined
        })
      });

      if (res.ok) {
        setIsSubmitModalOpen(false);
        setAmount(''); setDescription(''); setDate(''); setFromLoc(''); setToLoc(''); setDistance('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDecision = async (id: number, status: string, comment?: string) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/reimbursement/${id}/decision`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, comment })
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePayoutRun = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/reimbursement/payout`, {
        method: 'PUT'
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-teal-500 hover:bg-teal-600 font-bold text-[9px] uppercase tracking-wide">Paid</Badge>;
      case 'approved':
        return <Badge className="bg-emerald-500 hover:bg-emerald-600 font-bold text-[9px] uppercase tracking-wide">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="font-bold text-[9px] uppercase tracking-wide">Rejected</Badge>;
      case 'pending-approval':
        return <Badge className="bg-amber-500 hover:bg-amber-600 font-bold text-[9px] uppercase tracking-wide">Pending</Badge>;
      default:
        return <Badge variant="outline" className="text-slate-400 font-bold text-[9px] uppercase tracking-wide">Draft</Badge>;
    }
  };

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Expenses</h1>
          <p className="text-slate-500 text-sm">Submit receipts and claim mileage reimbursements.</p>
        </div>

        {role === 'employee' && (
          <Dialog open={isSubmitModalOpen} onOpenChange={setIsSubmitModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-white text-xs gap-1 h-8 rounded-lg">
                <Plus className="h-4 w-4" /> Claim
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8 overflow-y-auto max-h-[90vh]">
              <DialogHeader className="mb-2">
                <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-teal-600" />
                  New Reimbursement Claim
                </DialogTitle>
                <DialogDescription className="text-slate-500 text-sm">
                  Provide receipt context to request clearance.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmitClaim} className="flex flex-col gap-5 mt-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Claim Type</label>
                  <Select value={expenseType} onValueChange={(val: any) => setExpenseType(val)}>
                    <SelectTrigger className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard" className="text-sm font-medium">Standard Expense</SelectItem>
                      <SelectItem value="mileage" className="text-sm font-medium">Mileage Allowance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {expenseType === 'mileage' ? (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">From Location</label>
                        <Input value={fromLoc} onChange={e => setFromLoc(e.target.value)} required placeholder="NY Office" className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3" />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">To Location</label>
                        <Input value={toLoc} onChange={e => setToLoc(e.target.value)} required placeholder="Client Site" className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Vehicle Class</label>
                        <Select value={vehicle} onValueChange={(val) => setVehicle(val || '4-wheeler')}>
                          <SelectTrigger className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="4-wheeler" className="text-sm">Car ($0.45/km)</SelectItem>
                            <SelectItem value="2-wheeler" className="text-sm">Bike ($0.20/km)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Distance (km)</label>
                        <Input type="number" value={distance} onChange={e => setDistance(e.target.value)} required placeholder="e.g. 24" className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3" />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Category</label>
                      <Select value={category} onValueChange={(val: any) => setCategory(val)}>
                        <SelectTrigger className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="travel" className="text-sm">Travel &amp; Taxi</SelectItem>
                          <SelectItem value="food" className="text-sm">Meals &amp; Food</SelectItem>
                          <SelectItem value="accommodation" className="text-sm">Hotels &amp; Lodging</SelectItem>
                          <SelectItem value="communication" className="text-sm">Internet &amp; Phone</SelectItem>
                          <SelectItem value="medical" className="text-sm">Medical bills</SelectItem>
                          <SelectItem value="office-supplies" className="text-sm">Supplies &amp; Hardware</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Receipt Attached</label>
                      <Select value={receiptAttached ? 'yes' : 'no'} onValueChange={(val) => setReceiptAttached(val === 'yes')}>
                        <SelectTrigger className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yes" className="text-sm">Yes, PDF/Image file</SelectItem>
                          <SelectItem value="no" className="text-sm">No receipt file available</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Date</label>
                    <Input type="date" value={date} onChange={e => setDate(e.target.value)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Amount (USD)</label>
                    <Input 
                      type="number" 
                      value={amount} 
                      onChange={e => setAmount(e.target.value)} 
                      disabled={expenseType === 'mileage'} 
                      required 
                      className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm px-3 font-bold"
                    />
                  </div>
                </div>

                {policyMessage && (
                  <div className="bg-rose-50/80 border border-rose-100 p-3 rounded-xl flex items-center gap-2.5 text-rose-800 text-sm font-medium shadow-sm">
                    <AlertTriangle className="h-5 w-5 text-rose-600 flex-shrink-0" />
                    <span>{policyMessage}</span>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Description</label>
                  <Textarea value={description} onChange={e => setDescription(e.target.value)} required placeholder="Provide purchase contexts" className="text-sm min-h-[100px] bg-white/60 border-slate-200 focus-visible:ring-teal-500/30 focus-visible:border-teal-500 transition-all rounded-xl shadow-sm resize-none" />
                </div>

                <div className="flex gap-3 mt-2 w-full">
                  <Button type="button" variant="outline" onClick={() => setIsSubmitModalOpen(false)} className="flex-1 text-sm font-semibold h-11 rounded-xl shadow-sm transition-all active:scale-[0.98]">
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
        <Card className="shadow-sm border-slate-100">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-sm font-bold">Claim History</CardTitle>
            <CardDescription className="text-xs">Status reports on submitted expense files</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading history...</div>
            ) : claims.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs font-medium">No claims submitted.</div>
            ) : (
              <div className="flex flex-col divide-y divide-slate-100">
                {claims.map((claim) => (
                  <div key={claim.id} className="p-4 flex flex-col gap-1.5 hover:bg-slate-50/50 transition-all">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        {claim.mileage ? <Map className="h-5 w-5 text-teal-600" /> : <Receipt className="h-5 w-5 text-teal-600" />}
                        <div>
                          <p className="text-xs font-bold text-slate-800">{claim.description}</p>
                          <p className="text-[10px] text-slate-500 capitalize">{claim.category} • {claim.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">${claim.amount.toFixed(2)}</span>
                        {getStatusBadge(claim.status)}
                      </div>
                    </div>

                    {claim.approverComment && (
                      <div className="bg-rose-50 border border-rose-100 p-2 rounded text-[11px] text-rose-800 font-medium">
                        <span className="font-bold">Approver comment:</span> &quot;{claim.approverComment}&quot;
                      </div>
                    )}

                    {!claim.policyCompliant && (
                      <div className="text-[10px] text-amber-600 font-bold flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        <span>Flagged for manual policy clearance exception review</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {role === 'hr' && claims.some(c => c.status === 'approved') && (
            <Card className="shadow-sm border-slate-100 bg-teal-50/50 border-teal-100">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-teal-900">Pending Reimbursements Payout Run</p>
                  <p className="text-[10px] text-teal-700 mt-0.5">Disburse verified company claims.</p>
                </div>
                <Button onClick={handlePayoutRun} className="bg-teal-600 hover:bg-teal-700 text-white text-xs h-8 px-4 rounded-lg">
                  Disburse Payouts
                </Button>
              </CardContent>
            </Card>
          )}

          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Audit Expense Claims Inbox</CardTitle>
              <CardDescription className="text-xs">Needs verification of receipts</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading claims...</div>
              ) : claims.filter(c => c.status === 'pending-approval').length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">Claims vault is clean.</div>
              ) : (
                <div className="flex flex-col divide-y divide-slate-100">
                  {claims.filter(c => c.status === 'pending-approval').map((claim) => (
                    <div key={claim.id} className="p-4 flex flex-col gap-2.5">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-slate-800">{claim.employeeName}</p>
                          <p className="text-[10px] text-slate-500 capitalize">{claim.category} • Submitted {claim.submittedAt}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-slate-800">${claim.amount.toFixed(2)}</p>
                          <Badge className={claim.policyCompliant ? 'bg-teal-100 text-teal-800 text-[9px]' : 'bg-rose-100 text-rose-800 text-[9px]'}>
                            {claim.policyCompliant ? 'Compliant' : 'Out of Policy'}
                          </Badge>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 italic">
                        &quot;{claim.description}&quot;
                      </p>

                      {claim.policyMessage && (
                        <div className="bg-amber-50 text-amber-800 text-[10px] p-2 rounded border border-amber-100 flex items-center gap-1.5 font-medium">
                          <AlertTriangle className="h-4.5 w-4.5 text-amber-600 flex-shrink-0" />
                          <span>{claim.policyMessage}</span>
                        </div>
                      )}

                      <div className="flex gap-2 justify-end border-t pt-3">
                        <Button 
                          onClick={() => {
                            setSelectedClaim(claim);
                            setIsRejectOpen(true);
                          }} 
                          variant="ghost" 
                          size="sm" 
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs h-8 px-3"
                        >
                          Reject
                        </Button>
                        <Button 
                          onClick={() => handleDecision(claim.id, 'approved')} 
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
        </>
      )}

      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
              Reject Claim
            </DialogTitle>
            <DialogDescription className="text-slate-500 text-sm">
              Provide policy check rejection reasons.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-5 mt-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Reason</label>
              <Input 
                placeholder="e.g. Receipt unreadable or lacks tax detail" 
                value={rejectReason} 
                onChange={e => setRejectReason(e.target.value)} 
                required
                className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-rose-500/30 focus-visible:border-rose-500 transition-all rounded-xl shadow-sm px-3"
              />
            </div>
            <div className="flex gap-3 mt-2 w-full">
              <Button variant="outline" onClick={() => setIsRejectOpen(false)} className="flex-1 text-sm font-semibold h-11 rounded-xl shadow-sm transition-all active:scale-[0.98]">
                Cancel
              </Button>
              <Button onClick={() => {
                if (selectedClaim && rejectReason) {
                  handleDecision(selectedClaim.id, 'rejected', rejectReason);
                  setIsRejectOpen(false);
                  setRejectReason('');
                  setSelectedClaim(null);
                }
              }} disabled={!rejectReason} className="flex-1 text-sm font-semibold h-11 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white rounded-xl shadow-md transition-all active:scale-[0.98]">
                Confirm Reject
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
