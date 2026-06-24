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
import { 
  FileText, Upload, Folder, Trash2, Calendar
} from 'lucide-react';

interface EmployeeDocument {
  id: number;
  employeeId: number;
  employeeName?: string;
  name: string;
  category: string;
  status: string;
  uploadedAt: string;
  fileSize: string;
  fileType: string;
  rejectionReason?: string;
  expiryDate?: string;
}

export default function DocumentsPage() {
  const { role } = useRole();
  const [documents, setDocuments] = useState<EmployeeDocument[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedDoc, setSelectedDoc] = useState<EmployeeDocument | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  
  // Upload States
  const [newDocName, setNewDocName] = useState('');
  const [newDocCategory, setNewDocCategory] = useState('identity');

  const fetchData = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/document`);
      if (res.ok) {
        setDocuments(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [role]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName) return;

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/document`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newDocName.endsWith('.pdf') ? newDocName : `${newDocName}.pdf`,
          category: newDocCategory
        })
      });

      if (res.ok) {
        setNewDocName('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/document/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerify = async (id: number) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/document/${id}/verify`, {
        method: 'PUT'
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async () => {
    if (!selectedDoc || !rejectionReason) return;
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/document/${selectedDoc.id}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectionReason })
      });
      if (res.ok) {
        setIsRejectOpen(false);
        setRejectionReason('');
        setSelectedDoc(null);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge className="bg-emerald-500 hover:bg-emerald-600 font-bold text-[9px] uppercase tracking-wide">Verified</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="font-bold text-[9px] uppercase tracking-wide">Rejected</Badge>;
      case 'uploaded':
        return <Badge className="bg-amber-500 hover:bg-amber-600 font-bold text-[9px] uppercase tracking-wide">Uploaded</Badge>;
      default:
        return <Badge variant="outline" className="text-slate-400 font-bold text-[9px] uppercase tracking-wide">Missing</Badge>;
    }
  };

  return (
    <div className="p-4 flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Documents</h1>
        <p className="text-slate-500 text-sm">Upload identity, tax, and work authorization credentials.</p>
      </div>

      {role === 'employee' ? (
        <>
          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-semibold">Upload Document</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleUpload} className="flex flex-col gap-3 text-xs">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Document Name</label>
                  <Input 
                    placeholder="e.g. Passport_Scan" 
                    value={newDocName} 
                    onChange={e => setNewDocName(e.target.value)} 
                    required 
                    className="text-xs h-9"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3 items-end">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Category</label>
                    <Select value={newDocCategory} onValueChange={(val: any) => setNewDocCategory(val)}>
                      <SelectTrigger className="text-xs h-9">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="identity" className="text-xs">Identity proof</SelectItem>
                        <SelectItem value="tax" className="text-xs">Tax credentials</SelectItem>
                        <SelectItem value="employment" className="text-xs">Employment papers</SelectItem>
                        <SelectItem value="work-auth" className="text-xs">Work Authorization</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button type="submit" className="bg-teal-600 hover:bg-teal-700 text-white text-xs h-9 gap-1.5 font-semibold">
                    <Upload className="h-3.5 w-3.5" /> Submit File
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-slate-100">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-bold">Document Vault</CardTitle>
              <CardDescription className="text-xs">Your uploaded corporate record vault</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                 <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading vault...</div>
              ) : documents.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">
                  Vault is empty.
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-slate-100">
                  {documents.map((doc) => (
                    <div key={doc.id} className="p-4 flex flex-col gap-1.5 hover:bg-slate-50/50 transition-all">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <FileText className="h-5 w-5 text-teal-600" />
                          <div>
                            <p className="text-xs font-bold text-slate-800">{doc.name}</p>
                            <p className="text-[10px] text-slate-500 capitalize">{doc.category} • {doc.fileSize}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(doc.status)}
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(doc.id)} className="h-8 w-8 text-rose-500 hover:text-rose-600 hover:bg-rose-50">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {doc.rejectionReason && (
                        <div className="mt-1 bg-rose-50 border border-rose-100 p-2 rounded text-[11px] text-rose-800 font-medium">
                          <span className="font-bold">Rejection Reason:</span> &quot;{doc.rejectionReason}&quot;
                        </div>
                      )}

                      {doc.expiryDate && (
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                          <Calendar className="h-3 w-3" />
                          <span>Expires: {doc.expiryDate}</span>
                        </div>
                      )}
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
              <CardTitle className="text-sm font-bold">Inbox: Document Approvals</CardTitle>
              <CardDescription className="text-xs">Needs manual verification audits</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">Loading documents...</div>
              ) : documents.filter(d => d.status === 'uploaded').length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs font-medium">
                  All documents audited.
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-slate-100">
                  {documents.filter(d => d.status === 'uploaded').map((doc) => (
                    <div key={doc.id} className="p-4 flex flex-col gap-3">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2.5">
                          <Folder className="h-5 w-5 text-slate-400" />
                          <div>
                            <p className="text-xs font-bold text-slate-800">{doc.name}</p>
                            <p className="text-[10px] text-slate-500 capitalize">{doc.employeeName} • Uploaded at {doc.uploadedAt} • {doc.fileSize}</p>
                          </div>
                        </div>
                        <Badge className="bg-slate-100 text-slate-700 capitalize font-bold text-[10px]">
                          {doc.category}
                        </Badge>
                      </div>

                      <div className="flex gap-2 justify-end">
                        <Button 
                          onClick={() => {
                            setSelectedDoc(doc);
                            setIsRejectOpen(true);
                          }} 
                          variant="ghost" 
                          size="sm" 
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs h-8 px-3"
                        >
                          Reject
                        </Button>
                        <Button 
                          onClick={() => handleVerify(doc.id)} 
                          size="sm" 
                          className="bg-teal-600 hover:bg-teal-700 text-white text-xs h-8 px-3"
                        >
                          Verify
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
              <CardTitle className="text-sm font-bold">Document Audit Trail</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col divide-y divide-slate-100">
                {documents.filter(d => d.status !== 'uploaded').map((doc) => (
                  <div key={doc.id} className="p-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800">{doc.name}</p>
                      <p className="text-[10px] text-slate-500 font-medium capitalize">{doc.employeeName} • {doc.category} • Audited</p>
                    </div>
                    {getStatusBadge(doc.status)}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-rose-600" />
              Reject Document
            </DialogTitle>
            <DialogDescription className="text-slate-500 text-sm">
              State the reason for rejecting this document.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-5 mt-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Reason</label>
              <Input 
                placeholder="e.g. File blurry or expired expiration" 
                value={rejectionReason} 
                onChange={e => setRejectionReason(e.target.value)} 
                required
                className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-rose-500/30 focus-visible:border-rose-500 transition-all rounded-xl shadow-sm px-3"
              />
            </div>
            <div className="flex gap-3 mt-2 w-full">
              <Button variant="outline" onClick={() => setIsRejectOpen(false)} className="flex-1 text-sm font-semibold h-11 rounded-xl shadow-sm transition-all active:scale-[0.98]">
                Cancel
              </Button>
              <Button onClick={handleReject} disabled={!rejectionReason} className="flex-1 text-sm font-semibold h-11 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white rounded-xl shadow-md transition-all active:scale-[0.98]">
                Reject File
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
