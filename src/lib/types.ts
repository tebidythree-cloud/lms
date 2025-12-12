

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

export type CourseUnit = {
  id: string;
  title: string;
  type: 'video' | 'article' | 'in-person';
  // Video-specific
  duration?: number; // in minutes
  url?: string;
  // Article-specific
  content?: string;
  // In-person specific
  location?: string;
  instructor?: string;
  startTime?: Date;
  endTime?: Date;
  capacity?: number;
};

export type CourseSection = {
  id: string;
  title: string;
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
    certificate: string; // e.g., 'standard', 'gold', 'none'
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

    
