
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Users,
  BookCheck,
  Clock,
  ArrowUp,
  Check,
  TrendingUp,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { PlaceHolderImages } from '@/lib/placeholder-images';

// --- Mock Data ---
const dashboardData = {
  stats: [
    {
      title: 'المتعلمون النشطون',
      value: '120',
      icon: Users,
      trend: '+12%',
      trendColor: 'text-green-600',
    },
    {
      title: 'معدل إكمال الدورات',
      value: '85%',
      icon: BookCheck,
      trend: '+3%',
      trendColor: 'text-green-600',
    },
    {
      title: 'الطلبات المعلقة',
      value: '3',
      icon: Clock,
      trend: '!',
      trendColor: 'text-orange-500',
      highlight: true,
    },
  ],
  learningActivity: [
    { day: 'السبت', hours: 10 },
    { day: 'الأحد', hours: 15 },
    { day: 'الإثنين', hours: 12 },
    { day: 'الثلاثاء', hours: 22 },
    { day: 'الأربعاء', hours: 25 },
    { day: 'الخميس', hours: 30 },
    { day: 'الجمعة', hours: 18 },
  ],
  recentRequests: [
    {
      id: 'req1',
      userName: 'فاطمة الزهراء',
      userAvatar: PlaceHolderImages.find(img => img.id === 'user-avatar-2')?.imageUrl,
      courseName: 'مقدمة في القيادة الفعالة',
    },
    {
      id: 'req2',
      userName: 'خالد الغامدي',
      userAvatar: PlaceHolderImages.find(img => img.id === 'user-avatar-3')?.imageUrl,
      courseName: 'التفكير التصميمي للمبتكرين',
    },
    {
      id: 'req3',
      userName: 'نورة السبيعي',
      userAvatar: PlaceHolderImages.find(img => img.id === 'user-avatar-4')?.imageUrl,
      courseName: 'أساسيات JavaScript الحديثة',
    },
  ],
  trendingCourses: [
    {
      id: 'c1',
      title: 'أساسيات JavaScript الحديثة',
      thumbnailUrl: PlaceHolderImages.find(img => img.id === 'course-thumb-js')?.imageUrl,
      imageHint: PlaceHolderImages.find(img => img.id === 'course-thumb-js')?.imageHint,
    },
    {
      id: 'c2',
      title: 'مقدمة في القيادة الفعالة',
      thumbnailUrl: PlaceHolderImages.find(img => img.id === 'course-thumb-leadership')?.imageUrl,
      imageHint: PlaceHolderImages.find(img => img.id === 'course-thumb-leadership')?.imageHint,
    },
     {
      id: 'c3',
      title: 'التفكير التصميمي للمبتكرين',
      thumbnailUrl: PlaceHolderImages.find(img => img.id === 'course-thumb-design')?.imageUrl,
      imageHint: PlaceHolderImages.find(img => img.id === 'course-thumb-design')?.imageHint,
    },
  ],
};
// --- End Mock Data ---

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const adminName = user ? user.name.split(' ')[0] : 'Admin';

  return (
    <div className="flex flex-col gap-8 p-4 sm:p-8">
      {/* Hero Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          صباح الخير، {adminName}
        </h1>
        <p className="text-lg text-muted-foreground">
          إليك ما يحدث في منصتك اليوم.
        </p>
      </div>

      {/* Section A: KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {dashboardData.stats.map((stat) => (
          <Card
            key={stat.title}
            className={`rounded-2xl border-slate-100 bg-white ${stat.highlight ? 'border-primary border-2' : ''}`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{stat.value}</div>
              <p className={`text-xs ${stat.trendColor} flex items-center`}>
                {stat.trend !== '!' && <ArrowUp className="h-4 w-4 ml-1" />}
                {stat.trend}
                {stat.trend !== '!' && <span className="text-muted-foreground mr-1">عن الشهر الماضي</span>}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Section B-1: Visual Analytics */}
        <Card className="lg:col-span-2 rounded-2xl border-slate-100 bg-white">
          <CardHeader>
            <CardTitle>نشاط التعلم</CardTitle>
            <CardDescription>ساعات التعلم خلال آخر 7 أيام.</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] w-full p-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboardData.learningActivity} margin={{ top: 5, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                 <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: 'var(--radius)', 
                    border: '1px solid hsl(var(--border))',
                    backgroundColor: 'hsl(var(--background))' 
                  }} 
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="hours" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorHours)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Section B-2: Quick Approval */}
        <Card className="rounded-2xl border-slate-100 bg-white">
          <CardHeader>
            <CardTitle>الطلبات الحديثة</CardTitle>
            <CardDescription>آخر 3 طلبات تحتاج لموافقتك.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {dashboardData.recentRequests.map(req => (
              <div key={req.id} className="flex items-center gap-4">
                <Avatar className="h-10 w-10">
                    <AvatarImage src={req.userAvatar} />
                    <AvatarFallback>{req.userName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">{req.userName}</p>
                  <p className="text-xs text-muted-foreground truncate">{req.courseName}</p>
                </div>
                <Button variant="ghost" size="icon">
                  <Check className="h-5 w-5 text-green-600" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

       {/* Section C: Engagement */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center">
            <TrendingUp className="ml-2 h-6 w-6 text-primary" />
            الدورات الأكثر رواجاً
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dashboardData.trendingCourses.map(course => (
                <Card key={course.id} className="rounded-2xl border-slate-100 bg-white overflow-hidden group">
                     <div className="relative h-40 w-full">
                        <Image
                            src={course.thumbnailUrl!}
                            alt={course.title}
                            fill
                            className="object-cover transition-transform group-hover:scale-105"
                            data-ai-hint={course.imageHint}
                        />
                    </div>
                    <CardHeader>
                        <CardTitle className="text-lg">{course.title}</CardTitle>
                    </CardHeader>
                </Card>
            ))}
        </div>
      </div>
    </div>
  );
}

    