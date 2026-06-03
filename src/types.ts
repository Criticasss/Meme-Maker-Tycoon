export interface Upgrade {
  id: string;
  name: string;
  description: string;
  cost: number;
  baseCost: number;
  count: number;
  cpsBoost: number; // Click-per-second boost
  clickBoost: number; // Click-per-manual-click boost
  icon: string;
}

export interface MemeCombination {
  audience: string;
  format: string;
  ingredient: string;
}

export interface PublishedMeme {
  id: string;
  title: string;
  views: number;
  cps: number;
  reputationEffect: number;
  timestamp: string;
  likes: number;
  comments: string[];
  isTrendMatch?: boolean;
}

export interface CrisisOption {
  text: string;
  statEffect: {
    clicks?: number;
    clicksPercent?: number; // e.g., +20% clicks or -30%
    reputation?: number; // e.g., +15 or -20
    durationBoost?: {
      target: 'manual' | 'passive' | 'all';
      multiplier: number;
      durationSeconds: number;
    };
  };
  narrativeText: string;
}

export interface GameCrisis {
  id: string;
  title: string;
  description: string;
  options: CrisisOption[];
  icon: string;
  durationSeconds: number; // Time remaining to solve
}

export interface TickerNews {
  text: string;
  category: 'URGENTE' | 'CHISME' | 'ALGO' | 'TECH';
}

export interface TrendingTopic {
  title: string;
  emoji: string;
  description: string;
  targetId: string; // e.g., matching target audience 'fb'
  formatId: string;   // e.g., template format 'gato'
  multiplier: number; // multiplier if matches
}

export interface Platform {
  id: string;
  name: string;
  icon: string;
  followers: number;
  campaignCost: number;
  colorName: string; // e.g., 'blue', 'pink'
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  requiredFollowers: number;
  unlocked: boolean;
  rewardText: string;
}
