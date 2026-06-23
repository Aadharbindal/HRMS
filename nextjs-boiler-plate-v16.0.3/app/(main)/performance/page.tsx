'use client';

import { useState } from 'react';
import { mockGoals, mockPerformanceReviews, mockFeedback } from '../../../lib/mock-data/performance';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Progress } from '../../../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Goal, Target, Star, MessageSquare, Plus, Award } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { useRole } from '../../../context/RoleContext';

export default function PerformancePage() {
  const { role } = useRole();
  const [activeTab, setActiveTab] = useState('goals');

  return (
    <div className="flex flex-col gap-4 p-4 max-w-[430px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Performance</h1>
          <p className="text-sm text-muted-foreground">Manage goals, reviews, and feedback.</p>
        </div>
        {(role === 'manager' || role === 'hr') && (
          <Button size="icon" className="h-8 w-8 rounded-full">
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
        </TabsList>

        <TabsContent value="goals" className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Current Goals</h2>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-200">
              Q3 2026
            </Badge>
          </div>

          {mockGoals.map((goal) => (
            <Card key={goal.id} className="overflow-hidden">
              <CardHeader className="pb-3 border-b bg-slate-50/50">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <Target className="h-4 w-4 text-primary" />
                      {goal.title}
                    </CardTitle>
                    <CardDescription className="text-xs line-clamp-1">{goal.description}</CardDescription>
                  </div>
                  <Badge variant={goal.status === 'on-track' ? 'default' : goal.status === 'in-progress' ? 'secondary' : 'outline'}>
                    {goal.status.replace('-', ' ')}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">Overall Progress</span>
                    <span className="font-bold">{goal.progress}%</span>
                  </div>
                  <Progress value={goal.progress} className="h-2" />
                </div>
                <div className="space-y-2 pt-2 border-t border-dashed">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Key Results</p>
                  {goal.keyResults.map((kr) => (
                    <div key={kr.id} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">{kr.title}</span>
                        <span className="font-medium">{kr.currentValue} / {kr.targetValue} {kr.unit}</span>
                      </div>
                      <Progress value={(kr.currentValue / kr.targetValue) * 100} className={`h-1.5 bg-slate-100 ${kr.completed ? 'text-green-500' : 'text-primary'}`} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4 mt-4">
          {mockPerformanceReviews.map((review) => (
            <Card key={review.id} className="border-t-4 border-t-primary">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{review.period} Review</CardTitle>
                    <CardDescription className="capitalize">{review.reviewType} Assessment</CardDescription>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="h-5 w-5 fill-current" />
                      <span className="text-xl font-bold">{review.overallRating.toFixed(1)}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase">Overall Rating</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {review.categoryRatings.map((cat, idx) => (
                    <div key={idx} className="bg-slate-50 p-2 rounded-md border flex flex-col items-center justify-center text-center">
                      <span className="text-xs text-slate-500 mb-1">{cat.category}</span>
                      <span className="text-sm font-semibold">{cat.rating} / {cat.maxRating}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <Award className="h-4 w-4 text-green-500" /> Strengths
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {review.strengths.map((s, i) => (
                      <Badge key={i} variant="secondary" className="bg-green-50 text-green-700 hover:bg-green-100">{s}</Badge>
                    ))}
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <h4 className="text-xs font-semibold text-blue-800 mb-1 uppercase tracking-wider">Manager Recommendations</h4>
                  <p className="text-sm text-blue-900">{review.recommendations}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="feedback" className="space-y-4 mt-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold">Continuous Feedback</h2>
            <Button variant="outline" size="sm" className="h-8">Request Feedback</Button>
          </div>
          {mockFeedback.map((feedback) => (
            <div key={feedback.id} className="p-4 bg-white rounded-xl border shadow-sm space-y-3 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-indigo-400"></div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                    {feedback.fromEmployeeName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{feedback.fromEmployeeName}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{feedback.type} feedback • {new Date(feedback.submittedAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-3 w-3 ${i < feedback.rating ? 'text-amber-400 fill-current' : 'text-slate-200'}`} />
                  ))}
                </div>
              </div>
              <div className="bg-slate-50 p-3 rounded-md text-sm text-slate-700 border border-slate-100 relative">
                <MessageSquare className="absolute -top-2 left-4 h-4 w-4 fill-slate-50 text-slate-200" />
                <p className="italic leading-relaxed">{feedback.content}</p>
              </div>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
