'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../../../components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../../../components/ui/dialog';
import { Search, Mail, MapPin, MoreVertical, Briefcase, PlusCircle, CheckCircle2, Clock, UserX, UserCheck } from 'lucide-react';
import { useRole } from '../../../context/RoleContext';
import { fetchWithAuth } from '../../../lib/auth/authService';

interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  department: string;
  designation: string;
  isActive: boolean;
  dateOfJoining: string;
  salary: number;
}

export default function TeamPage() {
  const { role } = useRole();
  const [searchQuery, setSearchQuery] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Employee Form State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newEmp, setNewEmp] = useState({
    firstName: '', lastName: '', email: '', department: '', designation: '', role: 'Employee'
  });
  const [selectedProfileEmployee, setSelectedProfileEmployee] = useState<Employee | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const loadTeam = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/Employee`);
      if (res.ok) {
        const data = await res.json();
        setEmployees(data);
      } else {
        console.error("Failed to load employees");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, []);

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmp.firstName || !newEmp.lastName || !newEmp.email) return;

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/Employee`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEmp)
      });
      if (res.ok) {
        setIsAddModalOpen(false);
        setNewEmp({ firstName: '', lastName: '', email: '', department: '', designation: '', role: 'Employee' });
        loadTeam();
      } else {
        alert("Failed to add employee.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleEmployeeStatus = async (id: number, currentStatus: boolean) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/Employee/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !currentStatus })
      });
      if (res.ok) {
        loadTeam();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTeam = employees.filter(member => 
    `${member.firstName} ${member.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (member.designation && member.designation.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col gap-4 p-4 max-w-[430px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Team</h1>
          <p className="text-sm text-muted-foreground">Manage your direct reports.</p>
        </div>
        {(role === 'manager' || role === 'hr' || role === 'admin') && (
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button size="icon" className="h-8 w-8 rounded-full shadow-sm bg-blue-600 hover:bg-blue-700 text-white">
                <PlusCircle className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8">
              <DialogHeader className="mb-2">
                <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-indigo-600" />
                  Add New Employee
                </DialogTitle>
                <DialogDescription className="text-slate-500 text-sm">
                  Create a new team member account.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddEmployee} className="flex flex-col gap-5 mt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">First Name</label>
                    <Input value={newEmp.firstName} onChange={e => setNewEmp({...newEmp, firstName: e.target.value})} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm px-3" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Last Name</label>
                    <Input value={newEmp.lastName} onChange={e => setNewEmp({...newEmp, lastName: e.target.value})} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm px-3" />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Email</label>
                  <Input type="email" value={newEmp.email} onChange={e => setNewEmp({...newEmp, email: e.target.value})} required className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm px-3" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Department</label>
                    <Input value={newEmp.department} onChange={e => setNewEmp({...newEmp, department: e.target.value})} className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm px-3" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Designation</label>
                    <Input value={newEmp.designation} onChange={e => setNewEmp({...newEmp, designation: e.target.value})} className="text-sm h-11 bg-white/60 border-slate-200 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all rounded-xl shadow-sm px-3" />
                  </div>
                </div>
                <div className="flex gap-3 mt-2 w-full">
                  <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)} className="flex-1 text-sm font-semibold h-11 rounded-xl shadow-sm transition-all active:scale-[0.98]">Cancel</Button>
                  <Button type="submit" className="flex-1 text-sm font-semibold h-11 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl shadow-md transition-all active:scale-[0.98]">Create</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="relative mt-2">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search by name or role..." 
          className="pl-9 bg-white" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="space-y-3 mt-2">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading team...</div>
        ) : filteredTeam.length === 0 ? (
          <div className="p-8 text-center text-slate-500 border rounded-xl border-dashed">
            No team members found.
          </div>
        ) : (
          filteredTeam.map((member) => (
            <Card key={member.id} className="overflow-hidden border-slate-200">
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-lg shadow-inner uppercase">
                      {member.firstName?.[0] || ''}{member.lastName?.[0] || ''}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 leading-tight">
                        {member.firstName} {member.lastName}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                        <Briefcase className="h-3 w-3" /> {member.designation || 'Employee'}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 border-slate-200 text-slate-600">
                          {member.department || 'Unassigned'}
                        </Badge>
                        {member.isActive ? (
                          <span className="text-[10px] font-medium text-green-600 flex items-center gap-1 bg-green-50 px-1.5 rounded">
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-amber-600 flex items-center gap-1 bg-amber-50 px-1.5 rounded">
                            <Clock className="h-3 w-3" /> Inactive
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 -mr-2 -mt-2">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-xs cursor-pointer"
                        onClick={() => {
                          setSelectedProfileEmployee(member);
                          setIsProfileModalOpen(true);
                        }}
                      >
                        View Profile
                      </DropdownMenuItem>
                      {(role === 'admin' || role === 'hr') && (
                        <DropdownMenuItem 
                          className="text-xs cursor-pointer flex items-center justify-between"
                          onClick={() => toggleEmployeeStatus(member.id, member.isActive)}
                        >
                          {member.isActive ? (
                            <><span className="text-amber-600">Deactivate</span> <UserX className="h-3.5 w-3.5 text-amber-600" /></>
                          ) : (
                            <><span className="text-green-600">Activate</span> <UserCheck className="h-3.5 w-3.5 text-green-600" /></>
                          )}
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{member.email}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">Remote</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isProfileModalOpen} onOpenChange={setIsProfileModalOpen}>
        <DialogContent className="max-w-md w-[92%] rounded-[24px] border-white/40 bg-white/80 backdrop-blur-2xl shadow-2xl p-6 sm:p-8">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-indigo-600" />
              Employee Profile
            </DialogTitle>
          </DialogHeader>
          {selectedProfileEmployee && (
            <div className="flex flex-col gap-5 mt-2">
              <div className="flex items-center gap-4 border-b border-slate-200/60 pb-5">
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center text-indigo-700 font-bold text-2xl shadow-inner uppercase border border-white/60">
                  {selectedProfileEmployee.firstName?.[0] || ''}{selectedProfileEmployee.lastName?.[0] || ''}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg tracking-tight">
                    {selectedProfileEmployee.firstName} {selectedProfileEmployee.lastName}
                  </h3>
                  <p className="text-sm text-slate-500 font-medium mt-0.5">
                    {selectedProfileEmployee.designation || 'Employee'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/50 p-3 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Department</p>
                  <p className="font-semibold text-slate-800 mt-1">{selectedProfileEmployee.department || 'Unassigned'}</p>
                </div>
                <div className="bg-white/50 p-3 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Role</p>
                  <p className="font-semibold text-slate-800 mt-1">{selectedProfileEmployee.role || 'Employee'}</p>
                </div>
                <div className="bg-white/50 p-3 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</p>
                  <p className="font-semibold mt-1 text-slate-800">
                    {selectedProfileEmployee.isActive ? (
                      <span className="text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md">Active</span>
                    ) : (
                      <span className="text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-md">Inactive</span>
                    )}
                  </p>
                </div>
                <div className="bg-white/50 p-3 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Joined On</p>
                  <p className="font-semibold text-slate-800 mt-1">
                    {selectedProfileEmployee.dateOfJoining ? new Date(selectedProfileEmployee.dateOfJoining).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                {(role === 'manager' || role === 'hr' || role === 'admin') && (
                  <div className="col-span-2 bg-white/50 p-3 rounded-xl border border-slate-100 mt-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Annual Salary</p>
                    <p className="font-bold text-slate-900 text-lg mt-1">
                      ${selectedProfileEmployee.salary ? selectedProfileEmployee.salary.toLocaleString() : '0'}
                    </p>
                  </div>
                )}
              </div>
              <Button onClick={() => setIsProfileModalOpen(false)} className="w-full text-sm font-semibold h-11 mt-2 bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-white rounded-xl shadow-md transition-all active:scale-[0.98]">
                Close Profile
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
