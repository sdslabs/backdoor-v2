export interface Account {
  name: string;
  ssh_key: string;
  provider: string;
  created_at: string;
  updated_at: string;
  frozen_score: number;
}
export interface UserProfile {
  account?: Account;
  solves?: SolveHistory[];
  id: string;
  username: string;
  name: string;
  email: string;
  avatar: string;
  role: 'user' | 'admin';
  createdAt: Date;
  lastActive: Date;
  bio: string;
  socialLinks: {
    github?: string;
    twitter?: string;
    website?: string;
  };
  stats: UserStats;
}

export interface UserStats {
  totalPoints: number;
  rank: number;
  totalSolves: number;
  totalChallenges: number;
  solveRate: number;
  averageTimeToSolve: number;
  favoriteCategory: string;
  categories: {
    [key: string]: number;
  };
}

export interface SolveHistory {
  id: string;
  challengeId: string;
  challengeName: string;
  points: number;
  solvedAt: Date;
  category: string;
}

export interface CTFParticipation {
  id: string;
  name: string;
  points: number;
  position: number;
  flagsSubmitted: number;
  timestampStart: Date;
  timestampEnd: Date;
}

export interface PointsOverTime {
  date: Date;
  points: number;
}
