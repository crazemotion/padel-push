

export interface UserProfile {
  name: string;
  whatsapp: string;
  notificationsEnabled: boolean;
  notificationZone: string;
  isPremium: boolean;
  level: string; // New: User's self-assessed level
  reputation: number; // New: 0-5 score based on ratings
  matchesPlayed: number; // New: Counter
}

export interface Match {
  id: number;
  club: string;
  zone: string;
  locationDetail?: string;
  date: string;
  time: string;
  duration: number; // New: Duration in minutes
  level: string;
  price: number;
  matchType: 'competitive' | 'friendly';
  hasBeer: boolean;
  acceptsCash: boolean;
  creator: string;
  whatsapp: string;
  isPremium: boolean;
  status: 'Open' | 'Closed' | 'Finished'; // New: Finished state
  createdAt: string;
  players: string[];
  isRated?: boolean; // New: Track if current user rated this match
}

export type ViewState = 'feed' | 'active' | 'profile';