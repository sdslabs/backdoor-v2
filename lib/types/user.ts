import { ChallengeSolveResp } from './challenge';

export type UserRole = 'admin' | 'contestant' | 'author' | 'maintainer';

export const UserStatus: Record<number, string> = {
  0: 'normal',
  1: 'ban',
  2: 'hide',
  3: 'deactivated',
};

export interface User {
  id: number;
  username: string;
  role: UserRole;
  status: keyof typeof UserStatus;
  score: number;
  rank: number;
  email: string;
  challenges: ChallengeSolveResp[];
}

export interface UserSolveResp {
  id: number;
  username: string;
  solvedAt: Date;
  flag: string;
  correct: boolean;
}

export type UserInfo = Omit<User, 'challenges'>;
