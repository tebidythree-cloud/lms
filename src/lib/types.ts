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

// --- Block-based Content Types ---

export type BlockType = 'heading' | 'text' | 'video' | 'image' | 'quiz' | 'file';

export interface BaseBlock {
  id: string;
  type: BlockType;
}

export interface TextBlock extends BaseBlock {
  type: 'text';
  content: string;
}

export interface HeadingBlock extends BaseBlock {
    type: 'heading';
    content: string;
    level: 1 | 2 | 3;
}

export interface VideoBlock extends BaseBlock {
    type: 'video';
    url: string;
}

export interface ImageBlock extends BaseBlock {
    type: 'image';
    url: string;
    caption: string;
}

export interface FileBlock extends BaseBlock {
    type: 'file';
    url: string;
    fileName: string;
    fileSize: number; // in bytes
    fileType: string;
}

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

export interface QuizBlock extends BaseBlock {
    type: 'quiz';
    questions: QuizQuestion[];
}

export type ContentBlock = TextBlock | HeadingBlock | VideoBlock | ImageBlock | QuizBlock | FileBlock;


export type CourseUnit = {
  id: string;
  title: string;
  isDraft: boolean;
  blocks: ContentBlock[];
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

    