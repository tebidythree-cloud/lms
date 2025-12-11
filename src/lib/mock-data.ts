
import type { User, Course, LearningPath, ExternalCourse } from './types';
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id) || { imageUrl: '', imageHint: '' };

export const mockUsers: User[] = [
  { id: '1', name: 'أحمد المحمد', avatarUrl: findImage('user-avatar-1').imageUrl, department: 'الهندسة', points: 1250 },
  { id: '2', name: 'فاطمة الزهراء', avatarUrl: findImage('user-avatar-2').imageUrl, department: 'التسويق', points: 1100 },
  { id: '3', name: 'خالد الغامدي', avatarUrl: findImage('user-avatar-3').imageUrl, department: 'المبيعات', points: 980 },
  { id: '4', name: 'نورة السبيعي', avatarUrl: findImage('user-avatar-4').imageUrl, department: 'الموارد البشرية', points: 950 },
];

export const mockCurrentUser: User = mockUsers[0];

export const mockCourses: Course[] = [
  { id: 'c1', title: 'أساسيات JavaScript الحديثة', category: 'البرمجة', progress: 75, imageUrl: findImage('course-thumb-js').imageUrl, imageHint: findImage('course-thumb-js').imageHint },
  { id: 'c2', title: 'مقدمة في القيادة الفعالة', category: 'الإدارة', progress: 40, imageUrl: findImage('course-thumb-leadership').imageUrl, imageHint: findImage('course-thumb-leadership').imageHint },
  { id: 'c3', title: 'التفكير التصميمي للمبتكرين', category: 'الأعمال', progress: 95, imageUrl: findImage('course-thumb-design').imageUrl, imageHint: findImage('course-thumb-design').imageHint },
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
