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
  ClipboardList,
  ArrowUp,
  TrendingUp,
  Bell,
  LucideIcon,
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
import { useAuth } from '@/hooks/use-auth';
import {
  dashboardData,
  expiringCerts,
  topLearners,
  trainingTarget,
} from '@/lib/mock-data';
import { TrainingGoalCard } from '@/components/dashboard/training-goal-card';

const icons: { [key: string]: LucideIcon } = {
  users: Users,
  clipboardList: ClipboardList,
};

// --- Components ---

function KpiCard({
  title,
  value,
  icon,
  trend,
  trendColor,
  highlight,
}: {
  title: string;
  value: string;
  icon: string;
  trend: string;
  trendColor: string;
  highlight?: boolean;
}) {
  const Icon = icons[icon];
  return (
    <Card
      className={`rounded-2xl border-slate-100 bg-white ${highlight ? 'border-primary border-2' : 'shadow-sm'}`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {Icon && <Icon className="h-6 w-6 text-muted-foreground" />}
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold">{value}</div>
        <p className={`text-xs ${trendColor} flex items-center`}>
          {trend !== '!' && <ArrowUp className="h-4 w-4 ml-1" />}
          {trend}
          <span className="text-muted-foreground mr-1">عن الشهر الماضي</span>
        </p>
      </CardContent>
    </Card>
  );
}

function LearningActivityChart() {
  return (
    <Card className="rounded-2xl border-slate-100 bg-white shadow-sm lg:col-span-3">
      <CardHeader>
        <CardTitle>نشاط التعلم</CardTitle>
        <CardDescription>
          مخطط زمني لساعات التعلم خلال آخر 7 أيام.
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[250px] w-full p-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={dashboardData.learningActivity}
            margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="hsl(var(--primary))"
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor="hsl(var(--primary))"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 'var(--radius)',
                border: '1px solid hsl(var(--border))',
                backgroundColor: 'hsl(var(--background))',
              }}
              labelStyle={{ fontWeight: 'bold' }}
            />
            <Area
              type="monotone"
              dataKey="hours"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorHours)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

function TopPerformers() {
  const rankColors: { [key: number]: string } = {
    1: 'ring-yellow-400',
    2: 'ring-slate-300',
    3: 'ring-amber-600',
  };

  return (
    <Card className="rounded-2xl border-slate-100 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center">
          <TrendingUp className="h-6 w-6 ml-2 text-primary" />
          النجوم الأسبوعية
        </CardTitle>
        <CardDescription>أفضل المتعلمين أداءً هذا الأسبوع.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {topLearners.map((learner) => (
          <div key={learner.id} className="flex items-center gap-4">
            <p className="font-bold text-lg w-4">{learner.rank}</p>
            <Avatar
              className={`h-11 w-11 ring-2 ring-offset-2 ${rankColors[learner.rank] || 'ring-transparent'}`}
            >
              <AvatarImage src={learner.avatarUrl} />
              <AvatarFallback>{learner.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-sm font-medium">{learner.name}</p>
              <p className="text-xs text-muted-foreground">
                {learner.points.toLocaleString()} نقطة
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function ComplianceRadar() {
  return (
    <Card className="rounded-2xl border-slate-100 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center text-orange-600">
          <Bell className="h-6 w-6 ml-2" />
          رادار الامتثال
        </CardTitle>
        <CardDescription>
          شهادات إلزامية ستنتهي صلاحيتها قريبًا.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {expiringCerts.map((cert) => (
          <div key={cert.userId} className="flex items-center gap-4">
            <Avatar className="h-11 w-11">
              <AvatarImage src={cert.userAvatar} />
              <AvatarFallback>{cert.userName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-sm font-medium">{cert.userName}</p>
              <p className="text-xs text-muted-foreground truncate">
                {cert.courseName}
              </p>
              <p className="text-xs font-semibold text-orange-500">
                تنتهي في: {cert.expiryDate}
              </p>
            </div>
            <Button variant="outline" size="sm">
              <Bell className="h-4 w-4 ml-1" />
              إشعار
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// --- Page ---
export default function AdminDashboardPage() {
  const { user } = useAuth();
  const adminName = user ? user.name.split(' ')[0] : 'Admin';

  return (
    <div className="flex flex-col gap-8">
      {/* Hero Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          صباح الخير، {adminName}
        </h1>
        <p className="text-lg text-muted-foreground">
          إليك ما يحدث في منصتك اليوم.
        </p>
      </div>

      {/* Section A: The "Pulse" (KPIs) */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {dashboardData.stats.map((stat) => (
          <KpiCard key={stat.title} {...stat} />
        ))}
        <TrainingGoalCard data={trainingTarget} />
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Section B: Visual Analytics */}
        <LearningActivityChart />
      </div>

      {/* Section C: People & Risks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopPerformers />
        <ComplianceRadar />
      </div>
    </div>
  );
}
