'use client';

import { useState } from 'react';
import { mockRecognitions } from '../../../lib/mock-data/recognition';
import { Card, CardContent, CardHeader } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Heart, MessageCircle, Share2, Award, Zap, Users, Target, ThumbsUp, Star } from 'lucide-react';
import { useRole } from '../../../context/RoleContext';

export default function RecognitionPage() {
  const { role } = useRole();
  const [filter, setFilter] = useState('all');

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'excellence': return <Award className="h-4 w-4 text-amber-500" />;
      case 'team-player': return <Users className="h-4 w-4 text-blue-500" />;
      case 'innovation': return <Zap className="h-4 w-4 text-purple-500" />;
      case 'customer-focus': return <Target className="h-4 w-4 text-rose-500" />;
      case 'leadership': return <Star className="h-4 w-4 text-indigo-500" />;
      default: return <ThumbsUp className="h-4 w-4 text-slate-500" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'excellence': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'team-player': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'innovation': return 'bg-purple-50 text-purple-700 border-purple-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 max-w-[430px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kudos Board</h1>
          <p className="text-sm text-muted-foreground">Celebrate team achievements.</p>
        </div>
        <Button size="sm" className="bg-rose-500 hover:bg-rose-600 shadow-md">
          Give Kudos
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <Badge 
          variant={filter === 'all' ? 'default' : 'outline'} 
          className="cursor-pointer whitespace-nowrap"
          onClick={() => setFilter('all')}
        >
          All Activity
        </Badge>
        <Badge 
          variant={filter === 'received' ? 'default' : 'outline'} 
          className="cursor-pointer whitespace-nowrap"
          onClick={() => setFilter('received')}
        >
          Received
        </Badge>
        <Badge 
          variant={filter === 'given' ? 'default' : 'outline'} 
          className="cursor-pointer whitespace-nowrap"
          onClick={() => setFilter('given')}
        >
          Given
        </Badge>
      </div>

      <div className="space-y-4">
        {mockRecognitions.map((recognition) => (
          <Card key={recognition.id} className="overflow-hidden border-slate-200 shadow-sm">
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-sm">
                    {recognition.toEmployeeName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{recognition.toEmployeeName}</p>
                    <p className="text-[10px] text-slate-500">From {recognition.fromEmployeeName}</p>
                  </div>
                </div>
                <Badge variant="outline" className={`flex items-center gap-1 ${getCategoryColor(recognition.category)}`}>
                  {getCategoryIcon(recognition.category)}
                  <span className="capitalize">{recognition.category.replace('-', ' ')}</span>
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-2 space-y-4">
              <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-700 leading-relaxed italic border border-slate-100">
                "{recognition.message}"
              </div>
              
              <div className="flex items-center justify-between pt-2">
                <p className="text-[10px] text-slate-400">
                  {new Date(recognition.createdAt).toLocaleDateString()}
                </p>
                <div className="flex items-center gap-3">
                  <button className={`flex items-center gap-1 text-xs font-medium transition-colors ${recognition.liked ? 'text-rose-500' : 'text-slate-500 hover:text-slate-700'}`}>
                    <Heart className={`h-4 w-4 ${recognition.liked ? 'fill-current' : ''}`} />
                    <span>{recognition.likes}</span>
                  </button>
                  <button className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700 transition-colors">
                    <MessageCircle className="h-4 w-4" />
                    <span>{recognition.comments}</span>
                  </button>
                  <button className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700 transition-colors">
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
