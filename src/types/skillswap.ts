export const SKILL_CATEGORIES = [
  'Programming',
  'Web Development',
  'Design',
  'Languages',
  'Music',
  'Video Editing',
  'Academics',
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

export type BookingStatus = 'BOOKED' | 'COMPLETED' | 'CANCELLED';
export type TransactionType = 'BOOKING' | 'REFUND' | 'EARNING';

export interface Wallet {
  memberId: string;
  balance: number;
  totalEarned: number;
  totalSpent: number;
  updatedAt: string;
}

export interface Member {
  id: string;
  name: string;
  major: string;
  year: string;
  avatarUrl: string;
  bio: string;
  initialCredits: number;
  createdAt: string;
  wallet: Wallet;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  mentorId: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  bookingId: string;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  mentorName: string;
  mentorAvatarUrl: string;
  category: SkillCategory;
  difficulty: DifficultyLevel;
  durationMinutes: 30 | 60;
  creditCost: number;
  averageRating: number;
  ratingCount: number;
  createdAt: string;
  openSlotCount: number;
  totalSlotCount: number;
  slots: TimeSlot[];
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  skillTitle: string;
  category: SkillCategory;
  durationMinutes: 30 | 60;
  mentorId: string;
  mentorName: string;
  learnerId: string;
  learnerName: string;
  startTime: string;
  endTime: string;
  creditCost: number;
  status: BookingStatus;
  refundedAmount: number;
  earnedCredited: boolean;
  rated: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WalletTransaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number;
  bookingId: string;
  description: string;
  createdAt: string;
}

export interface Rating {
  id: string;
  bookingId: string;
  offerId: string;
  mentorId: string;
  learnerId: string;
  learnerName: string;
  stars: number;
  comment: string;
  createdAt: string;
}

export interface WalletSummaryResponse {
  wallet: Wallet;
  initialCredits: number;
  ledgerComputedBalance: number;
  transactions: WalletTransaction[];
}
