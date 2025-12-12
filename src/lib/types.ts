export type UserRole = 'admin' | 'learner';

export type User = {
  id?: string; // Firestore ID is optional until it's created
  name: string;
  email: string;
  jobTitle: string;
  avatarUrl: string;
  departmentId: string;
  role: UserRole;
  status: 'active' | 'inactive';
  points: number;
};

export type Department = {
    id?: string; // Firestore ID is optional until it's created
    name: string;
    employeeCount: number;
    trainingBudget: number;
};

export type CourseUnitType = 'video' | 'article' | 'in-person' | 'quiz';

export type QuizOption = { 
  id: string; 
  text: string;
};

export type QuizQuestion = {
  id: string;
  text: string;
  options: QuizOption[];
  correctOptionId: string;
};


export type CourseUnit = {
  id: string;
  title: string;
  type: CourseUnitType;
  isDraft: boolean;
  isGenerated?: boolean;
  // Video-specific
  duration?: number; // in minutes
  url?: string;
  // Article-specific
  content?: string;
  // In-person specific
  location?: string;
  instructor?: string;
  startTime?: any; // Allow serverTimestamp
  endTime?: any; // Allow serverTimestamp
  capacity?: number;
  // Quiz-specific
  questions?: QuizQuestion[];
};

export type CourseSection = {
  id: string;
  title: string;
  description: string;
  units: CourseUnit[];
};


export type Course = {
  id?: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  imageHint: string;
  type: 'online' | 'in-person' | 'hybrid';
  status: 'draft' | 'published';
  assignedTo: 'all' | string[]; // 'all' or array of department IDs
  features: {
    aiTutor: boolean;
    certificate?: string; // e.g., 'standard', 'gold', 'none'
  };
  enrolledUsers: number;
  curriculum: CourseSection[];
  createdAt?: any; // To accommodate serverTimestamp
};

export type LearningPath = {
  id: string;
  name: string;
  description: string;
};

export type ExternalCourse = {
  id: string;
  title: string;
  provider: string;
  url: string;
};

export type TopLearner = {
  id: string;
  name: string;
  avatarUrl: string;
  points: number;
  rank: number;
};

export type ExpiringCert = {
  userId: string;
  userName:string;
  userAvatar: string;
  courseName: string;
  expiryDate: string;
};

export type TrainingTarget = {
  targetPercentage: number;
  totalEmployees: number;
  trainedCount: number;
};
