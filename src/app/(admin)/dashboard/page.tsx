import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAuth } from '@/app/auth/actions';
import { Users, BookCheck, Clock, PlusCircle, UserPlus } from 'lucide-react';

const dashboardStats = {
  activeLearners: 120,
  pendingApprovals: 3,
  completionRate: 85,
};

export default async function AdminDashboardPage() {
  const { user } = await getAuth();
  const adminName = user ? user.split(' ')[0] : 'Admin';

  const stats = [
    {
      title: 'المتعلمون النشطون',
      value: dashboardStats.activeLearners.toLocaleString('ar'),
      icon: Users,
      color: 'text-blue-600',
    },
    {
      title: 'الطلبات المعلقة',
      value: dashboardStats.pendingApprovals.toLocaleString('ar'),
      icon: Clock,
      color: 'text-orange-500',
      highlight: dashboardStats.pendingApprovals > 0,
    },
    {
      title: 'معدل إكمال الدورات',
      value: `${dashboardStats.completionRate}%`,
      icon: BookCheck,
      color: 'text-green-600',
    },
  ];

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

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card
            key={stat.title}
            className={`rounded-2xl border-slate-100 bg-white ${stat.highlight ? 'border-blue-600 border-2' : ''}`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold mb-4">إجراءات سريعة</h2>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
            <PlusCircle className="ml-2 h-5 w-5" />
            إنشاء دورة جديدة
          </Button>
          <Button size="lg" variant="secondary">
            <UserPlus className="ml-2 h-5 w-5" />
            دعوة مستخدمين
          </Button>
        </div>
      </div>
    </div>
  );
}
