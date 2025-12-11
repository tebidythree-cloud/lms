
export type User = {
  id: string;
  name: string;
  avatarUrl: string;
  department: string;
  points: number;
};

export type Course = {
  id: string;
  title: string;
  category: string;
  progress: number;
  imageUrl: string;
  imageHint: string;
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
