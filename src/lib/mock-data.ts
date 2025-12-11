import type { User, Course, LearningPath, ExternalCourse, TopLearner, ExpiringCert, TrainingTarget, Department } from './types';
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id) || { imageUrl: '', imageHint: '' };

export const mockDepartments: Department[] = [
    { id: 'd1', name: 'الهندسة', employeeCount: 25, trainingBudget: 150000 },
    { id: 'd2', name: 'التسويق', employeeCount: 15, trainingBudget: 80000 },
    { id: 'd3', name: 'الموارد البشرية', employeeCount: 10, trainingBudget: 50000 },
    { id: 'd4', name: 'العمليات', employeeCount: 30, trainingBudget: 120000 },
];

export const mockUsers: User[] = [
  { id: '1', name: 'أحمد المحمد', email: 'ahmad.m@example.com', jobTitle: 'مهندس برمجيات أول', avatarUrl: findImage('user-avatar-1').imageUrl, departmentId: 'd1', role: 'admin', status: 'active', points: 1250 },
  { id: '2', name: 'فاطمة الزهراء', email: 'fatima.z@example.com', jobTitle: 'مديرة تسويق', avatarUrl: findImage('user-avatar-2').imageUrl, departmentId: 'd2', role: 'learner', status: 'active', points: 1100 },
  { id: '3', name: 'خالد الغامدي', email: 'khaled.g@example.com', jobTitle: 'ممثل مبيعات', avatarUrl: findImage('user-avatar-3').imageUrl, departmentId: 'd2', role: 'learner', status: 'inactive', points: 980 },
  { id: '4', name: 'نورة السبيعي', email: 'noura.s@example.com', jobTitle: 'أخصائية موارد بشرية', avatarUrl: findImage('user-avatar-4').imageUrl, departmentId: 'd3', role: 'learner', status: 'active', points: 950 },
  { id: '5', name: 'سارة عبد العزيز', email: 'sara.a@example.com', jobTitle: 'محللة بيانات', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026704d', departmentId: 'd1', role: 'learner', status: 'active', points: 1500 },
  { id: '6', name: 'عبدالله الفيصل', email: 'abdullah.f@example.com', jobTitle: 'مدير عمليات', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026705d', departmentId: 'd4', role: 'learner', status: 'active', points: 1300 },
  { id: '7', name: 'ريم العتيبي', email: 'reem.o@example.com', jobTitle: 'محاسبة', avatarUrl: 'https://i.pravatar.cc/150?u=aO42581f4e29026706d', departmentId: 'd4', role: 'learner', status: 'inactive', points: 1280 },
  { id: '8', name: 'سلطان القحطاني', email: 'sultan.q@example.com', jobTitle: 'مهندس DevOps', avatarUrl: findImage('user-avatar-1').imageUrl, departmentId: 'd1', role: 'learner', status: 'active', points: 880 },
  { id: '9', name: 'جنى المطيري', email: 'jana.m@example.com', jobTitle: 'مصممة واجهة مستخدم', avatarUrl: findImage('user-avatar-2').imageUrl, departmentId: 'd1', role: 'learner', status: 'active', points: 1420 },
  { id: '10', name: 'محمد الشهري', email: 'mohammed.s@example.com', jobTitle: 'مدير منتج', avatarUrl: findImage('user-avatar-3').imageUrl, departmentId: 'd2', role: 'admin', status: 'active', points: 1150 },
];

export const mockCurrentUser: User = mockUsers[0];

export const mockCourses: Course[] = [
  { id: 'c1', title: 'أساسيات JavaScript الحديثة', category: 'البرمجة', progress: 75, imageUrl: findImage('course-thumb-js').imageUrl, imageHint: findImage('course-thumb-js').imageHint },
  { id: 'c2', title: 'مقدمة في القيادة الفعالة', category: 'الإدارة', progress: 40, imageUrl: findImage('course-thumb-leadership').imageUrl, imageHint: findImage('course-thumb-leadership').imageHint },
  { id: 'c3', title: 'التفكير التصميمي للمبتكرين', category: 'الأعمال', progress: 95, imageUrl: findImage('course-thumb-design').imageUrl, imageHint: findImage('course-thumb-design').imageHint },
];

export const trainingTarget: TrainingTarget = {
  targetPercentage: 15,
  totalEmployees: 300,
  trainedCount: 45,
};

export const dashboardData = {
  stats: [
    {
      title: 'المتعلمون النشطون',
      value: '120',
      icon: 'users',
      trend: '+12%',
      trendColor: 'text-green-600',
    },
    {
      title: 'الطلبات المعلقة',
      value: '3',
      icon: 'clipboardList',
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
};

export const topLearners: TopLearner[] = [
  { id: '5', name: 'سارة عبد العزيز', avatarUrl: findImage('user-avatar-2').imageUrl, points: 1500, rank: 1 },
  { id: '9', name: 'جنى المطيري', avatarUrl: findImage('user-avatar-2').imageUrl, points: 1420, rank: 2 },
  { id: '6', name: 'عبدالله الفيصل', avatarUrl: findImage('user-avatar-1').imageUrl, points: 1300, rank: 3 },
  { id: '7', name: 'ريم العتيبي', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026706d', points: 1280, rank: 4 },
  { id: '1', name: 'أحمد المحمد', avatarUrl: findImage('user-avatar-3').imageUrl, points: 1250, rank: 5 },
];

export const expiringCerts: ExpiringCert[] = [
    { userId: '3', userName: 'خالد الغامدي', userAvatar: findImage('user-avatar-3').imageUrl, courseName: 'شهادة السلامة المهنية', expiryDate: '2024-08-15' },
    { userId: '4', userName: 'نورة السبيعي', userAvatar: findImage('user-avatar-4').imageUrl, courseName: 'شهادة الإسعافات الأولية', expiryDate: '2024-08-22' },
];


export const mockAvailableCoursesForAI: any[] = [
    { id: 'ext1', title: 'Advanced React Patterns', provider: 'Coursera' },
    { id: 'ext2', title: 'Data Science with Python', provider: 'Udacity' },
    { id: 'ext3', title: 'Cloud DevOps Engineering', provider: 'Udacity' },
    { id: 'lp1', name: 'Become a Frontend Master', description: 'Comprehensive path covering HTML, CSS, JS, and React.'},
    { id: 'lp2', name: 'Leadership for New Managers', description: 'Essential skills for managing teams effectively.'}
];

export const mockHistoricalDataForAI: any[] = [
    { courseId: 'c1', status: 'completed', completedAt: '2023-10-15' },
    { courseId: 'random-course-1', status: 'completed', completedAt: '2023-08-20' },
];

export const employeeRoles: string[] = [
  'مهندس برمجيات',
  'مدير تسويق',
  'مندوب مبيعات',
  'أخصائي موارد بشرية',
  'مصمم واجهات المستخدم',
  'مدير منتج'
];

export const suggestedLearningPaths: LearningPath[] = [
    { id: 'lp1', name: 'كن محترف الواجهة الأمامية', description: 'مسار شامل يغطي HTML, CSS, JS, و React.' },
    { id: 'lp2', name: 'القيادة للمديرين الجدد', description: 'المهارات الأساسية لإدارة الفرق بفعالية.' },
];

export const suggestedExternalCourses: ExternalCourse[] = [
    { id: 'ext1', title: 'أنماط React المتقدمة', provider: 'Coursera', url: '#' },
    { id: 'ext2', title: 'علم البيانات باستخدام Python', provider: 'Udacity', url: '#' },
];
