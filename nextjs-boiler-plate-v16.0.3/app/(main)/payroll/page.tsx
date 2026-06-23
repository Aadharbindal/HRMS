'use client';
import { useState, useEffect } from 'react';
import { useRole } from '@/context/RoleContext';
import { mockPayrollRecords } from '@/lib/mock-data/payroll';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  CreditCard, FileText, Download, TrendingUp, DollarSign, FileCheck, CheckCircle2, ChevronRight, Award, Landmark
} from 'lucide-react';
import { PayrollRecord } from '@/types';

export default function PayrollPage() {
  const { role } = useRole();
  const [records, setRecords] = useState<PayrollRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<PayrollRecord | null>(null);
  const [isPayslipOpen, setIsPayslipOpen] = useState(false);
  const [payrollStatus, setPayrollStatus] = useState<'draft' | 'processing' | 'approved' | 'paid'>('draft');

  useEffect(() => {
    // Timeout to simulate fetch and avoid synchronous setState in effect
    const timer = setTimeout(() => {
      setRecords(mockPayrollRecords);
      if (mockPayrollRecords.length > 0) {
        setPayrollStatus(mockPayrollRecords[0].status);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const openPayslip = (record: PayrollRecord) => {
    setSelectedRecord(record);
    setIsPayslipOpen(true);
  };

  const handleProcessPayroll = () => {
    if (payrollStatus === 'draft') {
      setPayrollStatus('processing');
    } else if (payrollStatus === 'processing') {
      setPayrollStatus('approved');
    } else if (payrollStatus === 'approved') {
      setPayrollStatus('paid');
      // Update local records
      setRecords(prev => prev.map((r, idx) => idx === 0 ? { ...r, status: 'paid' } : r));
    }
  };

  const handleDownload = (period: string) => {
    alert(`Downloading Payslip_${period.replace(' ', '_')}.pdf...`);
  };

  return (
    <div className="p-4 flex flex-col gap-4">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Payroll & Tax</h1>
        <p className="text-slate-500 text-sm">View salary slips, tax compliance, and structure.</p>
      </div>

      {role === 'employee' ? (
        <>
          {/* Employee Salary Quick Summary Card */}
          {records.length > 0 && (
            <Card className="bg-gradient-to-r from-teal-700 to-teal-600 text-white border-none shadow-md">
              <CardContent className="p-5 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-teal-100 text-xs font-semibold">Last Net Payout</p>
                    <p className="text-3xl font-extrabold tracking-tight mt-1 tabular-nums">
                      ${records.find(r => r.status === 'paid')?.netPay.toLocaleString() || '0.00'}
                    </p>
                  </div>
                  <Badge className="bg-teal-500/30 text-teal-50 border-teal-400/50 border text-[10px] uppercase font-bold tracking-wide">
                    Direct Deposited
                  </Badge>
                </div>
                <div className="flex justify-between items-center text-xs text-teal-100 border-t border-teal-500/40 pt-3">
                  <span>Pay Date: {records.find(r => r.status === 'paid')?.payDate || '--'}</span>
                  <span>Period: {records.find(r => r.status === 'paid')?.payPeriod || '--'}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payslip History Checklist */}
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Payslips</CardTitle>
              <CardDescription className="text-xs">Your official generated monthly earnings</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col divide-y divide-slate-100">
                {records.map((rec) => (
                  <div key={rec.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="bg-teal-50 p-2 rounded-lg">
                        <Landmark className="h-5 w-5 text-teal-600" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">{rec.payPeriod}</p>
                        <p className="text-[10px] text-slate-500 font-medium">Net Payout: ${rec.netPay.toLocaleString()}</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleDownload(rec.payPeriod)} className="h-8 w-8 text-slate-500 hover:text-slate-800">
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openPayslip(rec)} className="text-xs h-8 font-medium">
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tax Compliance Forms Section */}
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold">Compliance & Forms</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5 text-teal-600" />
                  <div>
                    <p className="text-xs font-bold text-slate-800">W-4 Form Adjustment</p>
                    <p className="text-[10px] text-slate-400 font-medium">Submitted &amp; Lock-in Verified</p>
                  </div>
                </div>
                <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 text-[10px] uppercase font-bold">
                  Active
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-slate-400" />
                  <div>
                    <p className="text-xs font-bold text-slate-800">Tax Declaration 2026</p>
                    <p className="text-[10px] text-slate-400 font-medium">Rent receipts &amp; health insurance</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="text-xs h-7 text-slate-600 font-medium">
                  Upload
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {/* Manager / Admin Payroll Board */}
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-4 border-b">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-sm font-bold">Active Payroll Cycle</CardTitle>
                  <CardDescription className="text-xs">Period: June 2026</CardDescription>
                </div>
                <Badge variant="outline" className="capitalize font-bold text-[10px] tracking-wide px-2 py-0.5">
                  {payrollStatus}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-4 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3 rounded-xl border">
                  <p className="text-xs text-slate-500 font-medium">Gross Payroll</p>
                  <p className="text-xl font-bold text-slate-800 mt-1">$12,000</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border">
                  <p className="text-xs text-slate-500 font-medium">Total Deductions</p>
                  <p className="text-xl font-bold text-slate-800 mt-1">$2,330</p>
                </div>
              </div>

              {/* Step Process Run Buttons */}
              <div className="mt-2">
                {payrollStatus === 'paid' ? (
                  <div className="bg-teal-50 p-3 rounded-xl border border-teal-100 flex items-center gap-2 text-teal-800 text-xs font-semibold">
                    <CheckCircle2 className="h-5 w-5 text-teal-600 flex-shrink-0" />
                    <span>Payroll has been successfully processed and paid for June 2026.</span>
                  </div>
                ) : (
                  <Button onClick={handleProcessPayroll} className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs h-9">
                    {payrollStatus === 'draft' && 'Start Processing Run'}
                    {payrollStatus === 'processing' && 'Approve & Lock Run'}
                    {payrollStatus === 'approved' && 'Disburse Funds / Pay Payout'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Payroll Auditing list */}
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Employee Salary Runs</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col divide-y divide-slate-100">
                <div className="p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800">Alice Johnson</p>
                    <p className="text-[10px] text-slate-500">June 2026 • US Structure</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-800">$9,670</p>
                    <p className="text-[10px] text-slate-400 font-medium">Net salary</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Payslip Details Modal */}
      {selectedRecord && (
        <Dialog open={isPayslipOpen} onOpenChange={setIsPayslipOpen}>
          <DialogContent className="max-w-[400px] rounded-2xl overflow-y-auto max-h-[90vh]">
            <DialogHeader className="border-b pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <DialogTitle className="text-base font-extrabold text-slate-800">Payslip Slip</DialogTitle>
                  <DialogDescription className="text-xs mt-0.5">{selectedRecord.payPeriod}</DialogDescription>
                </div>
                <div className="bg-teal-50 px-2 py-1 rounded text-teal-800 font-bold text-xs capitalize">
                  {selectedRecord.status}
                </div>
              </div>
            </DialogHeader>

            <div className="flex flex-col gap-4 pt-4 text-xs">
              {/* Employee Header */}
              <div className="grid grid-cols-2 gap-4 border-b pb-4 text-[11px] text-slate-500 font-medium">
                <div>
                  <p className="font-bold text-slate-800">Sync HR Ltd.</p>
                  <p>100 Pine Street</p>
                  <p>New York, NY 10005</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-800">Alice Johnson</p>
                  <p>ID: EMP001</p>
                  <p>Tax Class: Single</p>
                </div>
              </div>

              {/* Earnings Table */}
              <div>
                <p className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-2">Earnings</p>
                <div className="flex flex-col gap-1.5 bg-slate-50 p-2.5 rounded-lg border">
                  {selectedRecord.earnings.map((e, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-slate-600">{e.label}</span>
                      <span className="font-semibold text-slate-800">${e.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deductions Table */}
              <div>
                <p className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-2">Deductions</p>
                <div className="flex flex-col gap-1.5 bg-slate-50 p-2.5 rounded-lg border">
                  {selectedRecord.deductions.map((d, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-slate-600">{d.label}</span>
                      <span className="font-semibold text-slate-800">${d.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pay Split calculations */}
              <div className="border-t pt-4 flex flex-col gap-2">
                <div className="flex justify-between text-slate-600 font-medium">
                  <span>Gross Pay</span>
                  <span>${selectedRecord.grossPay.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600 font-medium">
                  <span>Total Deductions</span>
                  <span>-${selectedRecord.totalDeductions.toLocaleString()}</span>
                </div>
                <div className="flex justify-between bg-teal-50 text-teal-800 font-extrabold text-sm p-2.5 rounded-lg border border-teal-100">
                  <span>Net Payout</span>
                  <span>${selectedRecord.netPay.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <DialogFooter className="mt-4 border-t pt-4">
              <Button variant="outline" onClick={() => setIsPayslipOpen(false)} className="text-xs h-9">
                Close
              </Button>
              <Button onClick={() => handleDownload(selectedRecord.payPeriod)} className="bg-teal-600 hover:bg-teal-700 text-xs h-9 text-white gap-1.5">
                <Download className="h-4 w-4" /> Download PDF
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
