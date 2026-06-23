'use client';

import { useState } from 'react';
import { mockAnnouncements } from '../../../lib/mock-data/announcements';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Megaphone, FileText, Heart, MessageCircle, Eye, CheckCircle2, AlertCircle } from 'lucide-react';
import { useRole } from '../../../context/RoleContext';

export default function AnnouncementsPage() {
  const { role } = useRole();

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-rose-500 text-white border-rose-600';
      case 'high': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'medium': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'policy': return <FileText className="h-4 w-4" />;
      case 'hr-update': return <AlertCircle className="h-4 w-4" />;
      default: return <Megaphone className="h-4 w-4" />;
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 max-w-[430px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notice Board</h1>
          <p className="text-sm text-muted-foreground">Company updates & policies.</p>
        </div>
      </div>

      <div className="space-y-4 mt-2">
        {mockAnnouncements.map((announcement) => (
          <Card key={announcement.id} className="overflow-hidden border-slate-200">
            <CardHeader className="p-4 pb-2 bg-slate-50/50">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`text-[10px] uppercase px-1.5 py-0 h-4 ${getPriorityColor(announcement.priority)}`}>
                      {announcement.priority}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
                      {getCategoryIcon(announcement.category)}
                      {announcement.category}
                    </span>
                  </div>
                  <CardTitle className="text-base font-bold leading-tight mt-1">{announcement.title}</CardTitle>
                </div>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-2">
                By <span className="font-semibold text-slate-700">{announcement.authorName}</span> • {new Date(announcement.publishedAt).toLocaleDateString()}
              </p>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <p className="text-sm text-slate-700 leading-relaxed">
                {announcement.content}
              </p>
              
              {announcement.attachmentUrl && (
                <div className="mt-2 p-2 bg-blue-50 border border-blue-100 rounded-md flex items-center justify-between">
                  <div className="flex items-center gap-2 text-blue-700 text-sm font-medium">
                    <FileText className="h-4 w-4" />
                    <span>View Attachment</span>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 text-blue-700 hover:bg-blue-100">Open</Button>
                </div>
              )}
            </CardContent>
            <CardFooter className="p-3 bg-slate-50 border-t flex items-center justify-between">
              <div className="flex items-center gap-4 text-slate-500">
                <div className="flex items-center gap-1 text-xs">
                  <Eye className="h-3.5 w-3.5" /> {announcement.views}
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Heart className="h-3.5 w-3.5" /> {announcement.likes}
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <MessageCircle className="h-3.5 w-3.5" /> {announcement.comments}
                </div>
              </div>
              
              {announcement.category === 'policy' && (
                <Button 
                  size="sm" 
                  variant={announcement.acknowledged ? 'secondary' : 'default'}
                  className={`h-7 text-xs ${announcement.acknowledged ? 'bg-green-50 text-green-700 hover:bg-green-100' : ''}`}
                  disabled={announcement.acknowledged}
                >
                  {announcement.acknowledged ? (
                    <><CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Acknowledged</>
                  ) : (
                    'Acknowledge'
                  )}
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
