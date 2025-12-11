import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, CheckCircle, Star } from 'lucide-react';
import { mockCurrentUser, mockCourses } from '@/lib/mock-data';

export function StatsCards() {
  const stats = [
    {
      title: 'الدورات قيد التقدم',
      value: mockCourses.filter(c => c.progress > 0 && c.progress < 100).length,
      icon: Activity,
      color: 'text-primary',
    },
    {
      title: 'الدورات المكتملة',
      value: mockCourses.filter(c => c.progress === 100).length,
      icon: CheckCircle,
      color: 'text-accent-default',
    },
    {
      title: 'النقاط المكتسبة',
      value: mockCurrentUser.points,
      icon: Star,
      color: 'text-yellow-500',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.title} className="rounded-2xl border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <stat.icon className={`h-5 w-5 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stat.value.toLocaleString('ar')}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
