'use client';

import { useState, useEffect } from 'react';
import { useRole } from '@/context/RoleContext';
import { fetchWithAuth } from '@/lib/auth/authService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Download, CreditCard, Receipt, FileText, CheckCircle2 } from 'lucide-react';

interface Payslip {
  id: number;
  employeeId?: number;
  employeeName?: string;
  month: number;
  year: number;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  status: string;
  generatedOn: string;
  paidOn: string | null;
}

export default function PayrollPage() {
  const { role } = useRole();
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loading, setLoading] = useState(true);
  
  // For Admin Generate Payroll
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [genMonth, setGenMonth] = useState(new Date().getMonth() + 1);
  const [genYear, setGenYear] = useState(new Date().getFullYear());

  const fetchPayslips = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const endpoint = (role === 'admin' || role === 'hr') ? '/api/payroll' : '/api/payroll/my-payslips';
      
      const res = await fetchWithAuth(`${baseUrl}${endpoint}`);
      if (res.ok) {
        const data = await res.json();
        setPayslips(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (role) {
      fetchPayslips();
    }
  }, [role]);

  const handleGeneratePayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/payroll/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month: Number(genMonth), year: Number(genYear) })
      });

      if (res.ok) {
        const result = await res.json();
        alert(result.message);
        setIsGenerateModalOpen(false);
        fetchPayslips();
      } else {
        alert("Failed to generate payroll.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkPaid = async (id: number) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/payroll/${id}/pay`, {
        method: 'PUT'
      });

      if (res.ok) {
        fetchPayslips();
      } else {
        alert("Failed to mark as paid.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status.toLowerCase() === 'paid') {
      return <Badge className="bg-emerald-500 hover:bg-emerald-600 font-semibold text-[10px] uppercase">Paid</Badge>;
    }
    return <Badge className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-[10px] uppercase">Draft</Badge>;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const getMonthName = (monthNum: number) => {
    const date = new Date();
    date.setMonth(monthNum - 1);
    return date.toLocaleString('default', { month: 'long' });
  };

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Payroll</h1>
          <p className="text-slate-500 text-sm">Manage compensation and payslips.</p>
        </div>

        {(role === 'admin' || role === 'hr') && (
          <Dialog open={isGenerateModalOpen} onOpenChange={setIsGenerateModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs gap-1 h-8 rounded-lg">
                <Receipt className="h-4 w-4" /> Run Payroll
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8">
              <DialogHeader className="mb-2">
                <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-indigo-600" />
                  Generate Payslips
                </DialogTitle>
                <DialogDescription className="text-slate-500 text-sm">
                  Select month and year to process payroll.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleGeneratePayroll} className="flex flex-col gap-5 mt-2">
                <div className="flex gap-4">
                  <div className="flex flex-col gap-1.5 flex-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Month</label>
                    <Input type="number" min="1" max="12" value={genMonth} onChange={e => setGenMonth(e.target.value as any)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm px-3" />
                  </div>
                  <div className="flex flex-col gap-1.5 flex-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Year</label>
                    <Input type="number" min="2020" max="2100" value={genYear} onChange={e => setGenYear(e.target.value as any)} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm px-3" />
                  </div>
                </div>
                <div className="flex gap-3 mt-2 w-full">
                  <Button type="button" variant="outline" onClick={() => setIsGenerateModalOpen(false)} className="flex-1 text-sm font-semibold h-11 rounded-xl shadow-sm transition-all active:scale-[0.98]">
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 text-sm font-semibold h-11 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl shadow-md transition-all active:scale-[0.98]">
                    Generate
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <Card className="shadow-sm border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500" />
          <CardContent className="p-3.5 flex flex-col gap-1.5 pl-5">
            <div className="flex justify-between items-center">
              <p className="text-xs text-slate-500 font-semibold">Latest Net Pay</p>
              <CreditCard className="h-4 w-4 text-slate-400" />
            </div>
            <p className="text-xl font-bold text-slate-800 tracking-tight">
              {payslips.length > 0 ? formatCurrency(payslips[0].netSalary) : '$0.00'}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />
          <CardContent className="p-3.5 flex flex-col gap-1.5 pl-5">
            <div className="flex justify-between items-center">
              <p className="text-xs text-slate-500 font-semibold">Status</p>
              <FileText className="h-4 w-4 text-slate-400" />
            </div>
            <p className="text-sm font-bold text-slate-800 tracking-tight mt-1">
              {payslips.length > 0 ? (
                payslips[0].status === 'Paid' ? <span className="text-emerald-600 flex items-center gap-1"><CheckCircle2 className="h-4 w-4"/> Disbursed</span> : <span className="text-amber-600">Processing</span>
              ) : 'No Data'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm border-slate-100">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-sm font-bold">Payslip History</CardTitle>
          <CardDescription className="text-xs">View and download your salary slips.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading payroll...</div>
          ) : payslips.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs font-medium">No payslips available.</div>
          ) : (
            <div className="flex flex-col divide-y divide-slate-100">
              {payslips.map((slip) => (
                <div key={slip.id} className="p-4 flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <div className="flex flex-col gap-0.5">
                      <p className="text-sm font-bold text-slate-800">
                        {getMonthName(slip.month)} {slip.year}
                      </p>
                      {slip.employeeName && (
                        <p className="text-[10px] font-medium text-slate-500">{slip.employeeName}</p>
                      )}
                    </div>
                    {getStatusBadge(slip.status)}
                  </div>

                  <div className="bg-slate-50 rounded-lg p-3 grid grid-cols-2 gap-y-2 text-xs">
                    <div className="text-slate-500">Basic Salary</div>
                    <div className="text-right font-medium text-slate-800">{formatCurrency(slip.basicSalary)}</div>
                    
                    <div className="text-slate-500">Allowances</div>
                    <div className="text-right font-medium text-emerald-600">+{formatCurrency(slip.allowances)}</div>
                    
                    <div className="text-slate-500">Deductions</div>
                    <div className="text-right font-medium text-rose-600">-{formatCurrency(slip.deductions)}</div>
                    
                    <div className="col-span-2 border-t border-slate-200 mt-1 pt-2 flex justify-between">
                      <span className="font-bold text-slate-800">Net Pay</span>
                      <span className="font-bold text-indigo-600">{formatCurrency(slip.netSalary)}</span>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 mt-1">
                    {(role === 'admin' || role === 'hr') && slip.status === 'Draft' && (
                      <Button onClick={() => handleMarkPaid(slip.id)} size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] h-7 px-3 rounded">
                        Mark Paid
                      </Button>
                    )}
                    <Button variant="outline" size="sm" className="text-[10px] h-7 px-3 rounded gap-1">
                      <Download className="h-3 w-3" /> Download PDF
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
