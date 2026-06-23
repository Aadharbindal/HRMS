'use client';

import { useState } from 'react';
import { mockTeamMembers } from '../../../lib/mock-data/team';
import { Card, CardContent } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { Search, Mail, MapPin, MoreVertical, Briefcase, PlusCircle, CheckCircle2, Clock } from 'lucide-react';
import { useRole } from '../../../context/RoleContext';

export default function TeamPage() {
  const { role } = useRole();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTeam = mockTeamMembers.filter(member => 
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    member.designation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-4 p-4 max-w-[430px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Team</h1>
          <p className="text-sm text-muted-foreground">Manage your direct reports.</p>
        </div>
        {(role === 'manager' || role === 'hr' || role === 'admin') && (
          <Button size="icon" className="h-8 w-8 rounded-full shadow-sm bg-blue-600 hover:bg-blue-700">
            <PlusCircle className="h-4 w-4" />
          </Button>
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
        {filteredTeam.map((member) => (
          <Card key={member.id} className="overflow-hidden border-slate-200">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex gap-3">
                  <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-lg shadow-inner">
                    {member.avatar}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 leading-tight">{member.name}</h3>
                    <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                      <Briefcase className="h-3 w-3" /> {member.designation}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 border-slate-200 text-slate-600">
                        {member.department}
                      </Badge>
                      {member.status === 'active' ? (
                        <span className="text-[10px] font-medium text-green-600 flex items-center gap-1 bg-green-50 px-1.5 rounded">
                          <CheckCircle2 className="h-3 w-3" /> Active
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-600 flex items-center gap-1 bg-amber-50 px-1.5 rounded">
                          <Clock className="h-3 w-3" /> On Leave
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 -mr-2 -mt-2">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 truncate">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{member.email}</span>
                </div>
                <div className="flex items-center gap-1.5 truncate">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{member.location}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {filteredTeam.length === 0 && (
          <div className="p-8 text-center text-slate-500 border rounded-xl border-dashed">
            No team members found.
          </div>
        )}
      </div>
    </div>
  );
}
